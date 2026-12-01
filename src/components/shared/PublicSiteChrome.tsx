"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import WhatsAppWidget from "@/components/shared/WhatsAppWidget";

export default function PublicSiteChrome({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  // Blog CMS admin pages
  const isBlogAdmin =
    pathname === "/blog-admin" || pathname.startsWith("/blog-admin/");

  // Webinar landing page
  const isWebinar = pathname === "/webinar";

  // Webinar management pages
  const isWebinarAdmin =
    pathname === "/webinar-admin" || pathname.startsWith("/webinar-admin/");

  // Pages that require an independent layout
  const isStandalonePage = isBlogAdmin || isWebinar || isWebinarAdmin;

  if (isStandalonePage) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      {children}
      <WhatsAppWidget />
      <Footer />
    </>
  );
}
