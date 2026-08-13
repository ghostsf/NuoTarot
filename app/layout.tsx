import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '诺诺塔罗',
  description: '在星光下抽取塔罗牌，让诺诺为你的问题整理线索。'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
