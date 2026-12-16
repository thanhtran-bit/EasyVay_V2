import { Inputs, Offer, SavedLoan } from '../types';
import { DEFAULTS, TERM_MAX, TERM_MIN } from './loan';

const DRAFT = 'easyvay.draft';
const SAVED = 'easyvay.saved';
const TOUR = 'easyvay.tourSeen';

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

const text = (v: unknown, fallback: string, max = 14) => (typeof v === 'string' ? v.slice(0, max) : fallback);
const num = (v: unknown, lo: number, hi: number, fallback: number) =>
  v !== null && v !== '' && Number.isFinite(Number(v)) ? Math.min(hi, Math.max(lo, Number(v))) : fallback;

/** Dữ liệu đọc từ máy hoặc từ link chia sẻ có thể thiếu hoặc sai, nên luôn làm sạch. */
export function clean(raw: unknown): Inputs {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const D = DEFAULTS;
  const offer = (i: number): Offer => {
    const x = ((Array.isArray(o.offers) ? o.offers[i] : null) || {}) as Record<string, unknown>;
    return { name: text(x.name, '', 30), rate: text(x.rate, ''), fix: text(x.fix, ''), float: text(x.float, '') };
  };
  return {
    price: text(o.price, D.price),
    down: num(o.down, 0, 80, D.down),
    rate: text(o.rate, D.rate),
    fix: text(o.fix, D.fix),
    float: text(o.float, D.float),
    term: num(o.term, TERM_MIN, TERM_MAX, D.term),
    annuity: o.annuity === true,
    income: text(o.income, D.income),
    prepayAmount: text(o.prepayAmount, D.prepayAmount),
    prepayMonth: num(o.prepayMonth, 1, TERM_MAX, D.prepayMonth),
    prepayFee: text(o.prepayFee, D.prepayFee),
    offers: [offer(0), offer(1)],
  };
}

export function loadInitial(): Inputs {
  const m = location.hash.match(/^#v=(.+)$/);
  if (m) {
    try {
      const shared = JSON.parse(decodeURIComponent(m[1]));
      history.replaceState(null, '', location.pathname);
      return clean(shared);
    } catch {
      /* link hỏng: dùng bản nháp */
    }
  }
  return clean(read(DRAFT));
}

export const saveDraft = (s: Inputs) => write(DRAFT, s);

/** Link chia sẻ không kèm thu nhập. */
export const shareUrl = ({ income: _income, ...rest }: Inputs) =>
  `${location.origin}${location.pathname}#v=${encodeURIComponent(JSON.stringify(rest))}`;

export function loadSaved(): SavedLoan[] {
  const list = read(SAVED);
  if (!Array.isArray(list)) return [];
  return list
    .filter((x) => x && typeof x.id === 'string')
    .map((x) => ({ id: x.id, name: text(x.name, 'Khoản vay', 60), savedAt: Number(x.savedAt) || 0, inputs: clean(x.inputs) }));
}

export const storeSaved = (list: SavedLoan[]) => write(SAVED, list);

export const tourSeen = (): string[] => {
  const v = read(TOUR);
  return Array.isArray(v) ? v : [];
};
export const markTour = (tabs: string[]) => write(TOUR, [...new Set([...tourSeen(), ...tabs])]);
