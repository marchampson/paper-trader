'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/stores/useStore';
import { tradingAPI, marketAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function OrdersList() {
  const { orders, setOrders, setCurrentSymbol } = useStore();
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await tradingAPI.getOrders(10);
        setOrders(data);
      } catch (error) {
        // Silently fail if not authenticated (demo mode)
        console.log('Orders not available (demo mode)');
      }
    };

    loadOrders();
    const interval = setInterval(loadOrders, 10000); // Refresh every 10s

    return () => clearInterval(interval);
  }, [setOrders]);

  // Fetch current prices for all order symbols
  useEffect(() => {
    if (orders.length === 0) return;

    const fetchPrices = async () => {
      const uniqueSymbols = [...new Set(orders.map(o => o.symbol))];
      const pricePromises = uniqueSymbols.map(async (symbol) => {
        try {
          const quote = await marketAPI.getQuote(symbol);
          return { symbol, price: quote.price };
        } catch (error) {
          return { symbol, price: null };
        }
      });

      const prices = await Promise.all(pricePromises);
      const priceMap: Record<string, number> = {};
      prices.forEach(({ symbol, price }) => {
        if (price) priceMap[symbol] = price;
      });
      setCurrentPrices(priceMap);
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000); // Update prices every 30s

    return () => clearInterval(interval);
  }, [orders]);

  const getSideColor = (side: string) => {
    return side === 'BUY' ? 'text-[#10b981]' : 'text-[#ef4444]';
  };

  const getSideBg = (side: string) => {
    return side === 'BUY' ? 'bg-[#10b98122]' : 'bg-[#ef444422]';
  };

  const getPriceChange = (order: any) => {
    const entryPrice = order.filled_price || order.price;
    const currentPrice = currentPrices[order.symbol];

    if (!entryPrice || !currentPrice) return null;

    const change = currentPrice - entryPrice;
    const changePercent = (change / entryPrice) * 100;

    return {
      change,
      changePercent,
      isPositive: change >= 0,
      currentPrice
    };
  };

  const handleOrderClick = (symbol: string) => {
    setCurrentSymbol(symbol);
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-200">COIN Recent Orders</h3>
      </div>

      <div className="space-y-1">
        {orders.slice(0, 6).map((order) => {
          const priceChange = getPriceChange(order);
          const entryPrice = order.filled_price || order.price;

          return (
            <div
              key={order.id}
              onClick={() => handleOrderClick(order.symbol)}
              className="bg-[#0f172a] p-2 rounded hover:bg-[#1e293b] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${getSideBg(order.side)} ${getSideColor(order.side)}`}>
                    {order.side}
                  </span>
                  <span className="text-sm font-semibold text-white">{order.symbol}</span>
                  <span className="text-xs text-gray-400">{order.order_type}</span>
                </div>
                <div className="text-xs text-white">Qty: {order.quantity}</div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-gray-400">
                    Entry: ${entryPrice?.toFixed(2) || 'N/A'}
                  </span>
                  {priceChange && (
                    <>
                      <span className={priceChange.isPositive ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                        Now: ${priceChange.currentPrice.toFixed(2)}
                      </span>
                      <span className={priceChange.isPositive ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                        {priceChange.isPositive ? '+' : ''}{priceChange.changePercent.toFixed(2)}%
                      </span>
                    </>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {format(new Date(order.created_at), 'MMM dd, hh:mm a')}
                </span>
              </div>

              {order.strategy && (
                <div className="mt-1 text-xs text-gray-500">{order.strategy}</div>
              )}
            </div>
          );
        })}

        {orders.length === 0 && (
          <div className="text-center text-gray-400 text-sm py-8">
            No orders yet
          </div>
        )}
      </div>
    </div>
  );
}
