import React, { useState } from 'react';
import { Errors, Inputs, Loan, Result, Values } from '../types';
import { TERM_MAX, TERM_MIN } from '../utils/loan';
import { pct, short, vnd } from '../utils/format';
import Field, { Slider } from './Field';
import PrepayPanel from './PrepayPanel';

interface Props {
  s: Inputs;
  set: (p: Partial<Inputs>) => void;
  v: Values;
  errors: Errors;
  loan: Loan;
  result: Result;
}

const CalcTab: React.FC<Props> = ({ s, set, v, errors, loan, result }) => {
  const [pick, setPick] = useState<number | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const { rows, peak } = result;
  const month = Math.min(pick ?? peak.month, rows.length);
  const row = rows[month - 1];
  const hover = (e: React.PointerEvent | React.MouseEvent) => {
    const m = Number((e.target as HTMLElement).dataset.m);
    if (m) setPick(m);
  };
  const years = Array.from({ length: Math.ceil(rows.length / 12) }, (_, i) => rows.slice(i * 12, i * 12 + 12));
  const sum = (list: typeof rows, k: 'payment' | 'principal' | 'interest') => list.reduce((a, b) => a + b[k], 0);

  return (
    <>
      <div className="calc">
        <section className="card form">
          <h2>Khoản vay của bạn</h2>
          <div data-tour="price">
            <Field label="Giá xe" money tone="price" unit="₫" value={s.price} error={errors.price} onChange={(price) => set({ price })} />
            <div className="chips">
              {[400, 625, 1000].map((m) => (
                <button key={m} onClick={() => set({ price: `${m}000000` })}>{short(m * 1e6)}</button>
              ))}
            </div>
          </div>
          <Slider tour="down" label="Trả trước:" display={`${s.down}% (${short((v.price * s.down) / 100)})`} value={s.down} min={0} max={80} step={5} onChange={(down) => set({ down })} />
          <p className="loan"><span>Số tiền vay</span><b>{vnd(loan.amount)}</b></p>
          <div className="two" data-tour="rate">
            <Field label="Lãi ưu đãi" tone="green" unit="%/năm" value={s.rate} error={errors.rate} onChange={(rate) => set({ rate })} />
            <Field label="Ưu đãi trong" unit="tháng" value={s.fix} error={errors.fix} onChange={(fix) => set({ fix })} />
          </div>
          <Field tour="float" label="Lãi thả nổi dự kiến" tone="amber" unit="%/năm" value={s.float} error={errors.float} onChange={(float) => set({ float })} />
          <Slider tour="term" label="Thời hạn vay:" display={`${s.term} tháng`} value={s.term} min={TERM_MIN} max={TERM_MAX} step={6} onChange={(term) => set({ term })} />
          <fieldset data-tour="method">
            <legend>Cách trả nợ</legend>
            <div className="seg">
              <button aria-pressed={!s.annuity} onClick={() => set({ annuity: false })}>Gốc chia đều</button>
              <button aria-pressed={s.annuity} onClick={() => set({ annuity: true })}>Trả góp đều</button>
            </div>
          </fieldset>
          <div data-tour="income">
            <Field label="Thu nhập mỗi tháng" money tone="indigo" unit="₫" placeholder="Không bắt buộc" value={s.income} error={errors.income} onChange={(income) => set({ income })} />
            {v.income > 0 && <p className="mute">Tháng cao nhất chiếm {pct(Math.round((peak.payment / v.income) * 100))} thu nhập.</p>}
          </div>
        </section>

        <section className="card chart" data-tour="chart">
          <h2>Số tiền trả mỗi tháng</h2>
          <p className="key">
            {loan.fix > 0 && <span><i />Ưu đãi {pct(loan.rate)}</span>}
            {loan.fix < loan.term && <span><i className="f" />Thả nổi {pct(loan.float)}</span>}
          </p>
          <div className="bars" role="img" aria-label="Biểu đồ số tiền trả từng tháng" onPointerMove={hover} onClick={hover}>
            {rows.map((x) => (
              <i key={x.month} data-m={x.month} className={`${x.floating ? 'f' : ''} ${x.month === month ? 'on' : ''}`} style={{ height: `${(x.payment / peak.payment) * 100}%` }} />
            ))}
          </div>
          <div className="axis"><span>Tháng 1</span><span>Tháng {rows.length}</span></div>
          <Slider label="Kéo để xem:" display={`tháng ${month}`} value={month} min={1} max={rows.length} onChange={setPick} />
          <div className="read">
            <span>Tháng {row.month}</span>
            <b>{vnd(row.payment)}</b>
            <span className="mute">Gốc {vnd(row.principal)}, lãi {vnd(row.interest)}</span>
            <span className="mute">Còn nợ {vnd(row.balance)}</span>
          </div>
        </section>
      </div>

      <PrepayPanel s={s} set={set} v={v} errors={errors} loan={loan} result={result} />

      <section className="card" data-tour="schedule">
        <h2>Lịch trả nợ theo năm</h2>
        <table className="sched">
          <thead><tr><th>Kỳ</th><th>Tổng trả</th><th className="wide">Gốc</th><th>Lãi</th><th>Còn nợ</th></tr></thead>
          <tbody>
            {years.map((list, y) => {
              const isOpen = open.includes(y);
              return (
                <React.Fragment key={y}>
                  <tr>
                    <td><button aria-expanded={isOpen} onClick={() => setOpen(isOpen ? open.filter((i) => i !== y) : [...open, y])}>Năm {y + 1} {isOpen ? '−' : '+'}</button></td>
                    <td>{short(sum(list, 'payment'))}</td>
                    <td className="wide">{short(sum(list, 'principal'))}</td>
                    <td>{short(sum(list, 'interest'))}</td>
                    <td>{short(list[list.length - 1].balance)}</td>
                  </tr>
                  {isOpen && list.map((x) => (
                    <tr className="m" key={x.month}>
                      <td><i className={`no ${x.floating ? 'f' : ''}`}>{x.month}</i></td>
                      <td>{short(x.payment)}</td>
                      <td className="wide">{short(x.principal)}</td>
                      <td>{short(x.interest)}</td>
                      <td>{short(x.balance)}</td>
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </section>
    </>
  );
};

export default CalcTab;
