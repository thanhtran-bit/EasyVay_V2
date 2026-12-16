import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TabId } from '../types';

type Step = [target: string, title: string, text: string];

export const STEPS: Record<TabId, Step[]> = {
  calc: [
    ['hero', 'Kết quả luôn ở đây', 'Số lớn là tháng bạn phải trả nhiều nhất. Nhập đến đâu, kết quả đổi ngay đến đó.'],
    ['tabs', 'Năm tab, mỗi tab một màu', 'Tính khoản vay, so sánh gói, tính trả trước hạn, đọc báo giá và xem lại khoản đã lưu.'],
    ['price', 'Giá xe', 'Gõ số tiền, app tự thêm dấu chấm. Hoặc bấm một mức giá có sẵn bên dưới.'],
    ['down', 'Trả trước', 'Kéo để chọn phần trăm bạn trả ngay. Phần còn lại là số tiền vay.'],
    ['rate', 'Lãi ưu đãi', 'Nhập lãi suất năm, ví dụ 8,5, và số tháng được hưởng mức lãi này.'],
    ['float', 'Lãi thả nổi', 'Mức lãi sau khi hết ưu đãi. Hãy hỏi ngân hàng con số dự kiến.'],
    ['term', 'Thời hạn vay', 'Kéo để chọn tổng số tháng trả nợ. Vay càng dài, mỗi tháng trả ít hơn nhưng tổng lãi cao hơn.'],
    ['method', 'Cách trả nợ', 'Gốc chia đều: phần gốc bằng nhau mỗi tháng, lãi giảm dần. Trả góp đều: tổng tiền mỗi tháng bằng nhau, trừ khi lãi suất đổi.'],
    ['income', 'Thu nhập', 'Không bắt buộc. Nhập để biết khoản trả chiếm bao nhiêu phần thu nhập.'],
    ['chart', 'Biểu đồ từng tháng', 'Xanh là giai đoạn ưu đãi, cam là thả nổi. Chạm vào cột hoặc kéo thanh để xem chi tiết.'],
    ['schedule', 'Lịch trả nợ', 'Bấm vào một năm để mở từng tháng.'],
    ['actions', 'Lưu, xuất file và góp ý', 'Lưu để xem lại hôm sau, in hoặc lưu PDF, tải Excel, chia sẻ link. Bấm dấu ? để xem lại hướng dẫn này.'],
  ],
  compare: [
    ['offers', 'Điền gói B và gói C', 'Lấy số từ báo giá của từng ngân hàng: lãi ưu đãi, số tháng ưu đãi và lãi thả nổi. Gói A lấy từ tab Tính.'],
    ['compareResult', 'Xem gói nào ít lãi nhất', 'Thanh càng dài, tổng lãi càng cao. Gói ít lãi nhất được tô xanh lá.'],
  ],
  prepay: [
    ['prepayAmount', 'Số tiền trả thêm', 'Khoản bạn định trả một lần, ngoài tiền trả hằng tháng.'],
    ['prepayMonth', 'Trả vào tháng nào', 'Kéo để chọn. Trả càng sớm, lãi giảm càng nhiều.'],
    ['prepayFee', 'Phí trả trước hạn', 'Phần trăm ngân hàng thu trên số tiền trả thêm. Xem trong hợp đồng hoặc báo giá.'],
    ['prepayResult', 'Có đáng trả trước không', 'App trừ phí rồi cho biết bạn tiết kiệm hay tốn thêm bao nhiêu.'],
  ],
  quote: [
    ['quoteText', 'Dán tin nhắn báo giá', 'Chép nguyên tin nhắn của nhân viên ngân hàng và dán vào đây.'],
    ['quoteRead', 'Bấm đọc báo giá', 'App tìm lãi suất, thời gian ưu đãi, thời hạn và phí.'],
    ['quoteResult', 'Kiểm tra rồi điền', 'So lại với tin nhắn, sau đó đưa vào gói A, B hoặc C.'],
  ],
  saved: [
    ['saveName', 'Lưu khoản vay đang tính', 'Đặt tên rồi bấm Lưu. Bỏ trống thì app tự đặt tên.'],
    ['savedList', 'Mở lại bất cứ lúc nào', 'Khoản đã lưu nằm trên trình duyệt này. Bấm Mở lại để tính tiếp.'],
  ],
};

interface Props {
  tab: TabId;
  onDone: () => void;
  onSkip: () => void;
}

const Tour: React.FC<Props> = ({ tab, onDone, onSkip }) => {
  const steps = STEPS[tab];
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [tipH, setTipH] = useState(200);
  const tip = useRef<HTMLDivElement>(null);
  const [target, title, text] = steps[i];

  useLayoutEffect(() => {
    document.body.classList.add('touring');
    return () => document.body.classList.remove('touring');
  }, []);

  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
    if (!el) return;
    const tall = el.offsetHeight > window.innerHeight * 0.5;
    el.scrollIntoView({ block: tall ? 'start' : 'center' });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    tip.current?.focus({ preventScroll: true });
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [target]);

  useLayoutEffect(() => {
    if (tip.current) setTipH(tip.current.offsetHeight);
  }, [i, rect?.width]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onSkip();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onSkip]);

  if (!rect) return null;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const width = Math.min(360, W - 24);
  const below = rect.bottom + 14;
  const above = rect.top - tipH - 14;
  // Ưu tiên đặt dưới ô, rồi trên ô; ô quá cao thì đặt ở cuối màn hình.
  const top = below + tipH < H - 8 ? below : above > 8 ? above : H - tipH - 12;
  const left = Math.min(Math.max(12, rect.left), W - width - 12);
  const last = i === steps.length - 1;

  return (
    <div className="tour">
      <div className="spot" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />
      <div ref={tip} className="tip" role="dialog" aria-modal="true" aria-labelledby="tip-t" aria-describedby="tip-d" tabIndex={-1} style={{ top, left, width }}>
        <p className="mute">Bước {i + 1} / {steps.length}</p>
        <h3 id="tip-t">{title}</h3>
        <p id="tip-d">{text}</p>
        <div className="tipRow">
          <button className="skip" onClick={onSkip}>Bỏ qua</button>
          {i > 0 && <button onClick={() => setI(i - 1)}>Quay lại</button>}
          <button className="main" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Xong' : 'Tiếp'}</button>
        </div>
      </div>
    </div>
  );
};

export default Tour;
