/**
 * @deprecated Use useCurrency() hook from @/providers/CurrencyProvider instead.
 * This file contains fallback rates only. Admin-defined rates in AdminDataProvider take precedence.
 */

export type CurrencyCode = string;

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
  CAD: 1.35,
  AUD: 1.52,
  JPY: 150,
  ZAR: 19,
  NGN: 1500,
  KES: 130,
  GHS: 12.5,
};

export function convertFromUsd(amountUsd: number, currency: string, customRates?: Record<string, number>) {
  const rate = customRates?.[currency] ?? FALLBACK_RATES[currency] ?? 1;
  return amountUsd * rate;
}

export function formatMoneyFromUsd(amountUsd: number, currency: string, customRates?: Record<string, number>, locale = "en-US") {
  const value = convertFromUsd(amountUsd, currency, customRates);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(value);
}
