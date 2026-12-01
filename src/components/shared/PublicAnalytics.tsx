"use client";

import { usePathname } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";

export default function PublicAnalytics() {
  const pathname = usePathname();

  const isPrivateRoute =
    pathname === "/webinar-admin" ||
    pathname.startsWith("/webinar-admin/") ||
    pathname === "/blog-admin" ||
    pathname.startsWith("/blog-admin/");

  if (isPrivateRoute) {
    return null;
  }

  return <GoogleAnalytics gaId="G-2DQPE4XF70" />;
}
