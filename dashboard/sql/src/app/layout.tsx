import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Online Shopper Conversion & Session Behavior Analysis',
  description:
    'Dashboard analitik konversi sesi dan perilaku pengunjung e-commerce berdasarkan log sesi 10 bulan.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.className} bg-[#070b14] text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
