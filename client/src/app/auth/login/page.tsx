'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/lib/store/store';
import { loginUser } from '@/lib/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Logo } from '@/components/ui/Logo';
import { getDefaultRouteForRole } from '@/lib/routes';

import { parseErrorMessage } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(loginUser(formData));
    if (loginUser.fulfilled.match(result)) {
      const user = result.payload.user;
      router.replace(getDefaultRouteForRole(user.role));
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <Logo />
      <Card variant="glass" className="w-full shadow-2xl border-white/10 backdrop-blur-xl">
        <div className="space-y-2 text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-sm text-slate-400">Enter your credentials to access the dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            id="email" 
            name="email" 
            type="email" 
            label="Email" 
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            required 
            disabled={isLoading}
          />
          <Input 
            id="password" 
            name="password" 
            type="password" 
            label="Password" 
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required 
            disabled={isLoading}
          />
          
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium flex items-start gap-2.5 shadow-sm">
              <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{parseErrorMessage(error, 'Email atau password yang Anda masukkan salah. Silakan periksa kembali.')}</span>
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Sign In
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{' '}
          <Link href="/auth/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Register
          </Link>
        </div>
      </Card>
    </div>
  );
}
