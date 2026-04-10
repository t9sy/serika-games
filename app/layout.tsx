import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import AuthProvider from '@/components/AuthProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Serika Games — Play Wordle, Tic-Tac-Toe & More',
  description:
    'A premium collection of classic games built with modern web technologies. Play Wordle, Tic-Tac-Toe, and Ultimate Tic-Tac-Toe.',
  keywords: ['games', 'wordle', 'tic-tac-toe', 'ultimate tic-tac-toe', 'browser games'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} h-full antialiased`} data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col bg-bg text-text">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
