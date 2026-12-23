/**
 * Simplified Taiwan individual income tax (綜合所得稅) estimate for tax year 115 (2026),
 * filed in May 2027. Amounts follow the Ministry of Finance announcement for 115年度.
 *
 * Deliberately simplified: no 基本生活費差額, no 幼兒學前/長照 special deductions,
 * no separate-filing optimisation, no dividend/capital-gains schedules.
 */

export const TAX_YEAR_115 = {
  exemption: 101_000,
  exemptionSenior: 151_500, // 年滿 70 歲
  standardSingle: 136_000,
  standardMarried: 272_000,
  salaryDeductionCap: 227_000,
  rentDeductionCap: 180_000,
  // [upper bound of net income, rate, progressive difference]
  brackets: [
    [610_000, 0.05, 0],
    [1_380_000, 0.12, 42_700],
    [2_770_000, 0.2, 153_100],
    [5_190_000, 0.3, 430_100],
    [Infinity, 0.4, 949_100],
  ] as const,
};

export interface TaxInput {
  married: boolean;
  /** Annual salary of the filer, before voluntary pension contribution. */
  salary: number;
  /** Annual salary of the spouse (ignored when not married). */
  spouseSalary: number;
  /** Other income (interest, rent received, etc.), already net of its own allowances. */
  otherIncome: number;
  /** Voluntary labour pension contributions (勞退自提) for filer + spouse, excluded from salary. */
  pensionSelf: number;
  /** All dependants, whatever their age. */
  dependants: number;
  /** How many of the filer, spouse and dependants are 70 or over; they get the higher exemption. */
  seniors: number;
  /** Itemised deductions total; 0 means use the standard deduction. */
  itemised: number;
  /** Annual rent paid for a home the household lives in (and owns no home). */
  rentPaid: number;
}

export interface TaxResult {
  grossIncome: number;
  exemptions: number;
  generalDeduction: number;
  usedItemised: boolean;
  salaryDeduction: number;
  rentDeduction: number;
  rentExcluded: boolean;
  netIncome: number;
  rate: number;
  tax: number;
  effectiveRate: number;
}

export function bracketFor(net: number) {
  for (const [cap, rate, diff] of TAX_YEAR_115.brackets) {
    if (net <= cap) return { rate, diff };
  }
  // unreachable: last bracket is Infinity
  return { rate: 0.4, diff: 949_100 };
}

export function taxOnNet(net: number) {
  if (net <= 0) return { rate: 0.05, tax: 0 };
  const { rate, diff } = bracketFor(net);
  return { rate, tax: Math.max(0, Math.round(net * rate - diff)) };
}

const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function estimateTax(raw: TaxInput): TaxResult {
  const t = TAX_YEAR_115;
  const married = raw.married;
  const pension = clean(raw.pensionSelf);
  const salary = clean(raw.salary);
  const spouseSalary = married ? clean(raw.spouseSalary) : 0;
  // Voluntary pension contributions are excluded from salary income; apply to the filer first.
  const salaryAfterPension = Math.max(0, salary - pension);
  const spouseAfterPension = Math.max(0, spouseSalary - Math.max(0, pension - salary));
  const grossIncome = salaryAfterPension + spouseAfterPension + clean(raw.otherIncome);

  const people = (married ? 2 : 1) + Math.floor(clean(raw.dependants));
  const seniors = Math.min(Math.floor(clean(raw.seniors)), people);
  const exemptions = (people - seniors) * t.exemption + seniors * t.exemptionSenior;

  const standard = married ? t.standardMarried : t.standardSingle;
  const itemised = clean(raw.itemised);
  const usedItemised = itemised > standard;
  const generalDeduction = usedItemised ? itemised : standard;

  const salaryDeduction =
    Math.min(salaryAfterPension, t.salaryDeductionCap) + Math.min(spouseAfterPension, t.salaryDeductionCap);

  const base = grossIncome - exemptions - generalDeduction - salaryDeduction;
  let rentDeduction = Math.min(clean(raw.rentPaid), t.rentDeductionCap);
  let rentExcluded = false;
  // 排富: households whose applicable rate is 20% or more cannot claim the rent deduction.
  if (rentDeduction > 0 && bracketFor(Math.max(0, base - rentDeduction)).rate >= 0.2) {
    rentDeduction = 0;
    rentExcluded = true;
  }

  const netIncome = Math.max(0, base - rentDeduction);
  const { rate, tax } = taxOnNet(netIncome);
  return {
    grossIncome,
    exemptions,
    generalDeduction,
    usedItemised,
    salaryDeduction,
    rentDeduction,
    rentExcluded,
    netIncome,
    rate,
    tax,
    effectiveRate: grossIncome > 0 ? tax / grossIncome : 0,
  };
}
