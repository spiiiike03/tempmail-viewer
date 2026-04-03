import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "临时邮箱收件箱查看器",
  description: "用于查看 TempMail 邮件，所有请求均通过本地代理接口完成。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
