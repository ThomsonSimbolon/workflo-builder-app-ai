'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/lib/store/store';
import { registerUser } from '@/lib/store/slices/authSlice';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Logo } from '@/components/ui/Logo';
import { getDefaultRouteForRole } from '@/lib/routes';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error: authError } = useSelector((state: RootState) => state.auth);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear validation error on change
    if (validationError && e.target.name.includes('Password')) {
       setValidationError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    const { confirmPassword, ...registerData } = formData;
    const result = await dispatch(registerUser(registerData));
    
    if (registerUser.fulfilled.match(result)) {
      const user = result.payload.user;
      router.replace(getDefaultRouteForRole(user.role));
    }
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <Logo />
      <Card variant="glass" className="w-full shadow-2xl border-white/10 backdrop-blur-xl">
        <div className="space-y-2 text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Create an account</h1>
          <p className="text-sm text-slate-400">Start building smarter workflows today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            id="name" 
            name="name" 
            type="text" 
            label="Full Name" 
            placeholder="John Doe"
            value={formData.name}
            onChange={handleChange}
            required 
            disabled={isLoading}
          />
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
            minLength={6}
            disabled={isLoading}
          />
          <Input 
            id="confirmPassword" 
            name="confirmPassword" 
            type="password" 
            label="Confirm Password" 
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            required 
            disabled={isLoading}
          />
          
          {(authError || validationError) && (
            <div className="p-3 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
              {validationError || authError}
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Log In
          </Link>
        </div>
      </Card>
    </div>
  );
}
