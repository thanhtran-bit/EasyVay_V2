
import React, { useState } from 'react';
import { CalculationResult } from '../types';
import { formatVND } from '../utils/format';

interface Props {
  result: CalculationResult;
}

const AmortizationTable: React.FC<Props> = ({ result }) => {
  const [expanded, setExpanded] = useState(false);
  const displayRows = expanded ? result.schedule : result.schedule.slice(0, 12);

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-800 uppercase tracking-widest">Lịch trả nợ chi tiết</h3>
          <div className="flex items-center gap-3 mt-1">
             <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Ưu đãi</span>
             </div>
             <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span className="text-[9px] text-amber-600 font-bold uppercase tracking-tighter">Thả nổi</span>
             </div>
          </div>
        </div>
        <button 
          onClick={() => setExpanded(!expanded)}
          className="text-white text-xs font-black uppercase tracking-widest hover:bg-blue-700 bg-blue-600 px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-100"
        >
          {expanded ? 'Thu gọn' : 'Xem tất cả'}
        </button>
      </div>
      
      <div className="overflow-x-auto scrollbar-hide">
        <table className="w-full text-left">
          <thead className="bg-white text-slate-400 text-[10px] font-black uppercase tracking-[0.1em]">
            <tr>
              <th className="px-5 py-4">Kỳ</th>
              <th className="px-5 py-4">Tổng trả</th>
              <th className="px-5 py-4">Gốc</th>
              <th className="px-5 py-4">Tiền lãi</th>
              <th className="px-5 py-4 text-right">Dư nợ còn lại</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayRows.map((row) => (
              <tr key={row.month} className={`hover:bg-slate-50/80 transition-colors text-xs sm:text-sm ${row.isFloating ? 'bg-amber-50/30' : ''}`}>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-black ${row.isFloating ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {row.month}
                  </span>
                </td>
                <td className="px-5 py-4 font-black text-slate-800 whitespace-nowrap">
                  {formatVND(row.payment)}
                </td>
                <td className="px-5 py-4 text-slate-600 font-bold whitespace-nowrap">{formatVND(row.principal)}</td>
                <td className={`px-5 py-4 font-black whitespace-nowrap ${row.isFloating ? 'text-amber-600' : 'text-rose-500'}`}>
                  {formatVND(row.interest)}
                </td>
                <td className="px-5 py-4 text-slate-400 font-mono text-[10px] text-right font-bold">
                  {formatVND(row.remainingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {!expanded && result.schedule.length > 12 && (
        <button 
          onClick={() => setExpanded(true)}
          className="w-full p-4 bg-slate-50 text-center text-blue-600 text-[11px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all border-t border-slate-100"
        >
          Mở rộng lịch trả nợ ({result.schedule.length} tháng)
        </button>
      )}
    </div>
  );
};

export default AmortizationTable;
