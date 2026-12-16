export type TabId = 'calc' | 'compare' | 'prepay' | 'quote' | 'saved';

export interface Offer {
  name: string;
  rate: string;
  fix: string;
  float: string;
}

/** Những gì người dùng nhập. Giữ dạng chuỗi để ô nhập không tự sửa khi đang gõ. */
export interface Inputs {
  price: string;
  down: number;
  rate: string;
  fix: string;
  float: string;
  term: number;
  annuity: boolean;
  income: string;
  prepayAmount: string;
  prepayMonth: number;
  prepayFee: string;
  offers: [Offer, Offer];
}

export type NumField = 'price' | 'rate' | 'fix' | 'float' | 'income' | 'prepayAmount' | 'prepayFee';
export type Values = Record<NumField, number>;
export type Errors = Partial<Record<NumField, string>>;

export interface Loan {
  amount: number;
  rate: number;
  fix: number;
  float: number;
  term: number;
  annuity: boolean;
}

export interface Row {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
  floating: boolean;
}

export interface Result {
  rows: Row[];
  interest: number;
  fee: number;
  peak: Row;
}

export interface SavedLoan {
  id: string;
  name: string;
  savedAt: number;
  inputs: Inputs;
}
