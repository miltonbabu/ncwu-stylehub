"use client";

import { cn } from "@/lib/utils";
import { House, LayoutGrid, ReceiptText, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useEffect, useState } from "react";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/shop", label: "Shop", icon: LayoutGrid },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/account", label: "Account", icon: User },
];

export function MobileTabs() {
  const pathname = usePathname();
  const { count } = useCart();
  const [hidden, setHidden] = useState(false);

  // Hide on downward scroll, reveal once the user stops scrolling.
  useEffect(() => {
    setHidden(false);
    let lastY = window.scrollY;
    let idle: ReturnType<typeof setTimeout> | null = null;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      if (y < 72) {
        setHidden(false);
        if (idle) clearTimeout(idle);
        return;
      }
      if (delta > 6) setHidden(true);

      if (idle) clearTimeout(idle);
      idle = setTimeout(() => setHidden(false), 550);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (idle) clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/auth")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Mobile navigation"
      className={cn(
        "fixed inset-x-3.5 bottom-2.5 z-40 rounded-[1.4rem] border border-white/60 bg-white/80 pb-[env(safe-area-inset-bottom)] shadow-[0_6px_14px_-8px_rgba(16,12,34,0.15),0_16px_38px_-14px_rgba(16,12,34,0.26)] backdrop-blur-2xl backdrop-saturate-150 will-change-transform lg:hidden",
        "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        hidden ? "pointer-events-none translate-y-[130%] opacity-0" : "translate-y-0 opacity-100",
      )}
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 py-1">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 pb-1 pt-1 text-[9.5px] font-semibold transition-all duration-200 active:scale-95",
                active ? "text-primary" : "text-gray-500 hover:bg-white/70 hover:text-brand-text",
              )}
            >
              <span
                className={cn(
                  "relative rounded-full p-[5px] transition-all duration-200",
                  active
                    ? "bg-gradient-to-br from-primary to-accent text-white shadow-md shadow-primary/25"
                    : "bg-transparent",
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {label === "Cart" && count > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-accent px-1 text-[8px] font-bold text-white ring-[1.5px] ring-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
