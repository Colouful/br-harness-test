import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Harness V1 控制面',
  description: 'OpenSpec + Superpowers + Harness 开发治理系统',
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
