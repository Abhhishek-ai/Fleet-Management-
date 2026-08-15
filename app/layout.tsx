import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { TripProvider } from "@/lib/trip-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Smart Fleet OS - Fleet Mission Control",
  description: "Next-generation tactical fleet operations and logistics orchestration dashboard.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased dark`}>
      <body className="h-full bg-background text-foreground flex overflow-hidden">
        <TripProvider>
          {/* Left Nav Sidebar */}
          <Sidebar />

          {/* Right main panel */}
          <div className="flex-1 flex flex-col h-screen overflow-hidden">
            {/* Dashboard Top Header */}
            <Header />

            {/* Page contents */}
            <main className="flex-1 overflow-y-auto p-6 space-y-6">
              {children}
            </main>
          </div>
        </TripProvider>
      </body>
    </html>
  );
}
