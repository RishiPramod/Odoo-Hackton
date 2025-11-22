'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    loginId: '',
    email: '',
    password: '',
    reEnterPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.loginId.length < 6 || formData.loginId.length > 12) {
      newErrors.loginId = 'Login ID must be between 6-12 characters';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one lowercase letter';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one special character';
    }

    if (formData.password !== formData.reEnterPassword) {
      newErrors.reEnterPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await signup(formData.loginId, formData.email, formData.password);
      router.push('/dashboard');
    } catch (err: any) {
      setErrors({ submit: err.message || 'Signup failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md border border-primary rounded-lg p-8">
        <h1 className="text-3xl font-bold text-primary mb-6 text-center">Sign Up</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="loginId" className="block text-white mb-2">
              Enter Login Id
            </label>
            <input
              type="text"
              id="loginId"
              value={formData.loginId}
              onChange={(e) => setFormData({ ...formData, loginId: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
            {errors.loginId && (
              <div className="text-red-500 text-sm mt-1">{errors.loginId}</div>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-white mb-2">
              Enter Email Id
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
            {errors.email && (
              <div className="text-red-500 text-sm mt-1">{errors.email}</div>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-white mb-2">
              Enter Password
            </label>
            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
            {errors.password && (
              <div className="text-red-500 text-sm mt-1">{errors.password}</div>
            )}
          </div>

          <div>
            <label htmlFor="reEnterPassword" className="block text-white mb-2">
              Re-Enter Password
            </label>
            <input
              type="password"
              id="reEnterPassword"
              value={formData.reEnterPassword}
              onChange={(e) => setFormData({ ...formData, reEnterPassword: e.target.value })}
              className="w-full px-4 py-2 bg-background-secondary border-b-2 border-primary text-white focus:outline-none focus:border-primary-dark"
              required
            />
            {errors.reEnterPassword && (
              <div className="text-red-500 text-sm mt-1">{errors.reEnterPassword}</div>
            )}
          </div>

          {errors.submit && (
            <div className="text-red-500 text-sm">{errors.submit}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing up...' : 'SIGN UP'}
          </button>
        </form>

        <div className="mt-4 text-center text-white">
          <Link href="/login" className="text-primary hover:underline">
            Already have an account? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

