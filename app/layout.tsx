import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BTC 周五 IVP 杠铃工具",
  description: "手机版优先的 BTC 7D ATM IVP 与下周五 10Δ Put 执行工具"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
