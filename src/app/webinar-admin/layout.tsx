import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Webinar Management | NextWave Build",
  description: "NextWave Build webinar management portal.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function WebinarAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
