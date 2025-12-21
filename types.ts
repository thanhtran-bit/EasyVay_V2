
export type RepaymentMethod = 'fixed_principal' | 'annuity';

export interface LoanInputs {
  loanAmount: number; 
  interestRate: number; 
  fixedRateMonths: number; 
  floatingInterestRate: number; 
  loanTermMonths: number;
  repaymentMethod: RepaymentMethod;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  isFloating: boolean;
}

export interface CalculationResult {
  firstMonthlyPayment: number; 
  lastMonthlyPayment: number;  
  isConstantPayment: boolean;
  totalInterest: number;
  totalPayment: number;
  principalAmount: number;
  schedule: AmortizationRow[];
}
