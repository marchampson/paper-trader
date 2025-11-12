'use client';

import { useState } from 'react';
import { useStore } from '@/stores/useStore';
import { EXCHANGES } from '@/lib/exchanges';

export default function ExchangeSelector() {
  const { currentExchange, setCurrentExchange, setCurrentSymbol, currentSymbol } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showPopularSymbols, setShowPopularSymbols] = useState(false);

  const exchange = EXCHANGES[currentExchange];
  const filteredSymbols = exchange.popularSymbols.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Find the current symbol's name
  const currentSymbolData = exchange.popularSymbols.find(s => s.symbol === currentSymbol);

  const handleExchangeChange = (exchangeId: string) => {
    setCurrentExchange(exchangeId);
    // Set the first popular symbol as default
    const newExchange = EXCHANGES[exchangeId];
    if (newExchange.popularSymbols.length > 0) {
      setCurrentSymbol(newExchange.popularSymbols[0].symbol);
    }
    setShowPopularSymbols(false);
  };

  const handleSymbolSelect = (symbol: string) => {
    setCurrentSymbol(symbol);
    setShowPopularSymbols(false);
    setSearchTerm('');
  };

  return (
    <div className="relative">
      {/* Exchange Selector */}
      <div className="flex items-center gap-2 mb-3">
        <label className="text-xs text-gray-400 font-semibold whitespace-nowrap">Exchange:</label>
        <select
          value={currentExchange}
          onChange={(e) => handleExchangeChange(e.target.value)}
          className="flex-1 bg-[#1e293b] text-white text-xs px-2 py-1.5 rounded border border-[#334155] focus:outline-none focus:border-[#3b82f6] mr-2"
        >
          {Object.values(EXCHANGES).map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.name} ({ex.currency})
            </option>
          ))}
        </select>
      </div>

      {/* Popular Symbols Button / Selected Symbol Display */}
      <button
        onClick={() => setShowPopularSymbols(!showPopularSymbols)}
        className="w-full bg-[#1e293b] text-white text-xs px-2 py-2 rounded border border-[#334155] hover:bg-[#334155] transition-colors flex items-center justify-between"
      >
        {currentSymbolData ? (
          <div className="flex flex-col items-start overflow-hidden flex-1">
            <span className="font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis w-full text-left">
              {currentSymbol}
            </span>
            <span className="text-xs text-gray-400 whitespace-nowrap overflow-hidden text-ellipsis w-full text-left">
              {currentSymbolData.name}
            </span>
          </div>
        ) : (
          <span className="whitespace-nowrap overflow-hidden text-ellipsis">Popular {exchange.id} Symbols</span>
        )}
        <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
          {showPopularSymbols ? '▲' : '▼'}
        </span>
      </button>

      {/* Popular Symbols List */}
      {showPopularSymbols && (
        <div className="mt-2 bg-[#0f172a] border border-[#334155] rounded max-h-96 overflow-hidden flex flex-col">
          {/* Search */}
          <div className="p-2 border-b border-[#334155]">
            <input
              type="text"
              placeholder="Search symbols..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#1e293b] text-white text-sm px-3 py-2 rounded border border-[#334155] focus:outline-none focus:border-[#3b82f6]"
            />
          </div>

          {/* Symbol List */}
          <div className="overflow-y-auto max-h-80">
            {filteredSymbols.length > 0 ? (
              <div className="divide-y divide-[#334155]">
                {filteredSymbols.map((symbolData) => (
                  <button
                    key={symbolData.symbol}
                    onClick={() => handleSymbolSelect(symbolData.symbol)}
                    className="w-full text-left px-3 py-2 hover:bg-[#1e293b] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {symbolData.symbol}
                        </div>
                        <div className="text-xs text-gray-400">
                          {symbolData.name}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {exchange.currency}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-400 text-sm">
                No symbols found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
