"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Home", icon: "⌂" },
  { href: "/faith", label: "Faith", icon: "✝" },
  { href: "/routines", label: "Routines", icon: "◷" },
  { href: "/grace-ai", label: "Grace AI", icon: "✦" },
  { href: "/settings", label: "Builder", icon: "⚙" },
];

export default function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="appNav" aria-label="Mobile app navigation" data-gbh-shell="7.5">
      {items.map((item) => {
        const active = item.href === "/dashboard"
          ? pathname === "/" || pathname === "/dashboard"
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link href={item.href} key={item.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.label}</small>
          </Link>
        );
      })}
    </nav>
  );
}
