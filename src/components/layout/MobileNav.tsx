"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { APP_NAME, NAV_LINKS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

const LINKS = [...NAV_LINKS, { href: "/about", label: "About" }];

export function MobileNav({ onNavClick }: { onNavClick: () => void }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex h-full flex-col">
      <p className="border-b p-4 font-display text-lg font-semibold">{APP_NAME}</p>
      <nav className="flex-1 overflow-y-auto p-2">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} onClick={onNavClick} className="block rounded-md px-3 py-3 text-lg hover:bg-muted">
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="border-t p-4">
        <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          <Sun className="size-4 dark:hidden" />
          <Moon className="hidden size-4 dark:block" />
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </Button>
      </div>
    </div>
  );
}
