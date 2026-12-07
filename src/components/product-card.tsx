"use client";

import type { Product } from "@/lib/types";
import { cn, formatPrice, imgFallback, cloudinaryImg } from "@/lib/utils";
import { Check, Eye, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { Badge } from "./ui/badge";
import { StarRating } from "./star-rating";
import { useState } from "react";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { add } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [src, setSrc] = useState(cloudinaryImg(product.image_url, { width: 640, height: 800 }));
  const srcSet = product.image_url
    ? [320, 480, 640]
        .map((w) => `${cloudinaryImg(product.image_url, { width: w, height: Math.round(w * 1.25) })} ${w}w`)
        .join(", ")
    : undefined;

  const hasOptions = Boolean(product.variants?.length);
  const displayPrice = hasOptions
    ? Math.min(...product.variants.map((v) => v.price))
    : product.price;
  const compareAt =
    product.compare_at_price && product.compare_at_price > displayPrice
      ? product.compare_at_price
      : null;
  const discount = compareAt
    ? Math.round(((compareAt - displayPrice) / compareAt) * 100)
    : 0;
  const savings = compareAt ? compareAt - displayPrice : 0;
  const soldOut = product.stock <= 0;

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut) return;
    if (hasOptions) {
      router.push(`/product/${product.id}`);
      return;
    }
    add(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const ctaLabel = soldOut
    ? "Sold out"
    : added
      ? "Added to cart"
      : hasOptions
        ? "Choose options"
        : "Add to cart";

  return (
    <div
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-gray-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
        <Link
          href={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 block"
        >
          <img
            src={src}
            srcSet={srcSet}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
            alt={product.name}
            loading="lazy"
            onError={() => setSrc(imgFallback(`product-${product.id}`))}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 z-10 flex flex-col items-start gap-1 sm:left-3 sm:top-3">
          {discount > 0 && (
            <Badge tone="accent" className="px-2.5 py-0.5 text-[10px] tracking-wide">
              -{discount}%
            </Badge>
          )}
          {product.is_featured && (
            <Badge tone="gold" className="px-2.5 py-0.5 text-[10px] tracking-wide">
              Featured
            </Badge>
          )}
          {soldOut ? (
            <Badge tone="gray" className="px-2.5 py-0.5 text-[10px] tracking-wide">
              Sold out
            </Badge>
          ) : product.stock <= 5 ? (
            <Badge tone="red" className="px-2.5 py-0.5 text-[10px] tracking-wide">
              Only {product.stock} left
            </Badge>
          ) : null}
        </div>

        <Link
          href={`/product/${product.id}`}
          aria-label={`Open ${product.name}`}
          className="absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-brand-text shadow-md backdrop-blur-sm transition-all duration-300 hover:bg-white hover:text-primary sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          <Eye className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/shop?category=${product.category_slug}`}
            className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-primary/80 transition-colors hover:text-primary sm:text-[11px]"
          >
            {product.category_name}
          </Link>
          {savings > 0 && !hasOptions && (
            <span className="shrink-0 text-[10px] font-bold text-emerald-600">
              Save {formatPrice(savings)}
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.id}`}
          className="mt-1.5 line-clamp-2 min-h-[2.7em] font-heading text-[13.5px] font-semibold leading-snug text-brand-text transition-colors hover:text-primary sm:text-[15px]"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          {product.review_count > 0 ? (
            <>
              <StarRating value={product.avg_rating} size={12} />
              <span className="text-[11px] font-semibold text-gray-500">
                {product.avg_rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-gray-400">({product.review_count})</span>
            </>
          ) : (
            <span className="text-[11px] text-gray-400">No reviews yet</span>
          )}
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-1.5">
            {hasOptions && (
              <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
                From
              </span>
            )}
            <span className="font-heading text-lg font-bold text-brand-text sm:text-xl">
              {formatPrice(displayPrice)}
            </span>
            {compareAt && (
              <span className="text-[11px] text-gray-400 line-through sm:text-xs">
                {formatPrice(compareAt)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onAdd}
            disabled={soldOut}
            aria-label={
              soldOut
                ? `${product.name} is sold out`
                : added
                  ? `${product.name} added to cart`
                  : hasOptions
                    ? `Choose options for ${product.name}`
                    : `Add ${product.name} to cart`
            }
            className={cn(
              "mt-2.5 flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-white transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
              added ? "bg-emerald-600" : "bg-primary",
            )}
          >
            {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
