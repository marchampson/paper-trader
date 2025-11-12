'use client';

import { useEffect, useRef, useState } from 'react';
import { marketAPI } from '@/lib/api';
import { useStore } from '@/stores/useStore';
import wsClient from '@/lib/websocket';

export default function Chart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const candlestickSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const lastBarRef = useRef<any>(null);

  const { currentSymbol, setCurrentQuote } = useStore();
  const [interval, setInterval] = useState('5m');
  const [period, setPeriod] = useState('5d');
  const [chartReady, setChartReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !chartContainerRef.current) return;

    let cleanup: (() => void) | undefined;
    let chartInstance: any = null;

    // Dynamic import to avoid SSR issues
    import('lightweight-charts').then(async ({ createChart, CandlestickSeries, HistogramSeries, CrosshairMode }) => {
      if (!chartContainerRef.current) return;

      // Create chart using v5 API
      const chart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: chartContainerRef.current.clientHeight,
        layout: {
          background: { color: '#0a0e27' },
          textColor: '#e2e8f0',
        },
        grid: {
          vertLines: { color: '#1e293b' },
          horzLines: { color: '#1e293b' },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
        },
        rightPriceScale: {
          borderColor: '#1e293b',
        },
        timeScale: {
          borderColor: '#1e293b',
          timeVisible: true,
          secondsVisible: false,
        },
      });

      chartRef.current = chart;
      chartInstance = chart;

      // Add candlestick series using v5 API
      const candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#10b981',
        downColor: '#ef4444',
        borderUpColor: '#10b981',
        borderDownColor: '#ef4444',
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });

      candlestickSeriesRef.current = candlestickSeries;

      // Add volume series using v5 API
      const volumeSeries = chart.addSeries(HistogramSeries, {
        color: '#3b82f6',
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: '',
      });

      volumeSeriesRef.current = volumeSeries;

      // Mark chart as ready
      setChartReady(true);

      // Load initial data immediately
      try {
        const data = await marketAPI.getHistoricalData(currentSymbol, interval, period);

        if (candlestickSeries && volumeSeries && data && data.length > 0) {
          const candlestickData = data.map((bar: any) => ({
            time: bar.time,
            open: bar.open,
            high: bar.high,
            low: bar.low,
            close: bar.close,
          }));

          const volumeData = data.map((bar: any) => ({
            time: bar.time,
            value: bar.volume,
            color: bar.close >= bar.open ? '#10b98155' : '#ef444455',
          }));

          candlestickSeries.setData(candlestickData);
          volumeSeries.setData(volumeData);

          // Store the last bar for real-time updates
          if (candlestickData.length > 0) {
            lastBarRef.current = candlestickData[candlestickData.length - 1];
          }

          // Fit content and enable auto-scroll
          chart.timeScale().fitContent();
          chart.timeScale().applyOptions({
            rightOffset: 12,
            barSpacing: 6,
            fixLeftEdge: false,
            fixRightEdge: false,
          });
        }
      } catch (error) {
        console.error('Error loading initial chart data:', error);
      }

      // Handle resize
      const handleResize = () => {
        if (chartContainerRef.current && chartRef.current) {
          chartRef.current.applyOptions({
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
          });
        }
      };

      window.addEventListener('resize', handleResize);

      cleanup = () => {
        window.removeEventListener('resize', handleResize);
        if (chartRef.current) {
          chartRef.current.remove();
        }
      };
    }).catch((error) => {
      console.error('Error loading chart library:', error);
    });

    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  // Load historical data
  useEffect(() => {
    if (!chartReady) return;

    const loadData = async () => {
      try {
        const data = await marketAPI.getHistoricalData(currentSymbol, interval, period);

        if (candlestickSeriesRef.current && volumeSeriesRef.current && data && data.length > 0) {
          const candlestickData = data.map((bar: any) => ({
            time: bar.time,
            open: bar.open,
            high: bar.high,
            low: bar.low,
            close: bar.close,
          }));

          const volumeData = data.map((bar: any) => ({
            time: bar.time,
            value: bar.volume,
            color: bar.close >= bar.open ? '#10b98155' : '#ef444455',
          }));

          candlestickSeriesRef.current.setData(candlestickData);
          volumeSeriesRef.current.setData(volumeData);

          // Store the last bar for real-time updates
          if (candlestickData.length > 0) {
            lastBarRef.current = candlestickData[candlestickData.length - 1];
          }

          // Fit content
          if (chartRef.current) {
            chartRef.current.timeScale().fitContent();
          }
        }
      } catch (error) {
        console.error('Error loading chart data:', error);
      }
    };

    loadData();
  }, [chartReady, currentSymbol, interval, period]);

  // Helper function to convert interval to seconds
  const getIntervalSeconds = (interval: string): number => {
    const map: Record<string, number> = {
      '1m': 60,
      '5m': 300,
      '15m': 900,
      '1h': 3600,
      '1d': 86400,
    };
    return map[interval] || 300;
  };

  // WebSocket updates
  useEffect(() => {
    const handleQuoteUpdate = (data: any) => {
      if (data.data && data.data.symbol === currentSymbol && candlestickSeriesRef.current && lastBarRef.current) {
        setCurrentQuote(data.data);

        const price = data.data.price;
        const currentTime = Math.floor(Date.now() / 1000);
        const intervalSeconds = getIntervalSeconds(interval);

        // Calculate the time for the current bar (rounded down to interval)
        const barTime = Math.floor(currentTime / intervalSeconds) * intervalSeconds;

        // Check if this is the same bar or a new one
        if (lastBarRef.current.time === barTime) {
          // Update existing bar
          const updatedBar = {
            time: barTime,
            open: lastBarRef.current.open,
            high: Math.max(lastBarRef.current.high, price),
            low: Math.min(lastBarRef.current.low, price),
            close: price,
          };

          lastBarRef.current = updatedBar;
          candlestickSeriesRef.current.update(updatedBar);
        } else {
          // Create new bar
          const newBar = {
            time: barTime,
            open: price,
            high: price,
            low: price,
            close: price,
          };

          lastBarRef.current = newBar;
          candlestickSeriesRef.current.update(newBar);

          // Auto-scroll to the latest bar
          if (chartRef.current) {
            chartRef.current.timeScale().scrollToRealTime();
          }
        }
      }
    };

    wsClient.on('quote_update', handleQuoteUpdate);
    wsClient.subscribeToSymbol(currentSymbol);

    return () => {
      wsClient.off('quote_update', handleQuoteUpdate);
      wsClient.unsubscribeFromSymbol(currentSymbol);
    };
  }, [currentSymbol, interval, setCurrentQuote]);

  return (
    <div className="h-full flex flex-col bg-[#0a0e27]">
      {/* Chart controls */}
      <div className="flex items-center gap-2 p-2 border-b border-[#1e293b]">
        <div className="flex gap-1">
          {['1m', '5m', '15m', '1h', '1d'].map((int) => (
            <button
              key={int}
              onClick={() => {
                setInterval(int);
                setPeriod(int === '1m' || int === '5m' ? '5d' : int === '15m' ? '1mo' : int === '1h' ? '3mo' : '1y');
              }}
              className={`px-2 py-1 text-xs rounded ${
                interval === int
                  ? 'bg-[#1e40af] text-white'
                  : 'bg-[#1e293b] text-gray-400 hover:bg-[#334155]'
              }`}
            >
              {int}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="flex-1" />
    </div>
  );
}
