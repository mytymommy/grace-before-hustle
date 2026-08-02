"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import useLifeModules from "./useLifeModules";
import { visibleLifestyleModules } from "../lib/modules";

const iconText = {
  chart: "↗", dumbbell: "◫", utensils: "♨", book: "▤", users: "◎", camera: "▣",
  plane: "✈", dollar: "$", leaf: "◇", folder: "▱", heart: "♡", home: "⌂", target: "◎",
};

export default function AppNav() {
  const pathname = usePathname();
  const { modules } = useLifeModules();
  const items = useMemo(() => {
    const optional = visibleLifestyleModules(modules).slice(0, 2);
    return [
      ["/dashboard", "Home", "⌂"],
      ["/faith", "Faith", "✝"],
      ["/routines", "Routine", "◷"],
      ...optional.map((module) => [module.href, module.label.replace(" HQ", ""), iconText[module.icon] || "♡"]),
      ["/grace-ai", "Grace AI", "✦"],
      ["/settings", "Builder", "⚙"],
    ];
  }, [modules]);

  return (
    <nav className="appNav" aria-label="App navigation">
      {items.map(([href, label, icon]) => (
        <Link href={href} key={`${href}-${label}`} className={pathname === href ? "active" : ""}>
          <span aria-hidden="true">{icon}</span>
          <small>{label}</small>
        </Link>
      ))}
    </nav>
  );
}
