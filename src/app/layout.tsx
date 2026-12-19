import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Study Vault — Notes & Materials",
    template: "%s · Study Vault",
  },
  description:
    "Fast, direct, shareable study sheets across Physics, Chemistry, Biology, and English.",
  openGraph: {
    title: "Study Vault — Notes & Materials",
    description:
      "Direct, shareable HTML study materials across Physics, Chemistry, Biology, and English.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c10" },
  ],
};

const themeInitScript = `
(function(){try{var s=localStorage.getItem("study-vault-theme");var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",s==="dark"||(!s&&d))}catch(e){}})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="canvas-bg min-h-[100dvh] overflow-x-hidden antialiased selection:bg-blue-500/20"
      >
        {children}
      </body>
    </html>
  );
}
