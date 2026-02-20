'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { hydrateAuth } from '@/lib/store/slices/authSlice';
import { AppDispatch } from '@/lib/store/store';

/**
 * AuthInitializer
 * 
 * Hydrates Redux auth state from localStorage on app mount.
 * Must be rendered inside the Redux Provider.
 * Renders nothing — purely a side-effect component.
 */
export function AuthInitializer() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  return null;
}
