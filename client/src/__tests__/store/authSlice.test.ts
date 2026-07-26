import authReducer, { logout, hydrateAuth } from '../../lib/store/slices/authSlice';
import { AuthState } from '../../types/user';

describe('authSlice', () => {
  const initialState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };

  describe('reducer', () => {
    it('should return the initial state', () => {
      const result = authReducer(undefined, { type: 'unknown' });
      expect(result).toEqual(initialState);
    });

    it('should handle logout', () => {
      const state: AuthState = {
        user: {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          role: 'ADMIN',
          createdAt: new Date().toISOString(),
        },
        token: 'mock-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

      const result = authReducer(state, logout());

      expect(result.user).toBeNull();
      expect(result.token).toBeNull();
      expect(result.isAuthenticated).toBe(false);
    });

    it('should handle hydrateAuth with valid token', () => {
      // Create a mock token with future expiry
      const payload = {
        id: '123',
        email: 'test@example.com',
        role: 'ADMIN',
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
      };
      const mockToken = `header.${btoa(JSON.stringify(payload))}.signature`;

      const mockUser = {
        id: '123',
        email: 'test@example.com',
        name: 'Test User',
        role: 'ADMIN' as const,
        createdAt: new Date().toISOString(),
      };

      // Mock localStorage
      Storage.prototype.getItem = jest.fn((key: string) => {
        if (key === 'token') return mockToken;
        if (key === 'user') return JSON.stringify(mockUser);
        return null;
      });

      const result = authReducer(initialState, hydrateAuth());

      expect(result.isAuthenticated).toBe(true);
      expect(result.token).toBe(mockToken);
      expect(result.user).toEqual(mockUser);
    });

    it('should not hydrateAuth with expired token', () => {
      // Create a mock token with past expiry
      const payload = {
        id: '123',
        email: 'test@example.com',
        role: 'ADMIN',
        exp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
      };
      const mockToken = `header.${btoa(JSON.stringify(payload))}.signature`;

      Storage.prototype.getItem = jest.fn((key: string) => {
        if (key === 'token') return mockToken;
        if (key === 'user') return JSON.stringify({});
        return null;
      });

      const result = authReducer(initialState, hydrateAuth());

      expect(result.isAuthenticated).toBe(false);
      expect(result.token).toBeNull();
    });
  });

  describe('initial state', () => {
    it('should have correct initial values', () => {
      const state = authReducer(undefined, { type: 'unknown' });

      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
