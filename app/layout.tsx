import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { ClerkProvider } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';

import { AppProvider } from '@/lib/context';
import { ModalProvider } from '@/lib/modalContext';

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
  const { userId } = await auth();

  return (
    <ClerkProvider>
      <AppProvider>
        <html lang="en">
          <body className={`${poppins.className} ${styles.app}`}>
            <ModalProvider>
              <Header />
              <main>
                {!userId ? (
                  <>
                    <h1 className={styles.title}>Welcome!</h1>
                    <p className={styles.description}>Please sign in.</p>
                  </>
                ) : (
                  <>{children}</>
                )}
              </main>
              <Footer />
            </ModalProvider>
          </body>
        </html>
      </AppProvider>
    </ClerkProvider>
  );
}
