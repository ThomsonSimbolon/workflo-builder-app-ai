'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { logout } from '@/lib/store/slices/authSlice';
import { Button } from '@/components/ui/Button';

export default function LogoutButton() {
  const router = useRouter();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/auth/login');
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      className="gap-2 border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </Button>
  );
}
