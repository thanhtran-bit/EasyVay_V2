import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Inputs, Offer, SavedLoan, TabId, Values } from './types';
import { calculate, TERM_MAX, TERM_MIN, toLoan, validate } from './utils/loan';
import { loadInitial, loadSaved, markTour, saveDraft, shareUrl, storeSaved, tourSeen } from './utils/storage';
import { pct, short, vnd } from './utils/format';
import { Quote } from './utils/parseQuote';
import { analyticsOn, getConsent, setConsent, track } from './utils/analytics';
import CalcTab from './components/CalcTab';
import CompareTab from './components/CompareTab';
import PrepayTab from './components/PrepayTab';
import QuoteTab from './components/QuoteTab';
import SavedTab from './components/SavedTab';
import FeedbackModal from './components/FeedbackModal';
import PrintReport from './components/PrintReport';
import Tour, { STEPS } from './components/Tour';

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'calc', label: 'Tính', icon: 'M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2' },
  { id: 'compare', label: 'So sánh', icon: 'M5 20V10M12 20V4M19 20v-7' },
  { id: 'prepay', label: 'Trả trước', icon: 'M12 3v13M6 11l6 6 6-6M5 21h14' },
  { id: 'quote', label: 'Báo giá', icon: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5' },
  { id: 'saved', label: 'Đã lưu', icon: 'M6 3h12v18l-6-4-6 4z' },
];

