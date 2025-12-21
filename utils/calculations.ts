
import { LoanInputs, CalculationResult, AmortizationRow } from '../types';

export const calculateLoan = (inputs: LoanInputs): CalculationResult => {
  const { 
    loanAmount,
    interestRate, 
    fixedRateMonths, 
    floatingInterestRate, 
    loanTermMonths,
    repaymentMethod
  } = inputs;

  const principalAmount = loanAmount;
  const initialMonthlyRate = (interestRate / 100) / 12;
  const floatingMonthlyRate = (floatingInterestRate / 100) / 12;

  const schedule: AmortizationRow[] = [];
  let remainingBalance = principalAmount;
  let totalInterest = 0;

  // For Annuity recalculation
  let currentFixedPayment = 0;

  const calculateAnnuityPMT = (principal: number, monthlyRate: number, months: number) => {
    if (monthlyRate === 0) return principal / months;
    return (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  };

  if (repaymentMethod === 'annuity') {
    currentFixedPayment = calculateAnnuityPMT(principalAmount, initialMonthlyRate, loanTermMonths);
  }

  for (let m = 1; m <= loanTermMonths; m++) {
    const isFloating = m > fixedRateMonths;
    const currentMonthlyRate = isFloating ? floatingMonthlyRate : initialMonthlyRate;
    
    let principal = 0;
    let interest = remainingBalance * currentMonthlyRate;
    let payment = 0;

    if (repaymentMethod === 'fixed_principal') {
      principal = principalAmount / loanTermMonths;
      // Handle last month precision
      if (m === loanTermMonths) principal = remainingBalance;
      payment = principal + interest;
    } else {
      // Annuity
      // If we just entered floating period, recalculate the constant payment based on remaining debt
      if (m === fixedRateMonths + 1) {
        currentFixedPayment = calculateAnnuityPMT(remainingBalance, floatingMonthlyRate, loanTermMonths - fixedRateMonths);
      }
      payment = currentFixedPayment;
      principal = payment - interest;
      // Handle last month precision
      if (m === loanTermMonths) {
        principal = remainingBalance;
        payment = principal + interest;
      }
    }

    totalInterest += interest;
    remainingBalance -= principal;

    schedule.push({
      month: m,
      payment,
      principal,
      interest,
      remainingBalance: Math.max(0, remainingBalance),
      isFloating
    });
  }

  return {
    firstMonthlyPayment: schedule[0]?.payment || 0,
    lastMonthlyPayment: schedule[schedule.length - 1]?.payment || 0,
    isConstantPayment: repaymentMethod === 'annuity' && fixedRateMonths >= loanTermMonths,
    totalInterest,
    totalPayment: principalAmount + totalInterest,
    principalAmount,
    schedule
  };
};
