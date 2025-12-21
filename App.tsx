
import React, { useState, useMemo } from 'react';
import { LoanInputs } from './types';
import { calculateLoan } from './utils/calculations';
import InputSection from './components/InputSection';
import SummaryCards from './components/SummaryCards';
import Visualizations from './components/Visualizations';
import AmortizationTable from './components/AmortizationTable';
import AIAdvisor from './components/AIAdvisor';
import FeedbackModal from './components/FeedbackModal';
import { formatVND } from './utils/format';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<LoanInputs>({
    loanAmount: 500000000,
    interestRate: 8.5,
    fixedRateMonths: 12,
    floatingInterestRate: 11.5,
    loanTermMonths: 60,
    repaymentMethod: 'fixed_principal'
  });

  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const result = useMemo(() => calculateLoan(inputs), [inputs]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Kết quả tính trả góp EasyVay',
          text: `Tính toán khoản vay ${formatVND(inputs.loanAmount)} - Trả tháng đầu: ${formatVND(result.firstMonthlyPayment)}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      alert('Trình duyệt của bạn không hỗ trợ chia sẻ nhanh. Hãy copy đường link!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pb-10 bg-slate-50 text-slate-900">
      {/* Header - Hidden when printing */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05a2.5 2.5 0 014.9 0H19a1 1 0 001-1V8a1 1 0 00-1-1h-5z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <h1 className="text-xl font-black tracking-tight text-slate-800 leading-none">
                  EasyVay
                </h1>
                <span className="text-[9px] text-slate-400 font-medium italic opacity-70">create by Just Thanh</span>
              </div>
              <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Financial Tool</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsFeedbackOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors group relative"
              title="Góp ý & Đánh giá"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            </button>
            <button 
              onClick={handlePrint}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
              title="In báo cáo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 00-2 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
            </button>
            <button 
              onClick={handleShare}
              className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-md shadow-slate-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span className="hidden sm:inline">Chia sẻ</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-6 sm:pt-8">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-10">
          
          {/* Sidebar: Inputs */}
          <div className="w-full lg:w-80 shrink-0 print:hidden">
            <div className="lg:sticky lg:top-24 space-y-4">
              <InputSection inputs={inputs} setInputs={setInputs} />
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Ghi chú nhanh</h4>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Lãi suất có thể thay đổi tùy chính sách từng ngân hàng.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Nên chuẩn bị thêm 10-15% giá trị xe cho các loại thuế phí lăn bánh.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard Area */}
          <div className="flex-1 space-y-6 sm:space-y-8">
            <SummaryCards result={result} />
            
            <div className="grid grid-cols-1 gap-6 sm:gap-8">
              <Visualizations result={result} />
              <AmortizationTable result={result} />
            </div>

            {/* AI Advisor - Moved to the bottom */}
            <div className="print:hidden">
              <AIAdvisor inputs={inputs} result={result} />
            </div>
          </div>
        </div>
      </main>

      {/* Feedback Modal */}
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

      <footer className="max-w-7xl mx-auto px-4 mt-16 text-center text-slate-400 text-[10px] sm:text-xs pb-10 border-t border-slate-100 pt-8 print:mt-8">
        <p className="font-medium">© 2024 EasyVay - Professional Financial Calculator</p>
        <p className="mt-1">Thông tin được cung cấp chỉ mang tính chất dự toán tham khảo.</p>
      </footer>
    </div>
  );
};

export default App;