const App: React.FC = () => {
  const [s, setS] = useState<Inputs>(loadInitial);
  const [tab, setTab] = useState<TabId>('calc');
  const [saved, setSaved] = useState<SavedLoan[]>(loadSaved);
  const [feedback, setFeedback] = useState(false);
  const [tour, setTour] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [askStats, setAskStats] = useState(analyticsOn && getConsent() === null);
  const edited = useRef(false);
  const good = useRef<Partial<Values>>({});
  const menuRef = useRef<HTMLDivElement>(null);

  const set = useCallback((p: Partial<Inputs>) => {
    if (!edited.current) { edited.current = true; track('edit_input'); }
    setS((old) => ({ ...old, ...p }));
  }, []);
  const { values: v, errors } = useMemo(() => validate(s, good.current), [s]);
  const loan = useMemo(() => toLoan(s, v), [s, v]);
  const result = useMemo(() => calculate(loan), [loan]);

  useEffect(() => { good.current = v; }, [v]);
  useEffect(() => { saveDraft(s); }, [s]);

  // Hướng dẫn tự mở ở lần đầu vào từng tab.
  useEffect(() => {
    setTour(false);
    if (tourSeen().includes(tab)) return;
    const t = setTimeout(() => setTour(true), 500);
    return () => clearTimeout(t);
  }, [tab]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [menu]);

  const go = (t: TabId) => { setTab(t); window.scrollTo(0, 0); };
  const doneTour = useCallback(() => { track(`tour_done_${tab}`); markTour([tab]); setTour(false); }, [tab]);
  const skipTour = useCallback(() => { track(`tour_skip_${tab}`); markTour(Object.keys(STEPS)); setTour(false); setToast('Bấm dấu ? khi cần xem lại hướng dẫn'); }, [tab]);

  const keep = (list: SavedLoan[]) => {
    const ok = storeSaved(list);
    if (ok) setSaved(list);
    return ok;
  };
  const suggested = `Vay ${short(loan.amount)}, ${loan.term} tháng`;
  const save = (name: string) => {
    const ok = keep([{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, savedAt: Date.now(), inputs: s }, ...saved]);
    if (ok) track('save_loan');
    setToast(ok ? `Đã lưu "${name}". Xem lại ở tab Đã lưu` : 'Trình duyệt đang chặn lưu dữ liệu. Hãy tắt chế độ ẩn danh hoặc xuất file');
  };

  const share = async () => {
    const url = shareUrl(s);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Kết quả tính trả góp EasyVay', text: `${suggested}, tháng cao nhất ${vnd(result.peak.payment)}`, url });
        track('share_link');
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      track('share_link');
      setToast('Đã sao chép link kèm số liệu, không gồm thu nhập');
    } catch {
      setToast('Không sao chép được link trên trình duyệt này');
    }
  };

  const excel = async () => {
    setMenu(false);
    setToast('Đang tạo file Excel…');
    try {
      const { exportExcel } = await import('./utils/excel');
      await exportExcel(s, v, loan, result);
      track('export_excel');
      setToast('Đã tải file Excel');
    } catch {
      setToast('Không tạo được file Excel. Bạn thử lại nhé');
    }
  };
  const print = () => { track('print_pdf'); setMenu(false); setTimeout(() => window.print(), 50); };

  const text = (n: number | undefined, old: string) => (n === undefined ? old : String(n).replace('.', ','));
  const applyQuote = (q: Quote, target: 'A' | 'B' | 'C') => {
    track('apply_quote');
    if (target === 'A') {
      const term = q.term ? Math.min(TERM_MAX, Math.max(TERM_MIN, Math.round(q.term / 6) * 6)) : s.term;
      set({ rate: text(q.rate, s.rate), fix: text(q.fix, s.fix), float: text(q.float, s.float), prepayFee: text(q.fee, s.prepayFee), term });
      go('calc');
    } else {
      const i = target === 'B' ? 0 : 1;
      set({ offers: s.offers.map((o, j) => (j === i ? { ...o, rate: text(q.rate, ''), fix: text(q.fix, ''), float: text(q.float, '') } : o)) as [Offer, Offer] });
      go('compare');
    }
    setToast(`Đã điền vào Gói ${target}`);
  };

  const before = result.rows[loan.fix - 1];
  const after = result.rows[loan.fix];
  const jump = before && after ? after.payment - before.payment : 0;

  return (
    <>
      <div className={`app tab-${tab}`}>
        <header>
          <div className="wrap">
            <img src="/icon.svg" alt="" width="44" height="44" />
            <div className="brand"><h1>Easy<span>Vay</span></h1><small>created by JustThanh</small></div>
            <div className="actions" data-tour="actions">
              <button className="icon" aria-label="Xem hướng dẫn" title="Xem hướng dẫn" onClick={() => setTour(true)}>?</button>
              <button className="icon" aria-label="Góp ý và đánh giá" title="Góp ý và đánh giá" onClick={() => { track('feedback_open'); setFeedback(true); }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9z" /></svg>
                <span>Góp ý</span>
              </button>
              <div className="menu" ref={menuRef}>
                <button className="dark" aria-expanded={menu} onClick={() => setMenu(!menu)}>Lưu<span className="wide"> / Xuất</span></button>
                {menu && (
                  <div className="pop">
                    <button onClick={() => { setMenu(false); save(suggested); }}>Lưu để xem lại sau</button>
                    <button onClick={print}>In hoặc lưu PDF</button>
                    <button onClick={excel}>Tải file Excel</button>
                    <button onClick={() => { setMenu(false); share(); }}>Chia sẻ link</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <nav className="tabs" aria-label="Tính năng" data-tour="tabs">
          {TABS.map((t) => (
            <button key={t.id} className={`t-${t.id}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => { if (t.id !== tab) track(`open_tab_${t.id}`); go(t.id); }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="wrap hero">
          <div className="peak" data-tour="hero">
            <p>Tháng trả cao nhất: tháng {result.peak.month}</p>
            <p className="big">{vnd(result.peak.payment)}</p>
            <div className="sub">
              <p>Tháng đầu <b>{vnd(result.rows[0].payment)}</b></p>
              {Math.abs(jump) > 500 && <p>Hết ưu đãi: trả {jump > 0 ? 'thêm' : 'ít hơn'} {vnd(Math.abs(jump))}/tháng.</p>}
            </div>
          </div>
          <div className="side">
            <div className="stat"><p>Số nợ gốc vay</p><b>{vnd(loan.amount)}</b><small>Tổng phải trả {short(loan.amount + result.interest)}</small></div>
            <div className="stat red"><p>Tổng lãi phải trả</p><b>{vnd(result.interest)}</b><small>Bằng {pct(Math.round((result.interest / loan.amount) * 100))} tiền vay, {loan.term} tháng</small></div>
          </div>
        </div>

        <main className="wrap">
          {tab === 'calc' && <CalcTab s={s} set={set} v={v} errors={errors} loan={loan} result={result} />}
          {tab === 'compare' && <CompareTab s={s} set={set} loan={loan} onUse={(o) => { set({ rate: o.rate, fix: o.fix, float: o.float }); go('calc'); setToast('Đã dùng gói này để tính'); }} />}
          {tab === 'prepay' && <PrepayTab s={s} set={set} v={v} errors={errors} loan={loan} result={result} />}
          {tab === 'quote' && <QuoteTab onApply={applyQuote} />}
          {tab === 'saved' && (
            <SavedTab
              list={saved}
              suggested={suggested}
              onSave={save}
              onOpen={(x) => { track('reopen_loan'); setS(x.inputs); go('calc'); setToast(`Đã mở "${x.name}"`); }}
              onDelete={(id) => keep(saved.filter((x) => x.id !== id))}
            />
          )}
          <p className="mute foot">Kết quả chỉ để tham khảo. Con số cuối cùng theo hợp đồng của ngân hàng.</p>
          {analyticsOn && <button className="statsLink" onClick={() => setAskStats(true)}>Cài đặt thống kê</button>}
        </main>

        {toast && <p className="toast" role="status">{toast}</p>}
        {askStats && !tour && !toast && tourSeen().length > 0 && (
          <section className="consent" aria-label="Thống kê sử dụng">
            <p><b>Cho phép đếm lượt dùng?</b> EasyVay dùng cookie của Google Analytics để biết tính năng nào hữu ích. Số tiền và khoản vay của bạn không được gửi đi.</p>
            <div>
              <button onClick={() => { setConsent(false); setAskStats(false); }}>Từ chối</button>
              <button onClick={() => { setConsent(true); setAskStats(false); }}>Đồng ý</button>
            </div>
          </section>
        )}
        {tour && <Tour key={tab} tab={tab} onDone={doneTour} onSkip={skipTour} />}
        {feedback && <FeedbackModal onClose={() => setFeedback(false)} />}
      </div>
      <PrintReport s={s} v={v} loan={loan} result={result} />
    </>
  );
};

export default App;
