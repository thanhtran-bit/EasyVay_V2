
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { LoanInputs, CalculationResult } from '../types';
import { formatVND } from '../utils/format';

interface Props {
  inputs: LoanInputs;
  result: CalculationResult;
}

interface AdviceItem {
  title: string;
  content: string;
  icon: string;
}

const AIAdvisor: React.FC<Props> = ({ inputs, result }) => {
  const [adviceList, setAdviceList] = useState<AdviceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const debounceTimer = useRef<any>(null);

  const getAIAdvice = async () => {
    if (!process.env.API_KEY) return;
    
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const methodLabel = inputs.repaymentMethod === 'fixed_principal' ? 'Gốc chia đều, lãi giảm dần' : 'Trả góp đều (Annuity)';
      
      const prompt = `
        Tôi đang vay mua xe: ${formatVND(inputs.loanAmount)}. 
        Trả tháng đầu: ${formatVND(result.firstMonthlyPayment)}.
        Phương thức: ${methodLabel}. 
        Lãi ưu đãi: ${inputs.interestRate}% trong ${inputs.fixedRateMonths} tháng, sau đó thả nổi ${inputs.floatingInterestRate}%.
        Tổng lãi: ${formatVND(result.totalInterest)}.
        Thời hạn: ${inputs.loanTermMonths} tháng.

        Hãy đưa ra 3-4 nhận định phân tích quan trọng về khoản vay này (về áp lực tài chính, rủi ro lãi suất, và lời khuyên thu nhập cần thiết).
        Mỗi mục hãy chọn 1 emoji/icon minh họa phù hợp nhất (ví dụ: 💸, 📈, 🏠, 🛡️).
        Trả lời bằng tiếng Việt, súc tích, chuyên nghiệp.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                icon: { type: Type.STRING }
              },
              required: ['title', 'content', 'icon']
            }
          }
        }
      });

      const text = response.text?.trim();
      if (text) {
        try {
          const parsedAdvice = JSON.parse(text);
          setAdviceList(parsedAdvice);
          setOpenIndex(0);
        } catch (e) {
          const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsedAdvice = JSON.parse(cleanJson);
          setAdviceList(parsedAdvice);
          setOpenIndex(0);
        }
      }
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    
    debounceTimer.current = setTimeout(() => {
      getAIAdvice();
    }, 1500);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [inputs.loanAmount, inputs.repaymentMethod, inputs.interestRate, inputs.loanTermMonths]);

  if (!adviceList.length && !loading) return null;

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
          Nhận định chuyên sâu từ AI
        </h3>
        {loading && <div className="text-[10px] font-bold text-blue-500 animate-pulse">Đang cập nhật phân tích...</div>}
      </div>

      <div className="p-4 sm:p-6">
        {loading && !adviceList.length ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl shrink-0"></div>
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                  <div className="h-3 bg-slate-100 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {adviceList.map((item, index) => (
              <div 
                key={index} 
                className={`border transition-all duration-300 rounded-2xl ${openIndex === index ? 'bg-blue-50/40 border-blue-100 shadow-sm' : 'border-slate-50 hover:bg-slate-50 cursor-pointer'}`}
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl ${openIndex === index ? 'bg-white shadow-sm' : 'bg-slate-50'}`}>
                      {item.icon}
                    </div>
                    <span className={`font-black text-sm tracking-tight ${openIndex === index ? 'text-blue-700' : 'text-slate-700'}`}>
                      {item.title}
                    </span>
                  </div>
                  <svg className={`h-4 w-4 text-slate-300 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <div className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-5 pb-5 pl-14 text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {item.content}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bg-slate-50 px-6 py-2 border-t border-slate-100">
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] text-center">
          Dữ liệu phân tích thời gian thực • Gemini AI
        </p>
      </div>
    </div>
  );
};

export default AIAdvisor;
