import React from 'react';
import { Errors, Inputs, Loan, Result, Values } from '../types';
import { calculate } from '../utils/loan';
import { vnd } from '../utils/format';
import Field, { Slider } from './Field';

interface Props {
  s: Inputs;
  set: (p: Partial<Inputs>) => void;
  v: Values;
  errors: Errors;
  loan: Loan;
  result: Result;
}

const PrepayTab: React.FC<Props> = ({ s, set, v, errors, loan, result }) => {
  const month = Math.min(s.prepayMonth, loan.term - 1);
  const after = calculate(loan, { month, amount: v.prepayAmount, feePct: v.prepayFee });
  const less = result.interest - after.interest;
  const saved = less - after.fee;
  const cut = result.rows.length - after.rows.length;

  return (
    <div className="split">
      <section className="card form">
        <h2>Trả bớt nợ trước hạn</h2>
        <Field tour="prepayAmount" label="Số tiền trả thêm" money tone="green" unit="₫" value={s.prepayAmount} error={errors.prepayAmount} onChange={(prepayAmount) => set({ prepayAmount })} />
        <Slider tour="prepayMonth" label="Trả vào:" display={`tháng ${month}`} value={month} min={1} max={loan.term - 1} onChange={(prepayMonth) => set({ prepayMonth })} />
        <Field tour="prepayFee" label="Phí trả trước hạn" tone="red" unit="% số tiền trả" value={s.prepayFee} error={errors.prepayFee} onChange={(prepayFee) => set({ prepayFee })} />
      </section>
      <section className="card" data-tour="prepayResult">
        <h2>Kết quả</h2>
        <div className={`read ${saved < 0 ? 'lose' : 'win'}`}>
          <span>{saved < 0 ? 'Tốn thêm, vì phí cao hơn phần lãi giảm được' : 'Tiết kiệm được, sau khi trừ phí'}</span>
          <b className="save">{vnd(Math.abs(saved))}</b>
          <span>{cut > 0 ? `Hết nợ sớm ${cut} tháng, vào tháng ${after.rows.length}.` : 'Thời hạn vay không đổi.'}</span>
        </div>
        <table className="found"><tbody>
          <tr><td>Tổng lãi nếu không trả trước</td><td>{vnd(result.interest)}</td></tr>
          <tr><td>Tổng lãi sau khi trả trước</td><td>{vnd(after.interest)}</td></tr>
          <tr><td>Phí trả trước hạn</td><td>{vnd(after.fee)}</td></tr>
        </tbody></table>
        <p className="mute">Giả định bạn vẫn giữ mức trả hằng tháng như cũ. Một số ngân hàng giảm mức trả hằng tháng thay vì rút ngắn thời hạn, hãy hỏi lại trước khi trả.</p>
      </section>
    </div>
  );
};

export default PrepayTab;
