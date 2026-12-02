import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { ClerkProvider } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { AppProvider } from '@/lib/context';
import '@/styles/globals.scss';
import styles from '@/styles/layout.module.scss';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
});

/** The app's title and description. */
export const metadata: Metadata = {
  title: 'Constantina',
  description: 'The Official MM Records System',
};

/**
 * Wraps every page with Clerk, the app state, and the header and footer. Only
 * signed-in users see the page itself.
 */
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
          </body>
        </html>
      </AppProvider>
    </ClerkProvider>
  );
}
