import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563eb",
};

export const metadata: Metadata = {
  title: {
    default: "QR-Maintenance Universitaire",
    template: "%s | QR-Maintenance Universitaire",
  },
  description:
    "Gestion des équipements universitaires : QR codes, déclaration de pannes et suivi des interventions de maintenance.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // `suppressHydrationWarning` : certaines extensions de navigateur (ex. crxlauncher)
    // injectent des attributs sur <html>/<body> avant React. Sans cela, l'hydratation
    // signale un faux positif « server/client diff » sans impact applicatif.
    <html
      lang="fr"
      className={`${geistSans.variable} min-h-dvh antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

