import React from 'react';
import { Inputs, Loan, Offer } from '../types';
import { comparison, offerLoan, offerName } from '../utils/loan';
import { pct, vnd } from '../utils/format';
import Field from './Field';

interface Props {
  s: Inputs;
  set: (p: Partial<Inputs>) => void;
  loan: Loan;
  onUse: (o: Offer) => void;
}

const EXAMPLE: [Offer, Offer] = [
  { name: 'Gói B (ví dụ)', rate: '7,2', fix: '6', float: '12,2' },
  { name: 'Gói C (ví dụ)', rate: '9,2', fix: '24', float: '10,8' },
];
const EMPTY: Offer = { name: '', rate: '', fix: '', float: '' };

const CompareTab: React.FC<Props> = ({ s, set, loan, onUse }) => {
  const list = comparison(s, loan);
  const max = Math.max(1, ...list.map((o) => o.result.interest));
  const best = list.reduce((a, b) => (b.result.interest < a.result.interest ? b : a));
  const lowest = list.reduce((a, b) => (b.loan.rate < a.loan.rate ? b : a));
  const untouched = s.offers.every((o) => !o.name && !o.rate && !o.fix && !o.float);

  const edit = (i: number, p: Partial<Offer>) => set({ offers: s.offers.map((o, j) => (j === i ? { ...o, ...p } : o)) as [Offer, Offer] });

  return (
    <>
      <section className="card">
        <h2>Nhập các gói muốn so sánh</h2>
        <p className="mute">Gói A lấy từ tab Tính. Gói B và C do bạn tự điền theo báo giá của ngân hàng. Mọi gói dùng chung số tiền vay, thời hạn và cách trả nợ.</p>
        {untouched && <button className="example" onClick={() => set({ offers: EXAMPLE })}>Điền thử số liệu ví dụ</button>}
        <div className="offers">
          {s.offers.map((o, i) => {
            const started = o.rate || o.fix || o.float;
            return (
              <div className="offer" key={i} data-tour={i === 0 ? 'offers' : undefined}>
                <Field text maxLength={30} label={`Tên gói ${'BC'[i]}`} placeholder="Ví dụ: tên ngân hàng" value={o.name} onChange={(name) => edit(i, { name })} />
                <Field label="Lãi ưu đãi" tone="green" unit="%/năm" value={o.rate} onChange={(rate) => edit(i, { rate })} />
                <Field label="Ưu đãi trong" unit="tháng" value={o.fix} onChange={(fix) => edit(i, { fix })} />
                <Field label="Lãi thả nổi dự kiến" tone="amber" unit="%/năm" value={o.float} onChange={(float) => edit(i, { float })} />
                {started && !offerLoan(o, loan) && <p className="err">Điền đủ 3 ô: lãi từ 0 đến 30%, ưu đãi tối đa {loan.term} tháng.</p>}
                {(started || o.name) && <button onClick={() => edit(i, EMPTY)}>Xóa gói này</button>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="card" data-tour="compareResult">
        <h2>Kết quả so sánh</h2>
        <p className="find">
          {list.length < 2
            ? 'Điền ít nhất một gói ở trên để so sánh với gói A.'
            : lowest !== best
              ? `${lowest.name} có lãi ưu đãi thấp nhất, nhưng ${best.name} tốn ít lãi nhất`
              : `${best.name} tốn ít lãi nhất`}
        </p>
        <div className="offers three">
          {list.map((o, i) => {
            const isBest = list.length > 1 && o === best;
            const source = s.offers.find((x, j) => offerName(x, j) === o.name && offerLoan(x, loan));
            return (
              <div className={`offer ${i === 0 ? 'mine' : ''} ${isBest ? 'best' : ''}`} key={i}>
                <p className="line"><b>{o.name}</b>{isBest && <span className="tag">Ít lãi nhất</span>}</p>
                <p className="mute">{pct(o.loan.rate)} trong {o.loan.fix} tháng, sau đó {pct(o.loan.float)}</p>
                <p className="line"><span>Tổng lãi</span><b className="cost">{vnd(o.result.interest)}</b></p>
                <div className="track"><i style={{ width: `${(o.result.interest / max) * 100}%` }} /></div>
                <p className="line"><span className="mute">Tháng cao nhất (tháng {o.result.peak.month})</span><span>{vnd(o.result.peak.payment)}</span></p>
                {i > 0 && source && <button onClick={() => onUse(source)}>Dùng gói này để tính</button>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default CompareTab;
