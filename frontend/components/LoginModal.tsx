'use client';

import { useState } from 'react';
import { authAPI } from '@/lib/api';
import { useStore } from '@/stores/useStore';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister?: () => void;
}

export default function LoginModal({ isOpen, onClose, onSwitchToRegister }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setToken, setUser } = useStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(username, password);
      setToken(response.access_token);

      // Get user info
      const userInfo = await authAPI.getMe();
      setUser(userInfo);

      onClose();
      // Reload page to fetch new data
      window.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(user, pass);
      setToken(response.access_token);

      // Get user info
      const userInfo = await authAPI.getMe();
      setUser(userInfo);

      onClose();
      // Reload page to fetch new data
      window.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Login</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          {error && (
            <div className="text-red-400 text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-sm text-gray-400 mb-3">Quick Login:</p>
          <div className="space-y-2">
            <button
              onClick={() => handleQuickLogin('demo', 'demo123')}
              disabled={loading}
              className="w-full bg-gray-700 text-white py-2 rounded hover:bg-gray-600 disabled:bg-gray-800 text-sm"
            >
              Demo Account (demo / demo123)
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-400">
            Don't have an account?{' '}
            {onSwitchToRegister ? (
              <button
                onClick={onSwitchToRegister}
                className="text-green-400 hover:text-green-300"
              >
                Sign up here
              </button>
            ) : (
              <span className="text-gray-500">Sign up</span>
            )}
          </p>
        </div>

        <div className="mt-4 text-xs text-gray-500">
          <p>Use the backend script to reset passwords:</p>
          <code className="block mt-1 bg-gray-900 p-2 rounded">
            python backend/manage_users.py reset-password &lt;username&gt; &lt;new_password&gt;
          </code>
        </div>
      </div>
    </div>
  );
}
