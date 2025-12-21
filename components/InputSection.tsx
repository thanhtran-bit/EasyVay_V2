
import React from 'react';
import { LoanInputs, RepaymentMethod } from '../types';
import { formatNumberWithDots, parseFormattedNumber } from '../utils/format';

interface Props {
  inputs: LoanInputs;
  setInputs: (inputs: LoanInputs) => void;
}

const InputSection: React.FC<Props> = ({ inputs, setInputs }) => {
  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'loanAmount') {
      const numericValue = parseFormattedNumber(value);
      setInputs({ ...inputs, [name]: numericValue });
      return;
    }

    let cleanValue = value;
    if (value.length > 1 && value.startsWith('0') && value[1] !== '.') {
      cleanValue = value.substring(1);
    }
    
    setInputs({
      ...inputs,
      [name]: parseFloat(cleanValue) || 0,
    });
  };

  const setMethod = (method: RepaymentMethod) => {
    setInputs({ ...inputs, repaymentMethod: method });
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-200 space-y-6">
      <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 uppercase tracking-tight">
        <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
        Cấu hình khoản vay
      </h2>

      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phương thức trả nợ</label>
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setMethod('fixed_principal')}
              className={`py-3 px-2 text-xs font-black rounded-xl transition-all ${inputs.repaymentMethod === 'fixed_principal' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              GỐC CHIA ĐỀU
            </button>
            <button
              type="button"
              onClick={() => setMethod('annuity')}
              className={`py-3 px-2 text-xs font-black rounded-xl transition-all ${inputs.repaymentMethod === 'annuity' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              TRẢ GÓP ĐỀU
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số tiền cần vay (VNĐ)</label>
          <div className="relative group">
            <input
              type="text"
              name="loanAmount"
              value={formatNumberWithDots(inputs.loanAmount)}
              onChange={handleNumericChange}
              inputMode="numeric"
              className="w-full px-5 py-5 rounded-2xl border-2 border-blue-100 bg-blue-50/30 focus:border-blue-500 focus:bg-white outline-none transition-all font-black text-3xl text-blue-600 shadow-inner"
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Lãi ưu đãi (%)</label>
              <div className="relative">
                <input
                  type="number"
                  name="interestRate"
                  value={inputs.interestRate || ''}
                  onChange={handleNumericChange}
                  step="0.1"
                  className="w-full px-4 py-4 rounded-xl border-2 border-emerald-100 bg-emerald-50 focus:border-emerald-500 focus:bg-white outline-none transition-all font-black text-xl text-emerald-700 shadow-sm"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-300 font-bold">%</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỳ hạn nộp lãi (TH)</label>
              <div className="relative">
                <input
                  type="number"
                  name="fixedRateMonths"
                  value={inputs.fixedRateMonths || ''}
                  onChange={handleNumericChange}
                  className="w-full px-4 py-4 rounded-xl border-2 border-slate-100 bg-slate-50 focus:border-blue-500 focus:bg-white outline-none transition-all font-black text-xl text-slate-700 shadow-sm"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 font-bold">TH</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Lãi suất thả nổi dự kiến (%)</label>
            <div className="relative">
              <input
                type="number"
                name="floatingInterestRate"
                value={inputs.floatingInterestRate || ''}
                onChange={handleNumericChange}
                step="0.1"
                className="w-full px-4 py-4 rounded-xl border-2 border-amber-100 bg-amber-50 focus:border-amber-500 focus:bg-white outline-none transition-all font-black text-xl text-amber-700 shadow-sm"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-300 font-bold">%</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-end">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời hạn vay tổng cộng</label>
              <span className="text-2xl font-black text-blue-600">{inputs.loanTermMonths}<span className="text-xs ml-1 text-slate-400">tháng</span></span>
            </div>
            <input
              type="range"
              name="loanTermMonths"
              min="6"
              max="120"
              step="6"
              value={inputs.loanTermMonths}
              onChange={handleNumericChange}
              className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputSection;
