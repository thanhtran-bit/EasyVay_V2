import React, { useEffect, useRef, useState } from 'react';
import Field from './Field';
import { track } from '../utils/analytics';

const OWNER = 'tdtthanh1311@gmail.com';
const RATING = ['', 'Rất tệ', 'Chưa tốt', 'Tạm ổn', 'Tốt', 'Rất tốt'];

const FeedbackModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [stars, setStars] = useState(0);
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [trap, setTrap] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const phoneBad = !anonymous && phone.trim() !== '' && !/^\+?[\d\s.]{9,15}$/.test(phone.trim());
  const ready = (stars > 0 || message.trim() !== '') && !phoneBad;

  const content = () => ({
    'Đánh giá': stars ? `${stars}/5 (${RATING[stars]})` : 'Không chấm điểm',
    'Nội dung': message.trim() || '(không có)',
    'Người gửi': anonymous ? 'Ẩn danh' : name.trim() || '(không ghi tên)',
    'Số điện thoại': anonymous ? '(ẩn danh)' : phone.trim() || '(không cung cấp)',
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || state === 'sending') return;
    setState('sending');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${OWNER}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `EasyVay: góp ý mới${stars ? ` (${stars}/5 sao)` : ''}`, _template: 'table', _honey: trap, ...content() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || String(res.status));
      setState('sent');
      track('feedback_sent');
    } catch {
      setState('failed');
    }
  };

  const mailto = `mailto:${OWNER}?subject=${encodeURIComponent('Góp ý ứng dụng EasyVay')}&body=${encodeURIComponent(
    Object.entries(content()).map(([k, v]) => `${k}: ${v}`).join('\n'),
  )}`;

  return (
    <dialog ref={ref} className="modal" aria-labelledby="fb-title" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="modalHead">
        <h2 id="fb-title">Góp ý và đánh giá</h2>
        <button aria-label="Đóng" onClick={() => ref.current?.close()}>×</button>
      </div>
      {state === 'sent' ? (
        <div className="modalBody">
          <p className="find">Đã gửi góp ý. Cảm ơn bạn!</p>
          <button className="main" onClick={() => ref.current?.close()}>Đóng</button>
        </div>
      ) : (
        <form className="modalBody" onSubmit={submit}>
          <fieldset>
            <legend>Bạn thấy EasyVay thế nào?</legend>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} className={n <= stars ? 'on' : ''} aria-pressed={n === stars} aria-label={`${n} sao, ${RATING[n]}`} onClick={() => setStars(n)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" /></svg>
                </button>
              ))}
              <span>{RATING[stars]}</span>
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="fb">Nội dung góp ý</label>
            <textarea id="fb" rows={4} maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Điều bạn thích, lỗi bạn gặp hoặc tính năng muốn có thêm" />
          </div>
          <fieldset>
            <legend>Thông tin của bạn</legend>
            <div className="seg">
              <button type="button" aria-pressed={anonymous} onClick={() => setAnonymous(true)}>Ẩn danh</button>
              <button type="button" aria-pressed={!anonymous} onClick={() => setAnonymous(false)}>Để lại liên hệ</button>
            </div>
          </fieldset>
          {!anonymous && (
            <div className="two">
              <Field text maxLength={60} label="Tên" placeholder="Tùy chọn" value={name} onChange={setName} />
              <Field text maxLength={16} label="Số điện thoại" placeholder="Tùy chọn" value={phone} onChange={setPhone} error={phoneBad ? 'Số điện thoại chưa đúng' : undefined} />
            </div>
          )}
          <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
          {state === 'failed' && <p className="ask" role="alert">Chưa gửi được. Bạn thử lại, hoặc <a href={mailto}>gửi bằng ứng dụng email</a> (người nhận sẽ thấy địa chỉ email của bạn).</p>}
          <button className="main" disabled={!ready || state === 'sending'}>{state === 'sending' ? 'Đang gửi…' : 'Gửi góp ý'}</button>
          <p className="mute">Góp ý được chuyển tới email của người làm app qua dịch vụ FormSubmit. Số liệu khoản vay của bạn không được gửi kèm.</p>
        </form>
      )}
    </dialog>
  );
};

export default FeedbackModal;
