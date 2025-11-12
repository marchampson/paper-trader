export interface Exchange {
  id: string;
  name: string;
  suffix: string;
  timezone: string;
  openTime: string; // HH:MM in exchange timezone
  closeTime: string; // HH:MM in exchange timezone
  currency: string;
  country: string;
  popularSymbols: {
    symbol: string;
    name: string;
  }[];
}

export const EXCHANGES: Record<string, Exchange> = {
  NYSE: {
    id: 'NYSE',
    name: 'New York Stock Exchange',
    suffix: '',
    timezone: 'America/New_York',
    openTime: '09:30',
    closeTime: '16:00',
    currency: 'USD',
    country: 'USA',
    popularSymbols: [
      { symbol: 'AAPL', name: 'Apple Inc.' },
      { symbol: 'MSFT', name: 'Microsoft Corporation' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.' },
      { symbol: 'TSLA', name: 'Tesla Inc.' },
      { symbol: 'META', name: 'Meta Platforms Inc.' },
      { symbol: 'NVDA', name: 'NVIDIA Corporation' },
      { symbol: 'JPM', name: 'JPMorgan Chase & Co.' },
      { symbol: 'V', name: 'Visa Inc.' },
      { symbol: 'WMT', name: 'Walmart Inc.' },
      { symbol: 'JNJ', name: 'Johnson & Johnson' },
      { symbol: 'PG', name: 'Procter & Gamble Co.' },
      { symbol: 'DIS', name: 'The Walt Disney Company' },
      { symbol: 'MA', name: 'Mastercard Inc.' },
      { symbol: 'NFLX', name: 'Netflix Inc.' },
    ],
  },
  LSE: {
    id: 'LSE',
    name: 'London Stock Exchange',
    suffix: '.L',
    timezone: 'Europe/London',
    openTime: '08:00',
    closeTime: '16:30',
    currency: 'GBP',
    country: 'UK',
    popularSymbols: [
      { symbol: 'BP.L', name: 'BP plc' },
      { symbol: 'HSBA.L', name: 'HSBC Holdings plc' },
      { symbol: 'BARC.L', name: 'Barclays PLC' },
      { symbol: 'LLOY.L', name: 'Lloyds Banking Group' },
      { symbol: 'VOD.L', name: 'Vodafone Group plc' },
      { symbol: 'GSK.L', name: 'GlaxoSmithKline plc' },
      { symbol: 'AZN.L', name: 'AstraZeneca PLC' },
      { symbol: 'RIO.L', name: 'Rio Tinto Group' },
      { symbol: 'SHEL.L', name: 'Shell plc' },
      { symbol: 'ULVR.L', name: 'Unilever PLC' },
      { symbol: 'DGE.L', name: 'Diageo plc' },
      { symbol: 'NG.L', name: 'National Grid plc' },
      { symbol: 'BT.A.L', name: 'BT Group plc' },
      { symbol: 'TSCO.L', name: 'Tesco PLC' },
      { symbol: 'PRU.L', name: 'Prudential plc' },
    ],
  },
  CRYPTO: {
    id: 'CRYPTO',
    name: 'Cryptocurrency',
    suffix: '-USD',
    timezone: 'UTC',
    openTime: '00:00',
    closeTime: '23:59',
    currency: 'USD',
    country: 'Global',
    popularSymbols: [
      { symbol: 'BTC-USD', name: 'Bitcoin' },
      { symbol: 'ETH-USD', name: 'Ethereum' },
      { symbol: 'BNB-USD', name: 'Binance Coin' },
      { symbol: 'XRP-USD', name: 'Ripple' },
      { symbol: 'ADA-USD', name: 'Cardano' },
      { symbol: 'DOGE-USD', name: 'Dogecoin' },
      { symbol: 'SOL-USD', name: 'Solana' },
      { symbol: 'MATIC-USD', name: 'Polygon' },
    ],
  },
};

export const DEFAULT_EXCHANGE = 'NYSE';

/**
 * Check if a market is currently open
 */
export function isMarketOpen(exchange: Exchange): boolean {
  // Crypto markets are always open
  if (exchange.id === 'CRYPTO') {
    return true;
  }

  const now = new Date();
  const exchangeTime = new Date(
    now.toLocaleString('en-US', { timeZone: exchange.timezone })
  );

  // Check if it's a weekend
  const dayOfWeek = exchangeTime.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return false;
  }

  // Parse open and close times
  const [openHour, openMinute] = exchange.openTime.split(':').map(Number);
  const [closeHour, closeMinute] = exchange.closeTime.split(':').map(Number);

  const currentHour = exchangeTime.getHours();
  const currentMinute = exchangeTime.getMinutes();

  const currentMinutes = currentHour * 60 + currentMinute;
  const openMinutes = openHour * 60 + openMinute;
  const closeMinutes = closeHour * 60 + closeMinute;

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

/**
 * Get time until market opens/closes
 */
export function getMarketStatus(exchange: Exchange): {
  isOpen: boolean;
  status: string;
  nextChange: Date | null;
} {
  if (exchange.id === 'CRYPTO') {
    return {
      isOpen: true,
      status: 'Open 24/7',
      nextChange: null,
    };
  }

  const now = new Date();
  const exchangeTime = new Date(
    now.toLocaleString('en-US', { timeZone: exchange.timezone })
  );

  const dayOfWeek = exchangeTime.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  if (isWeekend) {
    // Calculate next Monday
    const daysUntilMonday = dayOfWeek === 0 ? 1 : 2;
    const nextMonday = new Date(exchangeTime);
    nextMonday.setDate(exchangeTime.getDate() + daysUntilMonday);
    nextMonday.setHours(
      parseInt(exchange.openTime.split(':')[0]),
      parseInt(exchange.openTime.split(':')[1]),
      0,
      0
    );

    return {
      isOpen: false,
      status: 'Closed (Weekend)',
      nextChange: nextMonday,
    };
  }

  const [openHour, openMinute] = exchange.openTime.split(':').map(Number);
  const [closeHour, closeMinute] = exchange.closeTime.split(':').map(Number);

  const currentHour = exchangeTime.getHours();
  const currentMinute = exchangeTime.getMinutes();
  const currentMinutes = currentHour * 60 + currentMinute;
  const openMinutes = openHour * 60 + openMinute;
  const closeMinutes = closeHour * 60 + closeMinute;

  // Helper to create a Date representing a specific time in the exchange's timezone
  const createExchangeDate = (year: number, month: number, day: number, hour: number, minute: number): Date => {
    // Determine timezone offset in hours for major exchanges
    // Note: This is simplified and doesn't account for DST changes
    let utcOffsetHours = 0;
    if (exchange.timezone === 'America/New_York') {
      // EST is UTC-5, EDT is UTC-4 (roughly Mar-Nov)
      utcOffsetHours = (month >= 2 && month <= 10) ? -4 : -5;
    } else if (exchange.timezone === 'Europe/London') {
      // GMT is UTC+0, BST is UTC+1 (roughly Mar-Oct)
      utcOffsetHours = (month >= 2 && month <= 9) ? 1 : 0;
    } else if (exchange.timezone === 'UTC') {
      utcOffsetHours = 0;
    }

    // Create UTC time: local exchange time minus its UTC offset
    const utcHour = hour - utcOffsetHours;
    return new Date(Date.UTC(year, month, day, utcHour, minute, 0));
  };

  if (currentMinutes < openMinutes) {
    const nextOpen = createExchangeDate(
      exchangeTime.getFullYear(),
      exchangeTime.getMonth(),
      exchangeTime.getDate(),
      openHour,
      openMinute
    );

    return {
      isOpen: false,
      status: 'Pre-Market',
      nextChange: nextOpen,
    };
  } else if (currentMinutes >= closeMinutes) {
    const nextOpen = createExchangeDate(
      exchangeTime.getFullYear(),
      exchangeTime.getMonth(),
      exchangeTime.getDate() + 1,
      openHour,
      openMinute
    );

    return {
      isOpen: false,
      status: 'Closed',
      nextChange: nextOpen,
    };
  } else {
    const nextClose = createExchangeDate(
      exchangeTime.getFullYear(),
      exchangeTime.getMonth(),
      exchangeTime.getDate(),
      closeHour,
      closeMinute
    );

    return {
      isOpen: true,
      status: 'Open',
      nextChange: nextClose,
    };
  }
}

/**
 * Format a symbol with the exchange suffix if needed
 */
export function formatSymbolForExchange(
  baseSymbol: string,
  exchange: Exchange
): string {
  // Remove any existing suffix
  const cleanSymbol = baseSymbol
    .replace(/\.(L|TO|HK|T|AX|PA)$/, '')
    .replace(/-USD$/, '');

  // Add the exchange suffix if it exists
  return exchange.suffix ? `${cleanSymbol}${exchange.suffix}` : cleanSymbol;
}

/**
 * Get the exchange time formatted
 */
export function getExchangeTime(exchange: Exchange): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    timeZone: exchange.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Get the current time in user's timezone
 */
export function getUserTime(userTimezone: string): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    timeZone: userTimezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format a date/time in the user's timezone
 */
export function formatTimeInUserTimezone(
  date: Date,
  userTimezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  return date.toLocaleTimeString('en-US', {
    timeZone: userTimezone,
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  });
}
