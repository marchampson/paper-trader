import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (data: { email: string; username: string; password: string; full_name?: string }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (username: string, password: string) => {
    const response = await api.post('/auth/login', new URLSearchParams({
      username,
      password,
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Market Data API
export const marketAPI = {
  getQuote: async (symbol: string) => {
    const response = await api.get(`/market/quote/${symbol}`);
    return response.data;
  },
  getHistoricalData: async (symbol: string, interval: string = '1d', period: string = '1y') => {
    const response = await api.get(`/market/historical/${symbol}`, {
      params: { interval, period },
    });
    return response.data;
  },
  getIntradayData: async (symbol: string, days: number = 5) => {
    const response = await api.get(`/market/intraday/${symbol}`, {
      params: { days },
    });
    return response.data;
  },
  searchSymbols: async (query: string) => {
    const response = await api.get('/market/search', {
      params: { query },
    });
    return response.data;
  },
  getMarketStatus: async () => {
    const response = await api.get('/market/status');
    return response.data;
  },
  getTechnicalIndicators: async (symbol: string, period: string = '3mo') => {
    const response = await api.get(`/market/indicators/${symbol}`, {
      params: { period },
    });
    return response.data;
  },
};

// Trading API
export const tradingAPI = {
  getAccount: async () => {
    const response = await api.get('/trading/account');
    return response.data;
  },
  placeOrder: async (data: {
    symbol: string;
    side: 'BUY' | 'SELL';
    order_type: 'MARKET' | 'LIMIT' | 'STOP_LOSS';
    quantity: number;
    price?: number;
    strategy?: string;
  }) => {
    const response = await api.post('/trading/orders', data);
    return response.data;
  },
  getOrders: async (limit: number = 50) => {
    const response = await api.get('/trading/orders', {
      params: { limit },
    });
    return response.data;
  },
  cancelOrder: async (orderId: number) => {
    const response = await api.delete(`/trading/orders/${orderId}`);
    return response.data;
  },
};

// Positions API
export const positionsAPI = {
  getPositions: async () => {
    const response = await api.get('/positions/');
    return response.data;
  },
  getPosition: async (symbol: string) => {
    const response = await api.get(`/positions/${symbol}`);
    return response.data;
  },
};

// Alerts API
export const alertsAPI = {
  createAlert: async (data: {
    symbol: string;
    alert_type: 'BUY_ZONE_ENTERED' | 'SELL_ZONE_ENTERED' | 'PRICE_TARGET' | 'STOP_LOSS';
    price: number;
    message?: string;
    strategy?: string;
  }) => {
    const response = await api.post('/alerts/', data);
    return response.data;
  },
  getAlerts: async (limit: number = 50, unreadOnly: boolean = false) => {
    const response = await api.get('/alerts/', {
      params: { limit, unread_only: unreadOnly },
    });
    return response.data;
  },
  markAlertRead: async (alertId: number) => {
    const response = await api.patch(`/alerts/${alertId}/read`);
    return response.data;
  },
  deleteAlert: async (alertId: number) => {
    const response = await api.delete(`/alerts/${alertId}`);
    return response.data;
  },
};

export default api;
