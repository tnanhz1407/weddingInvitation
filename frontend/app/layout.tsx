import "./globals.css";
import Providers from "./providers";
import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = {
  title: "Mùa Thương — Thiệp cưới online",
  description: "Tạo thiệp cưới online theo câu chuyện của bạn.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
