export const vnd = (n: number) => Math.round(n).toLocaleString('vi-VN') + ' ₫';

export const short = (n: number) =>
  n >= 1e9
    ? (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ'
    : (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu';

export const pct = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%';

export const digits = (s: string) => s.replace(/\D/g, '');

export const dots = (s: string) => (digits(s) ? Number(digits(s)).toLocaleString('vi-VN') : '');

export const dateTime = (t: number) =>
  new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
