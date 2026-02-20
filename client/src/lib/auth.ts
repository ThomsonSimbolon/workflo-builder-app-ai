import { cookies } from 'next/headers';

interface UserPayload {
  role: string;
  exp?: number;
  // Add other properties if needed
}

function parseJwt(token: string): UserPayload | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token');
  
  if (!token?.value) return null;

  const decoded = parseJwt(token.value);
  if (!decoded) return null;

  // Check if token is expired
  if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
    return null;
  }
  
  return { ...decoded, isAuthenticated: true };
}
