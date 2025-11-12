export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  is_active: boolean;
}

export interface Account {
  id: number;
  account_type: 'paper' | 'live';
  balance: number;
  buying_power: number;
  portfolio_value: number;
  cash: number;
}

export interface Position {
  id: number;
  symbol: string;
  quantity: number;
  entry_price: number;
  current_price: number;
  pnl: number;
  pnl_percentage: number;
  opened_at: string;
}

export interface Order {
  id: number;
  symbol: string;
  side: 'BUY' | 'SELL';
  order_type: 'MARKET' | 'LIMIT' | 'STOP_LOSS';
  quantity: number;
  price?: number;
  filled_price?: number;
  status: 'pending' | 'filled' | 'cancelled' | 'rejected';
  strategy?: string;
  created_at: string;
  filled_at?: string;
}

export interface Alert {
  id: number;
  symbol: string;
  alert_type: 'BUY_ZONE_ENTERED' | 'SELL_ZONE_ENTERED' | 'PRICE_TARGET' | 'STOP_LOSS';
  price: number;
  message?: string;
  strategy?: string;
  is_triggered: boolean;
  is_read: boolean;
  triggered_at?: string;
  created_at: string;
}

export interface Quote {
  symbol: string;
  price: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  timestamp: string;
  change: number;
  change_percent: number;
}

export interface OHLCVBar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
