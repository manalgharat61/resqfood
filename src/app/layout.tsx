import type { Metadata } from "next";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { AppProvider } from "@/context/AppContext";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "ResQFood",
  description: "Hyperlocal Food Rescue Router",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-emerald-50/30 text-slate-800">
        <AppProvider>
          {children}
          <Toaster position="bottom-center" />
        </AppProvider>
      </body>
    </html>
  );
}
