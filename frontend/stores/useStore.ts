import { create } from 'zustand';
import { User, Account, Position, Order, Alert, Quote } from '@/types';

interface AppState {
  // User & Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;

  // Account & Trading
  account: Account | null;
  setAccount: (account: Account) => void;

  // Positions
  positions: Position[];
  setPositions: (positions: Position[]) => void;

  // Orders
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Order) => void;

  // Alerts
  alerts: Alert[];
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;

  // Market Data
  currentExchange: string;
  setCurrentExchange: (exchange: string) => void;
  currentSymbol: string;
  setCurrentSymbol: (symbol: string) => void;
  currentQuote: Quote | null;
  setCurrentQuote: (quote: Quote) => void;

  // UI State
  isTradePanelOpen: boolean;
  setTradePanelOpen: (open: boolean) => void;

  // Settings
  userTimezone: string;
  setUserTimezone: (timezone: string) => void;
}

export const useStore = create<AppState>((set) => ({
  // User & Auth
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('token') : false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token) => {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    }
    set({ token, isAuthenticated: !!token });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      account: null,
      positions: [],
      orders: [],
      alerts: [],
    });
  },

  // Account & Trading
  account: null,
  setAccount: (account) => set({ account }),

  // Positions
  positions: [],
  setPositions: (positions) => set({ positions }),

  // Orders
  orders: [],
  setOrders: (orders) => set({ orders }),
  addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),

  // Alerts
  alerts: [],
  setAlerts: (alerts) => set({ alerts }),
  addAlert: (alert) => set((state) => ({ alerts: [alert, ...state.alerts] })),

  // Market Data - Start with defaults, hydrate after mount
  currentExchange: 'NYSE',
  setCurrentExchange: (exchange) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('currentExchange', exchange);
    }
    set({ currentExchange: exchange });
  },
  currentSymbol: 'AAPL',
  setCurrentSymbol: (symbol) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('currentSymbol', symbol);
    }
    set({ currentSymbol: symbol });
  },
  currentQuote: null,
  setCurrentQuote: (quote) => set({ currentQuote: quote }),

  // UI State
  isTradePanelOpen: false,
  setTradePanelOpen: (open) => set({ isTradePanelOpen: open }),

  // Settings
  userTimezone: typeof window !== 'undefined' ? localStorage.getItem('userTimezone') || 'Europe/London' : 'Europe/London',
  setUserTimezone: (timezone) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('userTimezone', timezone);
    }
    set({ userTimezone: timezone });
  },
}));
