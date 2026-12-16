import type { Cell, SheetData } from 'write-excel-file';
import { Inputs, Loan, Result, Values } from '../types';
import { comparison } from './loan';

const MONEY = '#,##0';
const head = (value: string): Cell => ({ value, fontWeight: 'bold', backgroundColor: '#0065E0', color: '#FFFFFF' });
const txt = (value: string): Cell => ({ value, type: String });
const money = (value: number): Cell => ({ value: Math.round(value), type: Number, format: MONEY });
const num = (value: number): Cell => ({ value, type: Number });

export async function exportExcel(s: Inputs, v: Values, loan: Loan, r: Result) {
  // Chỉ tải thư viện khi người dùng bấm xuất Excel.
  const { default: writeXlsxFile } = await import('write-excel-file');

  const summary: SheetData = [
    [head('EasyVay'), head('Kết quả tính khoản vay')],
    [txt('Giá xe (₫)'), money(v.price)],
    [txt('Trả trước (%)'), num(s.down)],
    [txt('Số tiền vay (₫)'), money(loan.amount)],
    [txt('Lãi ưu đãi (%/năm)'), num(loan.rate)],
    [txt('Thời gian ưu đãi (tháng)'), num(loan.fix)],
    [txt('Lãi thả nổi dự kiến (%/năm)'), num(loan.float)],
    [txt('Thời hạn vay (tháng)'), num(loan.term)],
    [txt('Cách trả nợ'), txt(loan.annuity ? 'Trả góp đều' : 'Gốc chia đều')],
    [txt('Trả tháng đầu (₫)'), money(r.rows[0].payment)],
    [txt('Tháng trả cao nhất'), num(r.peak.month)],
    [txt('Số tiền tháng cao nhất (₫)'), money(r.peak.payment)],
    [txt('Tổng lãi (₫)'), money(r.interest)],
    [txt('Tổng phải trả (₫)'), money(loan.amount + r.interest)],
    [txt('Kết quả chỉ để tham khảo, con số cuối cùng theo hợp đồng của ngân hàng.')],
  ];

  const schedule: SheetData = [
    ['Tháng', 'Giai đoạn', 'Tổng trả (₫)', 'Gốc (₫)', 'Lãi (₫)', 'Còn nợ (₫)'].map(head),
    ...r.rows.map((x) => [
      num(x.month),
      txt(x.floating ? 'Thả nổi' : 'Ưu đãi'),
      money(x.payment),
      money(x.principal),
      money(x.interest),
      money(x.balance),
    ]),
  ];

  const compare: SheetData = [
    ['Gói', 'Lãi ưu đãi (%)', 'Ưu đãi (tháng)', 'Lãi thả nổi (%)', 'Tháng cao nhất (₫)', 'Tổng lãi (₫)'].map(head),
    ...comparison(s, loan).map((o) => [
      txt(o.name),
      num(o.loan.rate),
      num(o.loan.fix),
      num(o.loan.float),
      money(o.result.peak.payment),
      money(o.result.interest),
    ]),
  ];

  await writeXlsxFile([summary, schedule, compare], {
    sheets: ['Tóm tắt', 'Lịch trả nợ', 'So sánh gói vay'],
    columns: [
      [{ width: 32 }, { width: 26 }],
      [{ width: 8 }, { width: 12 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }],
      [{ width: 24 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 20 }, { width: 20 }],
    ],
    fileName: 'EasyVay-khoan-vay.xlsx',
  });
}
