import React from 'react';
import { Inputs, Loan, Result, Values } from '../types';
import { comparison } from '../utils/loan';
import { dateTime, pct, vnd } from '../utils/format';

/** Chỉ hiện khi in hoặc lưu PDF. */
const PrintReport: React.FC<{ s: Inputs; v: Values; loan: Loan; result: Result }> = ({ s, v, loan, result }) => {
  const others = comparison(s, loan);
  const facts: [string, string][] = [
    ['Giá xe', vnd(v.price)],
    ['Trả trước', `${s.down}% (${vnd((v.price * s.down) / 100)})`],
    ['Số tiền vay', vnd(loan.amount)],
    ['Lãi ưu đãi', `${pct(loan.rate)}/năm trong ${loan.fix} tháng`],
    ['Lãi thả nổi dự kiến', `${pct(loan.float)}/năm`],
    ['Thời hạn và cách trả', `${loan.term} tháng, ${loan.annuity ? 'trả góp đều' : 'gốc chia đều'}`],
    ['Trả tháng đầu', vnd(result.rows[0].payment)],
    [`Tháng trả cao nhất (tháng ${result.peak.month})`, vnd(result.peak.payment)],
    ['Tổng lãi', vnd(result.interest)],
    ['Tổng phải trả', vnd(loan.amount + result.interest)],
  ];
  return (
    <div className="report">
      <div className="reportHead">
        <img src="/icon.svg" alt="" />
        <div><h1>EasyVay: kết quả tính khoản vay</h1><p>Lập lúc {dateTime(Date.now())}</p></div>
      </div>
      <table className="facts"><tbody>{facts.map(([k, x]) => <tr key={k}><th>{k}</th><td>{x}</td></tr>)}</tbody></table>
      {others.length > 1 && (
        <>
          <h2>So sánh gói vay</h2>
          <table>
            <thead><tr><th>Gói</th><th>Lãi suất</th><th>Tháng cao nhất</th><th>Tổng lãi</th></tr></thead>
            <tbody>{others.map((o, i) => <tr key={i}><td>{o.name}</td><td>{pct(o.loan.rate)} / {o.loan.fix} tháng, sau đó {pct(o.loan.float)}</td><td>{vnd(o.result.peak.payment)}</td><td>{vnd(o.result.interest)}</td></tr>)}</tbody>
          </table>
        </>
      )}
      <h2>Lịch trả nợ từng tháng</h2>
      <table>
        <thead><tr><th>Tháng</th><th>Giai đoạn</th><th>Tổng trả</th><th>Gốc</th><th>Lãi</th><th>Còn nợ</th></tr></thead>
        <tbody>{result.rows.map((x) => <tr key={x.month}><td>{x.month}</td><td>{x.floating ? 'Thả nổi' : 'Ưu đãi'}</td><td>{vnd(x.payment)}</td><td>{vnd(x.principal)}</td><td>{vnd(x.interest)}</td><td>{vnd(x.balance)}</td></tr>)}</tbody>
      </table>
      <p>Kết quả chỉ để tham khảo. Con số cuối cùng theo hợp đồng của ngân hàng.</p>
    </div>
  );
};

export default PrintReport;
