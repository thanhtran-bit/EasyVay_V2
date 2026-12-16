import React, { useState } from 'react';
import { SavedLoan } from '../types';
import { calculate, toLoan, validate } from '../utils/loan';
import { dateTime, short, vnd } from '../utils/format';
import Field from './Field';

interface Props {
  list: SavedLoan[];
  suggested: string;
  onSave: (name: string) => void;
  onOpen: (x: SavedLoan) => void;
  onDelete: (id: string) => void;
}

const SavedTab: React.FC<Props> = ({ list, suggested, onSave, onOpen, onDelete }) => {
  const [name, setName] = useState('');
  const [asking, setAsking] = useState<string | null>(null);

  return (
    <>
      <section className="card form">
        <h2>Lưu khoản vay đang tính</h2>
        <form className="saveRow" data-tour="saveName" onSubmit={(e) => { e.preventDefault(); onSave(name.trim() || suggested); setName(''); }}>
          <Field text maxLength={60} label="Đặt tên để dễ tìm" placeholder={suggested} value={name} onChange={setName} />
          <button className="main">Lưu</button>
        </form>
        <p className="mute">Dữ liệu nằm trong trình duyệt trên máy này, hôm sau mở lại vẫn còn. Dữ liệu sẽ mất nếu bạn xóa dữ liệu trình duyệt hoặc dùng chế độ ẩn danh, và không tự sang máy khác. Muốn giữ chắc chắn, hãy xuất PDF hoặc Excel.</p>
      </section>

      <section className="card" data-tour="savedList">
        <h2>Khoản vay đã lưu ({list.length})</h2>
        {list.length === 0 && <p className="mute">Chưa có khoản vay nào được lưu.</p>}
        <div className="offers">
          {list.map((x) => {
            const { values } = validate(x.inputs, {});
            const loan = toLoan(x.inputs, values);
            const r = calculate(loan);
            return (
              <div className="offer" key={x.id}>
                <p className="line"><b>{x.name}</b></p>
                <p className="mute">Lưu lúc {dateTime(x.savedAt)}</p>
                <p className="line"><span>Vay {short(loan.amount)}, {loan.term} tháng</span></p>
                <p className="line"><span className="mute">Tháng cao nhất</span><span>{vnd(r.peak.payment)}</span></p>
                <p className="line"><span className="mute">Tổng lãi</span><b className="cost">{vnd(r.interest)}</b></p>
                {asking === x.id ? (
                  <div className="targets">
                    <button className="danger" onClick={() => { onDelete(x.id); setAsking(null); }}>Xóa hẳn</button>
                    <button onClick={() => setAsking(null)}>Giữ lại</button>
                  </div>
                ) : (
                  <div className="targets">
                    <button className="main" onClick={() => onOpen(x)}>Mở lại</button>
                    <button onClick={() => setAsking(x.id)}>Xóa</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default SavedTab;
