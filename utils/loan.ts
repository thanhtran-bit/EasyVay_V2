import { Errors, Inputs, Loan, NumField, Offer, Result, Row, Values } from '../types';
import { digits } from './format';

export const TERM_MIN = 6;
export const TERM_MAX = 120;

export const DEFAULTS: Inputs = {
  price: '625000000',
  down: 20,
  rate: '8,5',
  fix: '12',
  float: '11,5',
  term: 60,
  annuity: false,
  income: '',
  prepayAmount: '100000000',
  prepayMonth: 24,
  prepayFee: '2',
  offers: [
    { name: '', rate: '', fix: '', float: '' },
    { name: '', rate: '', fix: '', float: '' },
  ],
};

const MONEY: NumField[] = ['price', 'income', 'prepayAmount'];

const toNumber = (s: string) => (/^\d+([.,]\d*)?$/.test(s.trim()) ? Number(s.trim().replace(',', '.')) : NaN);

/** Đổi ô nhập thành số. Ô sai thì báo lỗi và tính tiếp bằng số hợp lệ gần nhất. */
export function validate(s: Inputs, last: Partial<Values>): { values: Values; errors: Errors } {
  const limits: Record<NumField, [number, number, string]> = {
    price: [1e7, 2e10, 'Nhập từ 10 triệu đến 20 tỷ'],
    rate: [0, 30, 'Nhập từ 0 đến 30'],
    fix: [0, s.term, `Nhập số tháng từ 0 đến ${s.term} (bằng thời hạn vay)`],
    float: [0, 30, 'Nhập từ 0 đến 30'],
    income: [0, 1e10, 'Số quá lớn'],
    prepayAmount: [0, 2e10, 'Nhập từ 0 đến 20 tỷ'],
    prepayFee: [0, 10, 'Nhập từ 0 đến 10'],
  };
  const values = {} as Values;
  const errors: Errors = {};
  (Object.keys(limits) as NumField[]).forEach((k) => {
    const [lo, hi, msg] = limits[k];
    const raw = s[k];
    const v = MONEY.includes(k) ? (raw === '' ? (k === 'income' ? 0 : NaN) : Number(digits(raw))) : toNumber(raw);
    if (v >= lo && v <= hi && (k !== 'fix' || Number.isInteger(v))) {
      values[k] = v;
    } else {
      errors[k] = `${msg}. Đang tính theo số hợp lệ gần nhất.`;
      const fallback = last[k] ?? (MONEY.includes(k) ? Number(DEFAULTS[k] || 0) : toNumber(DEFAULTS[k]));
      values[k] = Math.min(hi, Math.max(lo, fallback));
    }
  });
  return { values, errors };
}

export const toLoan = (s: Inputs, v: Values): Loan => ({
  amount: v.price * (1 - s.down / 100),
  rate: v.rate,
  fix: v.fix,
  float: v.float,
  term: s.term,
  annuity: s.annuity,
});

/** Trả về null khi gói chưa điền đủ hoặc sai. */
export function offerLoan(o: Offer, base: Loan): Loan | null {
  const rate = toNumber(o.rate);
  const fix = toNumber(o.fix);
  const float = toNumber(o.float);
  if (!(rate <= 30) || !(float <= 30) || !Number.isInteger(fix) || fix > base.term) return null;
  return { ...base, rate, fix, float };
}

export function calculate(loan: Loan, prepay?: { month: number; amount: number; feePct: number }): Result {
  // Khi trả trước hạn, giữ nguyên mức trả của lịch gốc nên khoản vay kết thúc sớm hơn.
  const base = prepay ? calculate(loan).rows : null;
  const rows: Row[] = [];
  let balance = loan.amount;
  let level = 0;
  let totalInterest = 0;
  let fee = 0;

  for (let month = 1; month <= loan.term && balance > 1; month++) {
    const floating = month > loan.fix;
    const r = (floating ? loan.float : loan.rate) / 1200;
    const interest = balance * r;
    if (loan.annuity && (month === 1 || month === loan.fix + 1)) {
      const left = loan.term - month + 1;
      level = r ? (balance * r) / (1 - Math.pow(1 + r, -left)) : balance / left;
    }
    let principal = loan.annuity ? (base ? base[month - 1].payment : level) - interest : loan.amount / loan.term;
    if (month === loan.term || principal > balance) principal = balance;
    balance -= principal;
    totalInterest += interest;
    if (prepay && month === prepay.month) {
      const extra = Math.min(prepay.amount, balance);
      balance -= extra;
      fee = (extra * prepay.feePct) / 100;
    }
    rows.push({ month, payment: principal + interest, principal, interest, balance, floating });
  }
  const peak = rows.reduce((a, b) => (b.payment > a.payment + 0.5 ? b : a));
  return { rows, interest: totalInterest, fee, peak };
}

export const offerName = (o: Offer, i: number) => o.name.trim() || `Gói ${'BC'[i]}`;

/** Các gói đã đủ số liệu, gói A luôn đứng đầu. */
export function comparison(s: Inputs, loan: Loan) {
  const list = [{ name: 'Gói A (đang nhập)', loan }];
  s.offers.forEach((o, i) => {
    const l = offerLoan(o, loan);
    if (l) list.push({ name: offerName(o, i), loan: l });
  });
  return list.map((x) => ({ ...x, result: calculate(x.loan) }));
}
