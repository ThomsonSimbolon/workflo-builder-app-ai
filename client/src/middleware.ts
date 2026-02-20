import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface UserPayload {
  role: string;
  exp?: number;
}

function parseJwt(token: string): UserPayload | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = atob(base64);
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value; 

  const isAuthPage = request.nextUrl.pathname.startsWith('/auth');
  const isDashboardPage = request.nextUrl.pathname.startsWith('/dashboard');
  const isAdminPage = request.nextUrl.pathname.startsWith('/admin');
  const isEditorPage = request.nextUrl.pathname.startsWith('/editor');

  // If user has token (is logged in)
  if (token) {
    const decoded = parseJwt(token);
    
    // Check if token is valid and NOT expired
    if (decoded && (!decoded.exp || decoded.exp * 1000 > Date.now())) {
      const role = decoded.role;

      // Redirect authenticated users away from auth pages
      if (isAuthPage) {
        if (role === 'ADMIN') {
           return NextResponse.redirect(new URL('/admin', request.url));
        }
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
      
      // Redirect ADMIN accessing /dashboard to /admin
      if (isDashboardPage && role === 'ADMIN' && !request.nextUrl.pathname.startsWith('/dashboard/admin')) { 
         // Note: /admin route is handled by app/(dashboard)/admin, so url is /admin
         // Check if they are trying to access standard dashboard
         return NextResponse.redirect(new URL('/admin', request.url));
      }

      // Redirect USER accessing /admin to /dashboard
      if (isAdminPage && role !== 'ADMIN') {
         return NextResponse.redirect(new URL('/dashboard', request.url));
      }

      // Redirect VIEWER and EXECUTOR accessing /editor to /dashboard
      // Only ADMIN and EDITOR can open the visual editor
      if (isEditorPage && (role === 'VIEWER' || role === 'EXECUTOR')) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

    } else {
      // Token is invalid or expired — clear it and redirect to login if on protected page
      if (isDashboardPage || isAdminPage || isEditorPage) {
        const response = NextResponse.redirect(new URL('/auth/login', request.url));
        response.cookies.delete('token');
        return response;
      }
    }
  } else {
    // If user is NOT logged in
    
    // If trying to access protected pages (dashboard, admin, editor), redirect to login
    if (isDashboardPage || isAdminPage || isEditorPage) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/auth/:path*', '/editor/:path*'],
};
