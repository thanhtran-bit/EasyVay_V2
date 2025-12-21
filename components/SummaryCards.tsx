
import React from 'react';
import { CalculationResult } from '../types';
import { formatVND } from '../utils/format';

interface Props {
  result: CalculationResult;
}

const SummaryCards: React.FC<Props> = ({ result }) => {
  const isRange = result.firstMonthlyPayment !== result.lastMonthlyPayment;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Monthly Repayment Card - Main Highlight */}
      <div className="sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-6 rounded-3xl shadow-xl text-white relative overflow-hidden group">
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
        
        <p className="text-blue-100 text-[10px] font-black uppercase tracking-[0.2em] mb-3">
          {isRange ? "Trả tháng đầu cao nhất" : "Trả cố định hàng tháng"}
        </p>
        <h3 className="text-3xl sm:text-4xl font-black leading-none tracking-tight mb-1">
          {formatVND(result.firstMonthlyPayment)}
        </h3>
        
        {isRange && (
          <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between">
            <div>
                <p className="text-blue-200 text-[9px] font-bold uppercase tracking-widest mb-1 opacity-80">Tháng cuối (dự kiến)</p>
                <h3 className="text-xl font-black text-blue-50">{formatVND(result.lastMonthlyPayment)}</h3>
            </div>
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
            </div>
          </div>
        )}
      </div>

      {/* Loan Principal Card */}
      <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 flex flex-col justify-between hover:border-blue-200 transition-colors">
        <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-3">Số nợ gốc vay</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">{formatVND(result.principalAmount)}</h3>
        </div>
        <div className="mt-4 flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            Giải ngân ngân hàng
        </div>
      </div>

      {/* Total Interest Card */}
      <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 flex flex-col justify-between hover:border-rose-200 transition-colors">
        <div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-3 text-rose-500">Tổng lãi phải trả</p>
            <h3 className="text-2xl font-black text-rose-600 tracking-tight">{formatVND(result.totalInterest)}</h3>
        </div>
        <div className="mt-4 flex items-center justify-between">
            <span className="text-slate-400 text-[10px] font-bold">Thời hạn {result.schedule.length} tháng</span>
            <span className="text-rose-100 font-black text-2xl">!</span>
        </div>
      </div>
    </div>
  );
};

export default SummaryCards;
