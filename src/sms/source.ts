import { AXIS_RULES } from "./banks/axis";
import { FEDERAL_RULES } from "./banks/federal";
import { GENERIC_BANK_RULES } from "./banks/generic";
import { HDFC_RULES } from "./banks/hdfc";
import { ICICI_RULES } from "./banks/icici";
import { IDFC_RULES } from "./banks/idfc";
import { INDUSIND_RULES } from "./banks/indusind";
import { KOTAK_RULES } from "./banks/kotak";
import { SBI_RULES } from "./banks/sbi";
import { UPI_AND_PAYMENT_RULES } from "./banks/upi";
import type { SourceRule } from "./types";

export const BANK_AND_PAYMENT_RULES: SourceRule[] = [
  ...SBI_RULES,
  ...HDFC_RULES,
  ...ICICI_RULES,
  ...AXIS_RULES,
  ...KOTAK_RULES,
  ...IDFC_RULES,
  ...INDUSIND_RULES,
  ...FEDERAL_RULES,
  ...UPI_AND_PAYMENT_RULES,
  ...GENERIC_BANK_RULES,
];

export const detectSource = (message: string): string | undefined =>
  BANK_AND_PAYMENT_RULES.find((rule) => rule.pattern.test(message))?.source;
