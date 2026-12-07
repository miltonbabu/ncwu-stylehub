"use client";

import { getSeasonalPromo } from "@/lib/seasonal";
import { subscribeToClub } from "@/lib/api";
import type { Category, Promotion } from "@/lib/types";
import { cn, imgFallback, cloudinaryImg } from "@/lib/utils";
import { ArrowRight, BadgePercent, ChevronLeft, ChevronRight, Headphones, Mail, RefreshCcw, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "./ui/badge";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);

  // Slow, continuous drift with a seamless loop. Pauses on hover/touch and
  // respects reduced-motion preferences.
  useEffect(() => {
    const el = scroller.current;
    if (!el || categories.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!paused.current) {
        const setWidth = el.scrollWidth / 3;
        el.scrollLeft += dt * 0.018;
        if (el.scrollLeft >= setWidth) el.scrollLeft -= setWidth;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [categories.length]);

  const nudge = (direction: -1 | 1) => {
    scroller.current?.scrollBy({ left: direction * 280, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-primary">Browse</p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold text-brand-text sm:text-3xl">
            Shop by Category
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Scroll categories left"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-brand-text shadow-sm transition-all hover:border-primary/30 hover:text-primary hover:shadow-md active:scale-95"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Scroll categories right"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-brand-text shadow-sm transition-all hover:border-primary/30 hover:text-primary hover:shadow-md active:scale-95"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <Link
            href="/shop"
            className="link-underline ml-2 hidden items-center gap-1.5 text-sm font-semibold text-primary lg:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div
        ref={scroller}
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onPointerDown={() => (paused.current = true)}
        onPointerUp={() => (paused.current = false)}
        className="no-scrollbar flex overflow-x-auto"
      >
        {[0, 1, 2].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0}
            className="flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4"
          >
            {categories.map((cat) => (
              <Link
                key={`${copy}-${cat.id}`}
                href={`/shop?category=${cat.slug}`}
                tabIndex={copy > 0 ? -1 : undefined}
                className="group relative w-[130px] shrink-0 sm:w-[150px] lg:w-[170px]"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-soft ring-1 ring-black/5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
                  <img
                    src={cloudinaryImg(cat.image_url, { width: 360, height: 450 })}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = imgFallback(`cat-${cat.slug}`);
                    }}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/0" />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="font-heading text-[13px] font-semibold leading-tight text-white sm:text-sm">
                      {cat.name}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[9.5px] leading-snug text-white/65 transition-colors group-hover:text-white/85 sm:line-clamp-2 sm:text-[10px]">
                      {cat.description}
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-white/75 transition-all duration-300 group-hover:gap-1.5 group-hover:text-white">
                      Shop <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function PromoSections({ promotions }: { promotions: Promotion[] }) {
  const seasonal = getSeasonalPromo();
  const main = promotions
    .filter((p) => p.position === "home-main")
    .slice(0, 2)
    .map((p, i) =>
      i === 0 ? { ...p, title: seasonal.title, subtitle: seasonal.subtitle, badge: seasonal.badge } : p,
    );
  const strip = promotions.find((p) => p.position === "home-strip");
  const stripTitle = strip ? strip.title.split("$80").join("¥80") : "";
  const stripSubtitle = strip ? strip.subtitle.split("$80").join("¥80") : "";

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      {main.length > 0 && (
        <div className="stagger-fade grid gap-5 md:grid-cols-2 sm:gap-6">
          {main.map((promo) => (
            <Link
              key={promo.id}
              href={promo.link_url}
              className="group relative flex h-72 overflow-hidden rounded-[1.75rem] bg-brand-text shadow-soft ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <img
                src={cloudinaryImg(promo.image_url, { width: 900, height: 480 })}
                alt={promo.title}
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = imgFallback(`promo-${promo.id}`);
                }}
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition-all duration-1000 group-hover:scale-[1.06] group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-text/92 via-brand-text/60 to-brand-text/5 transition-opacity duration-300" />
              <div className="relative flex max-w-xs flex-col justify-center gap-3 p-8">
                {promo.badge && <Badge tone="accent" className="w-fit shadow-sm shadow-black/20">{promo.badge}</Badge>}
                <h3 className="font-heading text-2xl font-bold leading-tight text-white sm:text-3xl">{promo.title}</h3>
                <p className="text-sm leading-relaxed text-white/75">{promo.subtitle}</p>
                <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-text shadow-lg transition-all duration-300 group-hover:gap-2.5 group-hover:bg-primary group-hover:text-white group-hover:shadow-primary/40">
                  Shop the Sale <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {strip && (
        <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-brand-soft/70 via-white to-brand-soft/50 px-6 py-5 shadow-soft transition-all duration-300 hover:border-primary/40 hover:shadow-md sm:mt-6 sm:flex-row sm:px-8 sm:py-6">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-md shadow-primary/30">
              <BadgePercent className="h-6 w-6" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-brand-text sm:text-lg">{stripTitle}</p>
              <p className="text-sm text-brand-text/60">{stripSubtitle}</p>
            </div>
          </div>
          <Link
            href={strip.link_url}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-lg hover:shadow-accent/35 sm:w-auto"
          >
            {strip.badge ? `Claim ${strip.badge}` : "Learn More"}
          </Link>
        </div>
      )}
    </section>
  );
}

const TRUST = [
  { icon: Truck, title: "Free Shipping", desc: "On all orders over ¥80" },
  { icon: RefreshCcw, title: "Easy Returns", desc: "30-day return policy" },
  { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected checkout" },
  { icon: Headphones, title: "24/7 Support", desc: "Dedicated help center" },
];

export function TrustSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState("");

  const join = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("loading");
    setError("");
    try {
      await subscribeToClub(email.trim());
      setStatus("done");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Could not join the club — please try again.");
    }
  };

  return (
    <section className="border-t border-gray-100 bg-gradient-to-b from-white to-brand-soft/30">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="stagger-fade grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="group flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:shadow-md group-hover:shadow-primary/25">
                <item.icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-heading text-sm font-bold text-brand-text">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-text via-brand-text to-brand-dark px-6 py-10 text-center shadow-lift ring-1 ring-black/10 sm:px-8 sm:py-12">
          <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
            Join the NCWU StyleHub Club
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-white/70">
            Subscribe for exclusive offers, early access to new drops and 10% off your first order.
          </p>
          {status === "done" ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 text-sm font-semibold text-white shadow-md ring-1 ring-white/20 backdrop-blur-sm">
              You&apos;re in! Check your inbox for your 10% welcome code.
            </p>
          ) : (
            <form onSubmit={join} className="mx-auto mt-7 w-full max-w-lg text-left">
              <div
                className={cn(
                  "flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-black/25 transition-all duration-200 sm:flex-row sm:items-center sm:rounded-full",
                  error
                    ? "ring-2 ring-red-300/70"
                    : "ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-accent/40",
                )}
              >
                <div className="relative flex min-w-0 flex-1 items-center">
                  <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-primary/60" aria-hidden />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Email address"
                    className="h-11 w-full rounded-full bg-transparent pl-11 pr-3 text-sm font-medium text-brand-text placeholder:font-normal placeholder:text-gray-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-6 text-sm font-semibold text-white shadow-md shadow-primary/25 transition-all duration-200 hover:brightness-105 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 sm:w-auto"
                >
                  {status === "loading" ? "Joining…" : "Subscribe"}
                  {status !== "loading" && <ArrowRight className="h-4 w-4" aria-hidden />}
                </button>
              </div>
            </form>
          )}
          {error && <p className="mt-3 text-xs font-medium text-red-200">{error}</p>}
        </div>
      </div>
    </section>
  );
}
