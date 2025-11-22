'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    loginId: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.loginId, formData.password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid Login ID or Password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md border border-primary rounded-lg p-8">
        <h1 className="text-3xl font-bold text-primary mb-6 text-center">Login</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="loginId" className="block text-white mb-2">
              Login Id
            </label>
            <input
              type="text"
              id="loginId"
              value={formData.loginId}
              onChange={(e) => setFormData({ ...formData, loginId: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-white mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'SIGN IN'}
          </button>
        </form>

        <div className="mt-4 text-center text-white">
          <Link href="/forgot-password" className="text-primary hover:underline">
            Forget Password?
          </Link>
          {' | '}
          <Link href="/signup" className="text-primary hover:underline">
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

