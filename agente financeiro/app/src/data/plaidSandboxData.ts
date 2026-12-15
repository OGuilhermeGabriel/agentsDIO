export const EXCHANGE_RATE = 5.8;
export const RATE_LABEL = '1 USD = R$ 5,80';
export type Account = { name: string; type: 'depository' | 'credit' | 'investment' | 'loan'; subtype: string; last4: string; current: number; available: number | null; limit: number | null };
export const accounts: Account[] = [
  { name: 'Plaid Checking', type: 'depository', subtype: 'checking', last4: '0000', current: 110, available: 100, limit: null },
  { name: 'Plaid Saving', type: 'depository', subtype: 'savings', last4: '1111', current: 210, available: 200, limit: null },
  { name: 'Plaid CD', type: 'depository', subtype: 'cd', last4: '2222', current: 1000, available: null, limit: null },
  { name: 'Plaid Credit Card', type: 'credit', subtype: 'credit card', last4: '3333', current: 410, available: null, limit: 2000 },
  { name: 'Plaid Money Market', type: 'depository', subtype: 'money market', last4: '4444', current: 43200, available: 43200, limit: null },
  { name: 'Plaid IRA', type: 'investment', subtype: 'ira', last4: '5555', current: 320.76, available: null, limit: null },
  { name: 'Plaid 401k', type: 'investment', subtype: '401k', last4: '6666', current: 23631.98, available: null, limit: null },
  { name: 'Plaid Student Loan', type: 'loan', subtype: 'student', last4: '7777', current: 65262, available: null, limit: null },
  { name: 'Plaid Mortgage', type: 'loan', subtype: 'mortgage', last4: '8888', current: 56302.06, available: null, limit: null },
  { name: 'Plaid HSA', type: 'depository', subtype: 'hsa', last4: '9001', current: 6009, available: 6009, limit: null },
  { name: 'Plaid Cash Management', type: 'depository', subtype: 'cash management', last4: '9002', current: 12060, available: 12060, limit: null },
  { name: 'Plaid Auto Loan', type: 'loan', subtype: 'auto', last4: '9003', current: 23211.33, available: null, limit: null },
  { name: 'Plaid Home Equity Line of Credit', type: 'loan', subtype: 'home equity', last4: '9004', current: 13500.50, available: 47647.50, limit: 61148 },
  { name: 'Plaid Business Credit Card', type: 'credit', subtype: 'credit card', last4: '9999', current: 5020, available: 4980, limit: 10000 },
];
export type Transaction = { id: string; name: string; amount: number; category: string; date: string };
export const recurring: { name: string; amount: number; category: string }[] = [
  { name: 'ACH Electronic CreditGUSTO PAY 123456', amount: 5850, category: 'TRANSFER_OUT' },
  { name: 'AUTOMATIC PAYMENT - THANK', amount: 2078.50, category: 'LOAN_PAYMENTS' },
  { name: 'CD DEPOSIT .INITIAL.', amount: 1000, category: 'TRANSFER_OUT' },
  { name: 'United Airlines', amount: 500, category: 'TRAVEL' },
  { name: 'Tectra Inc', amount: 500, category: 'RENT_AND_UTILITIES' },
  { name: 'KFC', amount: 500, category: 'FOOD_AND_DRINK' },
  { name: 'Madison Bicycle Shop', amount: 500, category: 'TRANSPORTATION' },
  { name: 'SparkFun', amount: 89.40, category: 'GENERAL_MERCHANDISE' },
  { name: 'Touchstone Climbing', amount: 78.50, category: 'PERSONAL_CARE' },
  { name: 'CREDIT CARD 3333 PAYMENT *//', amount: 25, category: 'LOAN_PAYMENTS' },
  { name: "McDonald's", amount: 12, category: 'FOOD_AND_DRINK' },
  { name: 'Uber 072515 SF**POOL**', amount: 6.33, category: 'TRANSPORTATION' },
  { name: 'Uber 063015 SF**POOL**', amount: 5.40, category: 'TRANSPORTATION' },
  { name: 'Starbucks', amount: 4.33, category: 'FOOD_AND_DRINK' },
];
// Synthetic dates, not fetched from Plaid. September and December split one cycle.
const september = new Set([1, 3, 4, 5, 6, 11]);
export const transactions: Transaction[] = ['09', '10', '11', '12'].flatMap(month => {
  const expenses = recurring.filter((_, i) => month === '09' ? september.has(i) : month === '12' ? !september.has(i) : true);
  const rows = expenses.map((tx, i) => ({ ...tx, id: `${month}-out-${i}`, date: `2026-${month}-${String(i + 1).padStart(2, '0')}` }));
  if (month !== '09') rows.push(
    { id: `${month}-in-0`, name: 'United Airlines', amount: -500, category: 'TRAVEL', date: `2026-${month}-14` },
    { id: `${month}-in-1`, name: 'INTRST PYMNT', amount: -4.22, category: 'TRANSFER_IN', date: `2026-${month}-15` },
  );
  return rows;
});
export const categoryNames: Record<string, string> = { TRANSFER_OUT: 'Transferências', LOAN_PAYMENTS: 'Pagamentos de dívidas', FOOD_AND_DRINK: 'Alimentação', TRANSPORTATION: 'Transporte', TRAVEL: 'Viagens', RENT_AND_UTILITIES: 'Moradia e serviços', GENERAL_MERCHANDISE: 'Compras', PERSONAL_CARE: 'Cuidados pessoais', TRANSFER_IN: 'Entradas' };
