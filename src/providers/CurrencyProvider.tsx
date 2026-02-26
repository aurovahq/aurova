import React from "react";
import { useAdminData } from "./AdminDataProvider";

export type CurrencyCode = string;

type CurrencyContextValue = {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatMoney: (amountUsd: number) => string;
  availableCurrencies: string[];
};

const CurrencyContext = React.createContext<CurrencyContextValue | null>(null);

const STORAGE_KEY = "aurova.currency";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useAdminData();
  const [currency, setCurrencyState] = React.useState<CurrencyCode>(() => {
    const stored = globalThis?.localStorage?.getItem(STORAGE_KEY);
    return stored || settings.defaultCurrency || "USD";
  });

  const setCurrency = React.useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    globalThis?.localStorage?.setItem(STORAGE_KEY, next);
  }, []);

  const formatMoney = React.useCallback(
    (amountUsd: number) => {
      const rate = settings.exchangeRates[currency] || 1;
      const value = amountUsd * rate;
      
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        maximumFractionDigits: currency === "JPY" ? 0 : 2,
      }).format(value);
    },
    [currency, settings.exchangeRates],
  );

  const availableCurrencies = React.useMemo(() => {
    return Object.keys(settings.exchangeRates);
  }, [settings.exchangeRates]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatMoney, availableCurrencies }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = React.useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return ctx;
}
