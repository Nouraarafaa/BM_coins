import React from 'react';
import type { Metadata } from 'next';
import { StorefrontShell } from '../components/layout/StorefrontShell';
import { StoreProvider } from '../context/StoreContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'BMcoins — Fine Silver Bullion, Priced Live',
  description:
    'BMcoins — Timeless .999 & .9999 fine silver coins, bars, and rounds priced live off the XAG/USD spot market.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
