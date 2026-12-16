import React, { useState } from 'react';
import { parseQuote, Quote } from '../utils/parseQuote';
import { pct } from '../utils/format';
import { track } from '../utils/analytics';

interface Props {
  onApply: (q: Quote, target: 'A' | 'B' | 'C') => void;
}

const SAMPLE = 'Dạ bên em hỗ trợ gói 9,2%/năm cố định 24 tháng, sau đó thả nổi khoảng 10,8%. Vay tối đa 80% giá xe, thời hạn 60 tháng. Phí trả trước hạn 2% ạ.';

const QuoteTab: React.FC<Props> = ({ onApply }) => {
  const [text, setText] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const show = (n: number | undefined, f: (n: number) => string) => (n === undefined ? <span className="none">Không thấy</span> : f(n));
  const months = (n: number) => `${n} tháng`;
  const found = quote && [quote.rate, quote.fix, quote.float, quote.term, quote.fee].some((x) => x !== undefined);

  return (
    <div className="split">
      <section className="card form">
        <h2>Dán tin nhắn báo giá</h2>
        <p className="mute">Dán tin nhắn của nhân viên ngân hàng, app tự tìm lãi suất và thời hạn. Tin nhắn được đọc ngay trên máy bạn, không gửi đi đâu.</p>
        <div className="field" data-tour="quoteText">
          <label htmlFor="quote">Nội dung tin nhắn</label>
          <textarea id="quote" rows={7} maxLength={3000} value={text} onChange={(e) => { setText(e.target.value); setQuote(null); }} placeholder={`Ví dụ: ${SAMPLE}`} />
        </div>
        <button className="main" data-tour="quoteRead" disabled={!text.trim()} onClick={() => { track('read_quote'); setQuote(parseQuote(text)); }}>Đọc báo giá</button>
        {!text && <button onClick={() => setText(SAMPLE)}>Dùng tin nhắn ví dụ</button>}
      </section>

      <section className="card form" data-tour="quoteResult" aria-live="polite">
        <h2>Thông tin tìm được</h2>
        {!quote && <p className="mute">Kết quả sẽ hiện ở đây để bạn kiểm tra trước khi dùng.</p>}
        {quote && !found && <p className="find">Không tìm thấy lãi suất hay thời hạn trong tin nhắn này. Bạn nhập tay ở tab Tính nhé.</p>}
        {quote && found && (
          <>
            <table className="found"><tbody>
              <tr><td>Lãi ưu đãi</td><td>{show(quote.rate, pct)}</td></tr>
              <tr><td>Thời gian ưu đãi</td><td>{show(quote.fix, months)}</td></tr>
              <tr><td>Lãi thả nổi</td><td>{show(quote.float, pct)}</td></tr>
              <tr><td>Thời hạn vay</td><td>{show(quote.term, months)}</td></tr>
              <tr><td>Phí trả trước hạn</td><td>{show(quote.fee, pct)}</td></tr>
            </tbody></table>
            <p className="mute">App có thể đọc nhầm. Hãy so lại với tin nhắn gốc.</p>
            {quote.questions.length > 0 && (
              <div className="ask"><b>Nên hỏi thêm ngân hàng</b><ul>{quote.questions.map((x) => <li key={x}>{x}</li>)}</ul></div>
            )}
            <div className="targets">
              <button className="main" onClick={() => onApply(quote, 'A')}>Điền vào Gói A</button>
              <button onClick={() => onApply(quote, 'B')}>Vào Gói B</button>
              <button onClick={() => onApply(quote, 'C')}>Vào Gói C</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default QuoteTab;
