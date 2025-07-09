import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { ClerkProvider, SignedIn, SignedOut } from '@clerk/nextjs';
import { AppProvider } from '@/lib/context';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

import '@/styles/globals.scss';
import styles from '@/styles/layout.module.scss';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'Constantina',
  description: 'The Official MM Records System',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <AppProvider>
        <html lang="en">
          <body className={`${poppins.className} ${styles.app}`}>
            <Header />
            <main>
              <SignedOut>
                <h1 className={styles.title}>Welcome!</h1>
                <p className={styles.description}>Please sign in.</p>
              </SignedOut>
              <SignedIn>{children}</SignedIn>
            </main>
            <Footer />
          </body>
        </html>
      </AppProvider>
    </ClerkProvider>
  );
}
