import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Yogesh Gadhewal — Full Stack Developer",
  description:
    "Yogesh Gadhewal is a full stack developer building thoughtful digital experiences with React.js, Node.js, and MongoDB.",
  applicationName: "Yogesh Gadhewal",
  authors: [{ name: "Yogesh Gadhewal" }],
  creator: "Yogesh Gadhewal",
  keywords: [
    "Yogesh Gadhewal",
    "Full Stack Developer",
    "React.js",
    "Node.js",
    "MongoDB",
    "Creative Development",
  ],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
  },
  openGraph: {
    title: "Yogesh Gadhewal — Full Stack Developer",
    description:
      "Thoughtful digital experiences, built with React.js, Node.js, and MongoDB.",
    siteName: "Yogesh Gadhewal",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Yogesh Gadhewal — Full Stack Developer",
    description:
      "Thoughtful digital experiences, built with React.js, Node.js, and MongoDB.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
