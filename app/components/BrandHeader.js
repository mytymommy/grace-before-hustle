"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import useLifeModules from "./useLifeModules";
import { visibleLifestyleModules } from "../lib/modules";

export default function BrandHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { modules } = useLifeModules();

  const links = useMemo(() => {
    const optional = visibleLifestyleModules(modules);
    return [
      ["/dashboard", "Dashboard"],
      ["/faith", "Faith HQ"],
      ["/routines", "Routines"],
      ...optional.map((module) => [module.href, module.label]),
      ["/grace-ai", "Grace AI"],
      ["/workspaces", "Workspaces"],
      ["/settings", "My Life Builder"],
    ];
  }, [modules]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="brandHeader">
      <Link href="/dashboard" className="brandIdentity" aria-label="Grace Before Hustle dashboard">
        <Image src="/grace-mark.png" width={72} height={72} alt="" className="brandMark" priority />
        <div className="brandWords">
          <span>Grace Before</span>
          <strong>Hustle</strong>
          <small>Faith • Family • Purpose</small>
        </div>
      </Link>

      <button
        type="button"
        className="headerMenuButton"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav className={`topNav ${open ? "open" : ""}`} aria-label="Primary navigation">
        {links.map(([href, label]) => (
          <Link className={pathname === href ? "active" : ""} href={href} key={`${href}-${label}`}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
