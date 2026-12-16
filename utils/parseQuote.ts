export interface Quote {
  rate?: number;
  fix?: number;
  float?: number;
  term?: number;
  fee?: number;
  questions: string[];
}

const FEE = /phí|phạt|trước hạn|tất toán/;
const FLOAT = /thả nổi|sau đó|sau ưu đãi|hết ưu đãi|sau thời gian|các năm sau/;

/** Đọc tin nhắn báo giá bằng quy tắc, chạy ngay trên máy người dùng (không gửi đi đâu). */
export function parseQuote(input: string): Quote {
  const text = input.normalize('NFC').toLowerCase();
  const q: Quote = { questions: [] };
  let lastWasFee = false;

  // Tách thành từng vế, không tách dấu phẩy hoặc chấm nằm trong số (9,2%).
  for (const clause of text.split(/[;\n]|[.,](?!\d)/)) {
    const marks = [...clause.matchAll(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(%|tháng|năm)/g)];
    let prev = 0;
    let feeClause = false;
    marks.forEach((m, i) => {
      const before = clause.slice(prev, m.index);
      const end = m.index! + m[0].length;
      const after = clause.slice(end, marks[i + 1]?.index ?? clause.length);
      const value = Number(m[1].replace(',', '.'));
      prev = end;
      if (FEE.test(before)) feeClause = true;

      if (m[2] === '%') {
        if (/biên độ/.test(before)) return;
        if (/^\s*(giá|trị)/.test(after) || /trả trước(?! hạn)|vay tối đa/.test(before) || value > 30) return;
        if (FEE.test(before) || (lastWasFee && !/lãi|suất|nổi|ưu đãi|gói/.test(before))) {
          q.fee ??= value;
          lastWasFee = true;
          return;
        }
        lastWasFee = false;
        if (FLOAT.test(before)) q.float ??= value;
        else if (q.rate === undefined) q.rate = value;
        else q.float ??= value;
        return;
      }

      if (feeClause || lastWasFee) return;
      const months = Math.round(m[2] === 'năm' ? value * 12 : value);
      if (/^\s*đầu/.test(after) || /cố định|ưu đãi/.test(before)) q.fix ??= months;
      else if (/thời hạn|kỳ hạn|tối đa|thời gian|vay/.test(before)) q.term ??= months;
      else if (q.fix === undefined) q.fix = months;
      else q.term ??= months;
    });
  }

  if (q.rate === undefined) q.questions.push('Lãi suất ưu đãi là bao nhiêu phần trăm một năm?');
  if (q.fix === undefined) q.questions.push('Lãi ưu đãi áp dụng trong bao nhiêu tháng?');
  if (q.float === undefined) q.questions.push('Hết ưu đãi, lãi thả nổi khoảng bao nhiêu?');
  if (!/biên độ/.test(text)) q.questions.push('Lãi thả nổi tính theo lãi suất nào, cộng biên độ bao nhiêu?');
  if (q.fee === undefined) q.questions.push('Trả nợ trước hạn thì phí bao nhiêu?');
  if (!/bảo hiểm/.test(text)) q.questions.push('Có bắt buộc mua bảo hiểm không?');
  return q;
}
