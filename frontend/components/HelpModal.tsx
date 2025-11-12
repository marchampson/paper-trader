'use client';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-[#0f172a] border border-[#334155] rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#334155] flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Paper Trader - Help & Documentation</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 text-gray-300">
          {/* Introduction */}
          <section className="mb-8">
            <h3 className="text-2xl font-bold text-white mb-3">Welcome to Paper Trader</h3>
            <p className="text-gray-400 mb-4">
              Paper Trader is a comprehensive stock trading platform that allows you to practice trading with real market data
              using virtual money. Perfect for learning how markets work without any financial risk.
            </p>
          </section>

          {/* Paper vs Live Trading */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Paper vs Live Trading</h3>

            <div className="bg-[#1e293b] border border-[#334155] rounded p-4 mb-4">
              <h4 className="font-semibold text-[#1e40af] mb-2">PAPER Trading (Currently Active)</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Practice trading with $100,000 virtual cash</li>
                <li>Uses real market prices from Yahoo Finance</li>
                <li>All trades are simulated - no real money involved</li>
                <li>Track your performance and learn strategies risk-free</li>
                <li>Your account balance, positions, and P&L update in real-time</li>
              </ul>
            </div>

            <div className="bg-[#1e293b] border border-[#334155] rounded p-4 opacity-50">
              <h4 className="font-semibold text-gray-400 mb-2">LIVE Trading (Not Yet Available)</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Currently not implemented</li>
                <li>Would require broker integration (Alpaca, Interactive Brokers, etc.)</li>
                <li>The toggle is present but not functional</li>
              </ul>
            </div>
          </section>

          {/* How to Trade */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">How to Place Trades</h3>
            <ol className="list-decimal list-inside space-y-3 text-sm">
              <li className="ml-2">
                <strong className="text-white">Select an Exchange:</strong>
                <p className="ml-6 mt-1">Use the exchange dropdown in the right panel to choose NYSE, LSE, or CRYPTO</p>
              </li>
              <li className="ml-2">
                <strong className="text-white">Choose a Symbol:</strong>
                <p className="ml-6 mt-1">Click "Popular [Exchange] Symbols" to browse available stocks or crypto</p>
                <p className="ml-6 mt-1">Use the search bar to filter by symbol or company name</p>
              </li>
              <li className="ml-2">
                <strong className="text-white">Select BUY or SELL:</strong>
                <p className="ml-6 mt-1">Click the green BUY button to purchase shares</p>
                <p className="ml-6 mt-1">Click the red SELL button to sell shares you own</p>
              </li>
              <li className="ml-2">
                <strong className="text-white">Enter Quantity:</strong>
                <p className="ml-6 mt-1">Type the number of shares you want to trade</p>
                <p className="ml-6 mt-1">Make sure you have enough buying power for purchases</p>
              </li>
              <li className="ml-2">
                <strong className="text-white">Place Trade:</strong>
                <p className="ml-6 mt-1">Click the yellow "→ Place Trade" button</p>
                <p className="ml-6 mt-1">Order executes immediately at current market price</p>
              </li>
            </ol>
          </section>

          {/* Understanding the Interface */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Understanding the Interface</h3>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-white mb-2">Header (Top Bar)</h4>
                <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                  <li><strong>Current Symbol & Price:</strong> Shows selected stock and real-time price</li>
                  <li><strong>Your Time:</strong> Displays current time in your selected timezone</li>
                  <li><strong>Market Status:</strong> Green dot = Open, Red dot = Closed</li>
                  <li><strong>Settings Icon (⚙️):</strong> Configure your timezone preferences</li>
                  <li><strong>Help Icon (?):</strong> Opens this help documentation</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">Chart Area (Center)</h4>
                <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                  <li><strong>Candlestick Chart:</strong> Real-time price movements</li>
                  <li><strong>Green candles:</strong> Price went up during that period</li>
                  <li><strong>Red candles:</strong> Price went down during that period</li>
                  <li><strong>Time Intervals:</strong> Switch between 1m, 5m, 15m, 1h, 1d timeframes</li>
                  <li><strong>Auto-updates:</strong> Chart refreshes every 5 seconds during market hours</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">Trading Panel (Right Side)</h4>
                <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                  <li><strong>Account Info:</strong> Shows buying power, portfolio value, and cash</li>
                  <li><strong>Position Info:</strong> Displays your holdings for selected symbol</li>
                  <li><strong>P&L:</strong> Profit & Loss - green means profit, red means loss</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-2">Bottom Tabs</h4>
                <ul className="list-disc list-inside space-y-1 text-sm ml-4">
                  <li><strong>Orders:</strong> View all your trade history (recent orders first)</li>
                  <li><strong>Alerts:</strong> Set price alerts for stocks you're watching</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Exchanges & Markets */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Exchanges & Market Hours</h3>

            <div className="space-y-3">
              <div className="bg-[#1e293b] border border-[#334155] rounded p-3">
                <h4 className="font-semibold text-white mb-2">NYSE (New York Stock Exchange)</h4>
                <p className="text-sm text-gray-400 mb-1"><strong>Currency:</strong> USD ($)</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Hours:</strong> 9:30 AM - 4:00 PM Eastern Time</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Days:</strong> Monday - Friday (closed weekends)</p>
                <p className="text-sm text-gray-400"><strong>Popular Symbols:</strong> AAPL, MSFT, GOOGL, AMZN, TSLA, META, NVDA</p>
              </div>

              <div className="bg-[#1e293b] border border-[#334155] rounded p-3">
                <h4 className="font-semibold text-white mb-2">LSE (London Stock Exchange)</h4>
                <p className="text-sm text-gray-400 mb-1"><strong>Currency:</strong> GBP (£)</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Hours:</strong> 8:00 AM - 4:30 PM GMT/BST</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Days:</strong> Monday - Friday (closed weekends)</p>
                <p className="text-sm text-gray-400"><strong>Popular Symbols:</strong> BP.L, HSBA.L, SHEL.L, AZN.L, ULVR.L</p>
              </div>

              <div className="bg-[#1e293b] border border-[#334155] rounded p-3">
                <h4 className="font-semibold text-white mb-2">CRYPTO (Cryptocurrency)</h4>
                <p className="text-sm text-gray-400 mb-1"><strong>Currency:</strong> USD ($)</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Hours:</strong> 24/7 - Always open!</p>
                <p className="text-sm text-gray-400 mb-1"><strong>Trading Days:</strong> Every day of the year</p>
                <p className="text-sm text-gray-400"><strong>Popular Symbols:</strong> BTC-USD, ETH-USD, BNB-USD, XRP-USD, SOL-USD</p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-[#1e40af] bg-opacity-20 border border-[#3b82f6] rounded">
              <p className="text-sm text-[#93c5fd]">
                <strong>💡 Tip:</strong> All times in the app are displayed in your selected timezone (configurable in Settings).
                Market open/close times are automatically converted for you!
              </p>
            </div>
          </section>

          {/* Account Information */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Understanding Your Account</h3>

            <div className="space-y-3 text-sm">
              <div>
                <h4 className="font-semibold text-white mb-1">Buying Power</h4>
                <p className="text-gray-400">The amount of cash available to purchase stocks. Equals your current cash balance in paper trading mode.</p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Portfolio Value</h4>
                <p className="text-gray-400">The total value of all your stock holdings at current market prices. This updates in real-time.</p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Cash</h4>
                <p className="text-gray-400">Liquid cash in your account. Decreases when you buy stocks, increases when you sell.</p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Entry Price</h4>
                <p className="text-gray-400">The average price you paid for a position. If you buy more shares, this gets recalculated.</p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">P&L (Profit & Loss)</h4>
                <p className="text-gray-400">
                  Shows how much money you've made or lost on a position. Calculated as: (Current Price - Entry Price) × Quantity
                </p>
              </div>
            </div>
          </section>

          {/* Trading Tips */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Trading Tips for Beginners</h3>

            <div className="space-y-2 text-sm">
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#10b981] rounded">
                <p><strong className="text-[#10b981]">Start Small:</strong> Begin with small quantities to learn how the platform works</p>
              </div>
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#3b82f6] rounded">
                <p><strong className="text-[#3b82f6]">Watch the Chart:</strong> Study price movements before placing trades</p>
              </div>
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#fbbf24] rounded">
                <p><strong className="text-[#fbbf24]">Check Market Hours:</strong> Stock markets are closed on weekends and holidays</p>
              </div>
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#a855f7] rounded">
                <p><strong className="text-[#a855f7]">Use Crypto for Testing:</strong> Crypto markets are open 24/7, perfect for testing real-time updates</p>
              </div>
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#ef4444] rounded">
                <p><strong className="text-[#ef4444]">Don't Sell What You Don't Own:</strong> You can only sell positions you currently hold</p>
              </div>
              <div className="p-3 bg-[#1e293b] border-l-4 border-[#06b6d4] rounded">
                <p><strong className="text-[#06b6d4]">Monitor Your P&L:</strong> Track your performance to learn what strategies work</p>
              </div>
            </div>
          </section>

          {/* Settings */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Settings & Configuration</h3>

            <div className="space-y-3 text-sm">
              <div>
                <h4 className="font-semibold text-white mb-1">Timezone Configuration</h4>
                <p className="text-gray-400 mb-2">
                  Click the settings icon (⚙️) in the top right to configure your timezone. All times throughout the app will be
                  displayed in your selected timezone, including market open/close times.
                </p>
                <p className="text-gray-400">
                  Available timezones include major financial centers: London, New York, Tokyo, Hong Kong, Singapore, and more.
                </p>
              </div>
            </div>
          </section>

          {/* Technical Details */}
          <section className="mb-8">
            <h3 className="text-xl font-bold text-white mb-3">Technical Details</h3>

            <div className="space-y-2 text-sm text-gray-400">
              <p><strong className="text-white">Data Source:</strong> Real-time market data from Yahoo Finance API</p>
              <p><strong className="text-white">Update Frequency:</strong> Charts and prices update every 5 seconds</p>
              <p><strong className="text-white">Order Type:</strong> Currently supports Market Orders only (executes immediately at current price)</p>
              <p><strong className="text-white">Database:</strong> All your trades, positions, and account data are saved locally</p>
              <p><strong className="text-white">Account Type:</strong> Paper trading only - no real money involved</p>
            </div>
          </section>

          {/* FAQ */}
          <section className="mb-4">
            <h3 className="text-xl font-bold text-white mb-3">Frequently Asked Questions</h3>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-white mb-1">Why isn't my chart updating?</h4>
                <p className="text-sm text-gray-400">
                  Check if the market is open. Stock markets (NYSE, LSE) are closed on weekends and holidays.
                  Try switching to CRYPTO for 24/7 trading to see real-time updates.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">What does "Insufficient funds" mean?</h4>
                <p className="text-sm text-gray-400">
                  You don't have enough cash to buy that many shares. Check your "Buying Power" in the Account section.
                  Either reduce the quantity or sell some existing positions first.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Can I short sell stocks?</h4>
                <p className="text-sm text-gray-400">
                  No, you can only sell stocks you currently own. Short selling is not implemented in the current version.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">How do I reset my account balance?</h4>
                <p className="text-sm text-gray-400">
                  Currently, there's no reset button. Your account starts with $100,000 virtual cash when first created.
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-1">Does this use real money?</h4>
                <p className="text-sm text-gray-400">
                  No! This is paper trading only. All trades are simulated using real market prices, but no actual money is involved.
                  It's completely risk-free practice trading.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#334155] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#3b82f6] text-white rounded hover:bg-[#2563eb] transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
