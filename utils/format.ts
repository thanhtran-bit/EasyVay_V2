
export const formatVND = (value: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatPercent = (value: number) => {
  return `${value}%`;
};

/**
 * Định dạng số với dấu chấm phân cách nghìn để dùng trong thẻ input text
 */
export const formatNumberWithDots = (value: number | string): string => {
  if (!value && value !== 0) return '';
  const num = typeof value === 'string' ? value.replace(/\D/g, '') : value.toString();
  if (num === '') return '';
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Loại bỏ dấu chấm để lấy giá trị số nguyên
 */
export const parseFormattedNumber = (value: string): number => {
  return parseInt(value.replace(/\./g, ''), 10) || 0;
};
