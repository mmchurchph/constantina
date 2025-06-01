import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { Footer } from '@/components/Footer';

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
    <html lang="en">
      <body className={`${poppins.className} ${styles.app}`}>
        <header>Header</header>
        <main>
          <p>Authentication</p>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
