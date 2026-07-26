import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { setupGlobalErrorHandlers } from '@/lib/hooks/useApiError';

// Setup global error handlers on the client side
if (typeof window !== 'undefined') {
  setupGlobalErrorHandlers();
}

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Workflow Builder',
  description: 'Enterprise Workflow Orchestration Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-slate-200 antialiased`}>
        <Providers>
          <ErrorBoundary level="page">
            {children}
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
