import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Harness 控制面',
  description: 'AI 开发治理系统 - Routa 控制面',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
