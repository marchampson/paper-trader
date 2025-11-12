'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Chart from '@/components/Chart';
import TradingPanel from '@/components/TradingPanel';
import AlertsList from '@/components/AlertsList';
import OrdersList from '@/components/OrdersList';
import ExchangeSelector from '@/components/ExchangeSelector';
import { useStore } from '@/stores/useStore';
import { tradingAPI, positionsAPI, marketAPI, authAPI } from '@/lib/api';
import wsClient from '@/lib/websocket';

export default function Home() {
  const {
    setAccount,
    setPositions,
    currentSymbol,
    setCurrentQuote,
    isAuthenticated,
    setToken,
    setUser,
    user,
    setCurrentExchange,
    setCurrentSymbol
  } = useStore();

  // Prevent hydration mismatch by only rendering auth-dependent UI after mount
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Hydrate saved exchange and symbol from localStorage after mount
    if (typeof window !== 'undefined') {
      const savedExchange = localStorage.getItem('currentExchange');
      const savedSymbol = localStorage.getItem('currentSymbol');

      if (savedExchange) {
        setCurrentExchange(savedExchange);
      }
      if (savedSymbol) {
        setCurrentSymbol(savedSymbol);
      }
    }
  }, [setCurrentExchange, setCurrentSymbol]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      // Only load data if authenticated
      if (!isAuthenticated) {
        console.log('Not authenticated - please login to start trading');
        return;
      }

      try {
        // Fetch user info
        try {
          const userInfo = await authAPI.getMe();
          setUser(userInfo);
          console.log('✅ User info loaded');
        } catch (error) {
          console.log('Token expired or invalid');
          // Clear invalid token
          setToken(null);
          return;
        }

        // Load account data
        try {
          const accountData = await tradingAPI.getAccount();
          setAccount(accountData);
        } catch (error) {
          console.log('Error loading account:', error);
        }

        // Load positions
        try {
          const positionsData = await positionsAPI.getPositions();
          setPositions(positionsData);
        } catch (error) {
          console.log('Error loading positions:', error);
          setPositions([]);
        }
      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();

    // Connect WebSocket once on mount
    wsClient.connect();

    return () => {
      wsClient.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]); // Re-run when authentication changes

  // Load and update quote when symbol changes
  useEffect(() => {
    const updateQuote = async () => {
      try {
        const quote = await marketAPI.getQuote(currentSymbol);
        if (quote) {
          setCurrentQuote(quote);
        }
      } catch (error) {
        console.error('Error updating quote:', error);
      }
    };

    // Load immediately when symbol changes
    updateQuote();

    // Then update periodically
    const interval = setInterval(updateQuote, 5000);

    return () => clearInterval(interval);
  }, [currentSymbol, setCurrentQuote]);

  // Show loading state until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="h-screen flex flex-col bg-[#0a0e27]">
        <Header />
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col">
            <div className="h-full">
              <Chart />
            </div>
          </div>
          <div className="w-80 bg-[#0a0e27] border-l border-[#1e293b]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0a0e27]">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Chart + Alerts/Orders */}
        <div className="flex-1 flex flex-col">
          {/* Chart */}
          <div className={isAuthenticated ? "flex-1" : "h-full"}>
            <Chart />
          </div>

          {/* Bottom: Alerts and Orders - Only show when authenticated */}
          {isAuthenticated && (
            <div className="h-64 border-t border-[#1e293b] flex">
              {/* Alerts */}
              <div className="flex-1 border-r border-[#1e293b] overflow-y-auto">
                <AlertsList />
              </div>

              {/* Orders */}
              <div className="flex-1 overflow-y-auto">
                <OrdersList />
              </div>
            </div>
          )}
        </div>

        {/* Right: Trading Panel or Login Prompt */}
        <div className="w-80">
          {isAuthenticated ? (
            <TradingPanel />
          ) : (
            <div className="h-full bg-[#0a0e27] border-l border-[#1e293b] overflow-y-auto">
              <div className="p-4">
                <div className="mb-6 p-4 bg-[#1e293b] rounded-lg border border-[#334155]">
                  <h3 className="text-lg font-semibold text-white mb-2">Welcome!</h3>
                  <p className="text-sm text-gray-400 mb-3">
                    Please login to start paper trading with $100,000 virtual balance.
                  </p>
                  <p className="text-xs text-gray-500">
                    You can browse charts and select different stocks below.
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">Select Market</h3>
                  <ExchangeSelector />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
