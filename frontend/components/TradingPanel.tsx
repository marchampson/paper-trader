'use client';

import { useState } from 'react';
import { useStore } from '@/stores/useStore';
import { tradingAPI } from '@/lib/api';
import { EXCHANGES } from '@/lib/exchanges';
import ExchangeSelector from './ExchangeSelector';

export default function TradingPanel() {
  const { account, currentSymbol, positions, addOrder, currentExchange } = useStore();
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState('1');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const currentPosition = positions.find(p => p.symbol === currentSymbol);
  const exchange = EXCHANGES[currentExchange];
  const currencySymbol = exchange.currency === 'GBP' ? '£' : '$';

  const handlePlaceOrder = async () => {
    if (!quantity || parseFloat(quantity) <= 0) return;

    // Validate sell orders
    if (orderSide === 'SELL') {
      if (!currentPosition) {
        alert(`You don't own any ${currentSymbol} shares to sell`);
        return;
      }
      if (currentPosition.quantity < parseFloat(quantity)) {
        alert(`Insufficient shares. You have ${currentPosition.quantity} but trying to sell ${quantity}`);
        return;
      }
    }

    setIsPlacingOrder(true);
    try {
      const order = await tradingAPI.placeOrder({
        symbol: currentSymbol,
        side: orderSide,
        order_type: 'MARKET',
        quantity: parseFloat(quantity),
        strategy: 'Auto Fibonacci',
      });
      addOrder(order);
      setQuantity('1');
      alert(`Order placed successfully!`);
    } catch (error: any) {
      console.error('Error placing order:', error);
      alert(`Error placing order: ${error.response?.data?.detail || error.message}`);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="h-full bg-[#0a0e27] border-l border-[#1e293b] overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-[#1e293b]">
        {/* Paper Trading Badge */}
        <div className="flex items-center justify-center mb-4 px-3 py-2 bg-[#1e40af]/20 border border-[#1e40af] rounded">
          <span className="text-sm font-semibold text-[#60a5fa]">Paper Trading</span>
        </div>

        {/* Exchange and Symbol Selector */}
        <ExchangeSelector />
      </div>

      {/* Account Info */}
      <div className="p-4 border-b border-[#1e293b]">
        <h3 className="text-sm font-semibold text-gray-400 mb-3">Account</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Buying Power:</span>
            <span className="text-white">{currencySymbol}{account?.buying_power.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Portfolio:</span>
            <span className="text-white">{currencySymbol}{account?.portfolio_value.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Cash:</span>
            <span className="text-white">{currencySymbol}{account?.cash.toFixed(2) || '0.00'}</span>
          </div>
        </div>
      </div>

      {/* Position Info */}
      {currentPosition && (
        <div className="p-4 border-b border-[#1e293b]">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">{currentSymbol} Position</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Quantity:</span>
              <span className="text-white">{currentPosition.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Entry:</span>
              <span className="text-white">{currencySymbol}{currentPosition.entry_price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Current:</span>
              <span className="text-white">{currencySymbol}{currentPosition.current_price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">P&L:</span>
              <span className={currentPosition.pnl >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                {currencySymbol}{currentPosition.pnl.toFixed(2)} ({currentPosition.pnl_percentage.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Place Trade */}
      <div className="p-4">
        <div className="mb-4">
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setOrderSide('BUY')}
              className={`flex-1 py-2 rounded text-sm font-semibold ${
                orderSide === 'BUY'
                  ? 'bg-[#10b981] text-white'
                  : 'bg-[#1e293b] text-gray-400'
              }`}
            >
              BUY
            </button>
            <button
              onClick={() => setOrderSide('SELL')}
              className={`flex-1 py-2 rounded text-sm font-semibold ${
                orderSide === 'SELL'
                  ? 'bg-[#ef4444] text-white'
                  : 'bg-[#1e293b] text-gray-400'
              }`}
            >
              SELL
            </button>
          </div>

          <div className="mb-3">
            <label className="text-xs text-gray-400 block mb-1">Quantity</label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="0"
              step="0.01"
              className="w-full px-3 py-2 bg-[#1e293b] text-white rounded border border-[#334155] focus:outline-none focus:border-[#3b82f6]"
            />
            {orderSide === 'SELL' && currentPosition && (
              <div className="mt-1 text-xs text-gray-400">
                Available to sell: {currentPosition.quantity}
              </div>
            )}
            {orderSide === 'SELL' && !currentPosition && (
              <div className="mt-1 text-xs text-[#ef4444]">
                No {currentSymbol} shares to sell
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={isPlacingOrder}
          className="w-full py-3 bg-[#fbbf24] text-black font-semibold rounded hover:bg-[#f59e0b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPlacingOrder ? 'Placing...' : '-> Place Trade'}
        </button>
      </div>
    </div>
  );
}
