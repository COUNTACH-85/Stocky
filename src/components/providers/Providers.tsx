'use client';

import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <ThemeProvider
        defaultTheme="system"
        storageKey="stocky-ui-theme"
      >
        {children}
      </ThemeProvider>
    </SessionProvider>
  );
}
