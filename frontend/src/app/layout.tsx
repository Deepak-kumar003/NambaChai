import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "HealthGraph AI - Grounded Health Record Intelligence",
  description: "Evidence-grounded personal health records with PDF bounding-box proof.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f6b5c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-slate-100">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="HealthGraph" />
      </head>
      <body className="h-full antialiased text-slate-900 selection:bg-brand-100 selection:text-brand-900">
        {/* Mobile viewport container */}
        <div className="min-h-full max-w-lg mx-auto bg-white shadow-2xl flex flex-col relative pb-20">
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <BottomNav />
        </div>

        {/* Service worker registration script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('HealthGraph PWA ServiceWorker registered with scope:', registration.scope);
                    },
                    function(err) {
                      console.log('HealthGraph PWA ServiceWorker registration failed:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
