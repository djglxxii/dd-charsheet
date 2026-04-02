"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Swords, Scroll, Shield, Backpack, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/characters", label: "Play", icon: Shield },
  { href: "/combat", label: "Combat", icon: Swords },
  { href: "/spells", label: "Spells", icon: Scroll },
  { href: "/inventory", label: "Inventory", icon: Backpack },
  { href: "/notes", label: "Notes", icon: BookOpen },
] as const;

export function NavBar({ characterId }: { characterId?: string }) {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex h-16 items-center justify-around px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const fullHref = characterId ? `/characters/${characterId}${href === "/characters" ? "" : href}` : href;
          const isActive = pathname === fullHref;

          return (
            <Link
              key={label}
              href={fullHref}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors",
                "active:scale-95",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
      {/* Safe area padding for devices with home indicator */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
