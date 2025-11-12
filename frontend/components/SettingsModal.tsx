'use client';

import { useStore } from '@/stores/useStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TIMEZONES = [
  { value: 'Europe/London', label: 'GMT (London)', offset: 'UTC+0' },
  { value: 'America/New_York', label: 'Eastern Time (New York)', offset: 'UTC-5' },
  { value: 'America/Chicago', label: 'Central Time (Chicago)', offset: 'UTC-6' },
  { value: 'America/Denver', label: 'Mountain Time (Denver)', offset: 'UTC-7' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (Los Angeles)', offset: 'UTC-8' },
  { value: 'Europe/Paris', label: 'Central European Time (Paris)', offset: 'UTC+1' },
  { value: 'Europe/Berlin', label: 'Central European Time (Berlin)', offset: 'UTC+1' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time (Dubai)', offset: 'UTC+4' },
  { value: 'Asia/Singapore', label: 'Singapore Time', offset: 'UTC+8' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong Time', offset: 'UTC+8' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (Tokyo)', offset: 'UTC+9' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time (Sydney)', offset: 'UTC+11' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)', offset: 'UTC+0' },
];

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { userTimezone, setUserTimezone } = useStore();

  if (!isOpen) return null;

  const handleTimezoneChange = (timezone: string) => {
    setUserTimezone(timezone);
  };

  const currentTime = new Date().toLocaleString('en-US', {
    timeZone: userTimezone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-[#0f172a] border border-[#334155] rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#334155] flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Settings</h2>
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
        <div className="p-6 overflow-y-auto flex-1">
          {/* Timezone Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-2">Timezone</h3>
            <p className="text-sm text-gray-400 mb-4">
              All times in the application will be displayed in your selected timezone.
            </p>

            {/* Current Time Preview */}
            <div className="bg-[#1e293b] border border-[#334155] rounded p-4 mb-4">
              <div className="text-xs text-gray-400 mb-1">Current time in your timezone:</div>
              <div className="text-white font-mono">{currentTime}</div>
            </div>

            {/* Timezone Selector */}
            <div className="space-y-2">
              {TIMEZONES.map((tz) => (
                <button
                  key={tz.value}
                  onClick={() => handleTimezoneChange(tz.value)}
                  className={`w-full text-left px-4 py-3 rounded border transition-colors ${
                    userTimezone === tz.value
                      ? 'bg-[#1e40af] border-[#3b82f6] text-white'
                      : 'bg-[#1e293b] border-[#334155] text-gray-300 hover:bg-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{tz.label}</div>
                      <div className="text-xs text-gray-400">{tz.offset}</div>
                    </div>
                    {userTimezone === tz.value && (
                      <svg
                        className="w-5 h-5 text-[#10b981]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#334155] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#3b82f6] text-white rounded hover:bg-[#2563eb] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
