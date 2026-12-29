import { Inter, Space_Grotesk } from "next/font/google";
import { siteConfig } from "@/config/site";
import { DEFAULT_OG_IMAGE, resolveRobots } from "@/lib/seo/metadata";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  preload: false,
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: siteConfig.seo.titleTemplate,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "Automotive",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: resolveRobots(),
  openGraph: {
    type: siteConfig.openGraph.type,
    locale: siteConfig.openGraph.locale,
    siteName: siteConfig.openGraph.siteName,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: siteConfig.twitter.card,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [DEFAULT_OG_IMAGE.url],
    creator: siteConfig.twitter.creator,
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" }
    ]
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
};

import Script from 'next/script';

import ScrollToTop from "@/components/atoms/ScrollToTop";
import { ToastProvider } from "@/context/ToastContext";
import LocalBusinessSchema from "@/components/seo/LocalBusinessSchema";
import CartSlider from "@/components/organisms/CartSlider";
import CartLinkHandler from "@/components/organisms/CartLinkHandler";
import CheckoutStatus from "@/app/(shop)/Components/Checkout/CheckoutStatus";
import FestiveTheme from "@/components/organisms/FestiveTheme";

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ScrollToTop />
     
        
        <ToastProvider>
          {children}
          <CartSlider />
          <CartLinkHandler />
          <CheckoutStatus />
        </ToastProvider>
        <FestiveTheme />
        {/* <FloatingWhatsApp /> */}
        <LocalBusinessSchema />

        {process.env.NEXT_PUBLIC_KWIKPASS_MID && (
          <Script
            id="kwikpass-loader"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function () {
                  var production = ${JSON.stringify(process.env.NEXT_PUBLIC_KWIKPASS_ENVIRONMENT === 'production')};
                  window.merchantInfo = Object.assign({}, window.merchantInfo, { mid: ${JSON.stringify(process.env.NEXT_PUBLIC_KWIKPASS_MID)}, environment: production ? "production" : "sandbox", type: "merchantInfo", integrationType: "CUSTOM_HEADLESS" });
                  window.__KP_LOGIN_SDK_INSTANCE__ = window.__KP_LOGIN_SDK_INSTANCE__ || {};
                  window.__KP_LOGIN_SDK_INSTANCE__.logEvents = window.__KP_LOGIN_SDK_INSTANCE__.logEvents || function (event) {
                    window.kpqueue = window.kpqueue || [];
                    window.kpqueue.push(event);
                  };
                  var s = document.createElement("script");
                  s.type = "text/javascript";
                  s.defer = true;
                  s.src = production ? "https://pdp.gokwik.co/kwikpass/plugin/build/kp-custom-merchant.js" : "https://sandbox.pdp.gokwik.co/kwikpass/plugin/build/kp-custom-merchant.js";
                  s.onload = function () { window.__KP_SCRIPT_LOADED__ = true; window.dispatchEvent(new Event("kp-script-loaded")); };
                  s.onerror = s.onload;
                  document.body.appendChild(s);
                })();
              `,
            }}
          />
        )}

        <Script
          id="google-tag-manager-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-525NGJQ8"
        />
      </body>
    </html>
  );
}
