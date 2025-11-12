'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/stores/useStore';
import { EXCHANGES, getMarketStatus, getUserTime, formatTimeInUserTimezone } from '@/lib/exchanges';
import SettingsModal from './SettingsModal';
import HelpModal from './HelpModal';
import LoginModal from './LoginModal';
import RegistrationModal from './RegistrationModal';

export default function Header() {
  const { currentSymbol, currentQuote, currentExchange, userTimezone, user, logout } = useStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
  const [marketStatus, setMarketStatus] = useState<{
    isOpen: boolean;
    status: string;
    nextChange: Date | null;
  } | null>(null);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateMarketStatus = () => {
      const exchange = EXCHANGES[currentExchange];
      setMarketStatus(getMarketStatus(exchange));
      setCurrentTime(getUserTime(userTimezone));
    };

    updateMarketStatus();
    const interval = setInterval(updateMarketStatus, 1000);

    return () => clearInterval(interval);
  }, [currentExchange, userTimezone]);

  const exchange = EXCHANGES[currentExchange];

  return (
    <>
      <header className="h-14 bg-[#0f172a] border-b border-[#1e293b] flex items-center justify-between px-4">
        {/* Logo / Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-white">Paper Trader</h1>

        {/* Current Symbol & Price */}
        <div className="flex items-center gap-3 pl-4 border-l border-[#334155]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-400">{currentSymbol}</span>
            {currentQuote && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white font-semibold">
                  {exchange.currency === 'GBP' ? '£' : '$'}{currentQuote.price.toFixed(2)}
                </span>
                <span className={`${currentQuote.change >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                  {currentQuote.change >= 0 ? '+' : ''}{currentQuote.change.toFixed(2)}
                  ({currentQuote.change_percent.toFixed(2)}%)
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Market Status */}
      <div className="flex items-center gap-6">
        {/* User Info / Login */}
        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">
              {user.full_name || user.username}
            </span>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to logout?')) {
                  logout();
                  window.location.reload();
                }
              }}
              className="text-xs text-red-400 hover:text-red-300"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLoginOpen(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => setIsRegistrationOpen(true)}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
            >
              Sign Up
            </button>
          </div>
        )}

        {/* Help Icon */}
        <button
          onClick={() => setIsHelpOpen(true)}
          className="p-2 hover:bg-[#1e293b] rounded transition-colors"
          title="Help & Documentation"
        >
          <svg
            className="w-5 h-5 text-gray-400 hover:text-white transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>

        {/* Settings Icon */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 hover:bg-[#1e293b] rounded transition-colors"
          title="Settings"
        >
          <svg
            className="w-5 h-5 text-gray-400 hover:text-white transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>

        {/* Current Time (User's Timezone) */}
        <div className="text-sm">
          <div className="text-gray-400 text-xs">Your Time</div>
          <div className="text-white font-mono">{currentTime}</div>
        </div>

        {/* Market Status Indicator */}
        {marketStatus && (
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                marketStatus.isOpen
                  ? 'bg-[#10b981] animate-pulse'
                  : 'bg-[#ef4444]'
              }`}
            ></div>
            <div className="text-sm">
              <div className={`font-semibold ${
                marketStatus.isOpen ? 'text-[#10b981]' : 'text-[#ef4444]'
              }`}>
                {marketStatus.status}
              </div>
              {marketStatus.nextChange && (
                <div className="text-xs text-gray-400">
                  {marketStatus.isOpen ? 'Closes' : 'Opens'} at{' '}
                  {marketStatus.nextChange.toLocaleTimeString('en-US', {
                    timeZone: userTimezone,
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>

    {/* Settings Modal */}
    <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

    {/* Help Modal */}
    <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

    {/* Login Modal */}
    <LoginModal
      isOpen={isLoginOpen}
      onClose={() => setIsLoginOpen(false)}
      onSwitchToRegister={() => {
        setIsLoginOpen(false);
        setIsRegistrationOpen(true);
      }}
    />

    {/* Registration Modal */}
    <RegistrationModal
      isOpen={isRegistrationOpen}
      onClose={() => setIsRegistrationOpen(false)}
      onSwitchToLogin={() => {
        setIsRegistrationOpen(false);
        setIsLoginOpen(true);
      }}
    />
    </>
  );
}
