
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CalculationResult } from '../types';
import { formatVND } from '../utils/format';

interface Props {
  result: CalculationResult;
}

const Visualizations: React.FC<Props> = ({ result }) => {
  const pieData = [
    { name: 'Gốc', value: result.principalAmount },
    { name: 'Lãi', value: result.totalInterest },
  ];

  const COLORS = ['#3b82f6', '#ef4444'];

  const areaData = result.schedule.filter((_, i) => i % 6 === 0 || i === result.schedule.length - 1).map(row => ({
    thang: `T${row.month}`,
    duNo: Math.round(row.remainingBalance),
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[350px] sm:min-h-[400px]">
        <h3 className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Phân bổ Gốc & Lãi</h3>
        <div className="h-[250px] sm:h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(value: number) => formatVND(value)} 
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 min-h-[350px] sm:min-h-[400px]">
        <h3 className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Dư nợ thực tế</h3>
        <div className="h-[250px] sm:h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData}>
              <defs>
                <linearGradient id="colorDuNo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="thang" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} interval="preserveStartEnd" />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(value: number) => formatVND(value)} 
              />
              <Area type="monotone" dataKey="duNo" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorDuNo)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Visualizations;
