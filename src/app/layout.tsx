import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { CallCenterStoreProvider } from "@/lib/callcenter-store";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "GONDOSAN - 設備ライフサイクル管理",
  description: "ホテル設備の可視化・更新提案を実現する設備ライフサイクル管理サービス",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
        <StoreProvider>
          <CallCenterStoreProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 p-8 overflow-auto">
                {children}
              </main>
            </div>
          </CallCenterStoreProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
