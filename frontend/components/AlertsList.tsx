'use client';

import { useEffect } from 'react';
import { useStore } from '@/stores/useStore';
import { alertsAPI } from '@/lib/api';
import { format } from 'date-fns';

export default function AlertsList() {
  const { alerts, setAlerts } = useStore();

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        const data = await alertsAPI.getAlerts(4, false);
        setAlerts(data);
      } catch (error) {
        // Silently fail if not authenticated (demo mode)
        console.log('Alerts not available (demo mode)');
      }
    };

    loadAlerts();
    const interval = setInterval(loadAlerts, 10000); // Refresh every 10s

    return () => clearInterval(interval);
  }, [setAlerts]);

  const getAlertIcon = (type: string) => {
    if (type === 'BUY_ZONE_ENTERED') return '📈';
    if (type === 'SELL_ZONE_ENTERED') return '📉';
    return '🔔';
  };

  const getAlertColor = (type: string) => {
    if (type === 'BUY_ZONE_ENTERED') return 'border-[#10b981]';
    if (type === 'SELL_ZONE_ENTERED') return 'border-[#ef4444]';
    return 'border-[#3b82f6]';
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-200">Recent Alerts</h3>
        <span className="text-xs text-gray-400 bg-[#1e293b] px-2 py-1 rounded">{alerts.length}</span>
      </div>

      <div className="space-y-2">
        {alerts.slice(0, 4).map((alert) => (
          <div
            key={alert.id}
            className={`bg-[#0f172a] border-l-4 ${getAlertColor(alert.alert_type)} p-3 rounded`}
          >
            <div className="flex items-start gap-2">
              <span className="text-lg">{getAlertIcon(alert.alert_type)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-white">
                    {alert.alert_type.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-gray-400">
                    {format(new Date(alert.created_at), 'MMM dd, hh:mm a')}
                  </span>
                </div>
                <div className="text-xs text-gray-300">${alert.price}</div>
                {alert.strategy && (
                  <div className="text-xs text-gray-400 mt-1">
                    Strategy: {alert.strategy}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="text-center text-gray-400 text-sm py-8">
            No recent alerts
          </div>
        )}
      </div>
    </div>
  );
}
