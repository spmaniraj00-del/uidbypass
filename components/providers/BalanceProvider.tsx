'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface BalanceContextType {
  balance: number | null;
  refreshBalance: () => Promise<void>;
}

const BalanceContext = createContext<BalanceContextType>({
  balance: null,
  refreshBalance: async () => {},
});

export const useBalance = () => useContext(BalanceContext);

export const BalanceProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session } = useSession();
  const [balance, setBalance] = useState<number | null>(null);

  const fetchBalance = async () => {
    if (!session?.user?.name) return;
    try {
      const res = await fetch('/api/user/balance');
      const data = await res.json();
      if (data.success) {
        setBalance(data.balance);
      }
    } catch (err) {
      console.error('Failed to fetch balance', err);
    }
  };

  useEffect(() => {
    if (session?.user?.name) {
      fetchBalance();
    }
  }, [session]);

  return (
    <BalanceContext.Provider value={{ balance, refreshBalance: fetchBalance }}>
      {children}
    </BalanceContext.Provider>
  );
};
