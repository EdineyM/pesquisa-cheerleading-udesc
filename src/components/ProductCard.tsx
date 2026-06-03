"use client";

import Image from "next/image";
import {
  type Product,
  INTEREST_LEVELS,
  PRICE_THRESHOLD,
  getPriceBands,
  formatPrice,
} from "@/lib/products";

export interface CardValue {
  interest?: number;
  bandIndex?: number;
}

interface Props {
  product: Product;
  value: CardValue;
  onChange: (next: CardValue) => void;
}

export function ProductCard({ product, value, onChange }: Props) {
  const bands = getPriceBands(product.referencePriceCents);
  const showPrice = value.interest != null && value.interest >= PRICE_THRESHOLD;

  return (
    <div className="rounded-2xl border border-border bg-surface overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-surface-2">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, 280px"
          className="object-cover"
        />
        <span className="absolute top-2 left-2 text-[11px] font-medium uppercase tracking-wide bg-black/60 text-white px-2 py-1 rounded-full backdrop-blur">
          {product.category}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="font-semibold leading-tight">{product.name}</h3>
          <p className="text-sm text-muted">
            {product.referencePriceCents
              ? `Preço no site: ${formatPrice(product.referencePriceCents)}`
              : "Preço sob consulta"}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-muted mb-1.5">Você compraria?</p>
          <div className="grid grid-cols-5 gap-1">
            {INTEREST_LEVELS.map((level) => {
              const active = value.interest === level.value;
              return (
                <button
                  key={level.value}
                  type="button"
                  title={level.label}
                  aria-pressed={active}
                  onClick={() =>
                    onChange({
                      interest: level.value,
                      bandIndex: level.value >= PRICE_THRESHOLD ? value.bandIndex : undefined,
                    })
                  }
                  className={`flex flex-col items-center gap-0.5 py-1.5 rounded-lg border text-lg transition ${
                    active
                      ? "border-accent bg-accent/15 ring-1 ring-accent"
                      : "border-border bg-surface-2 hover:border-accent-soft"
                  }`}
                >
                  <span>{level.emoji}</span>
                </button>
              );
            })}
          </div>
          {value.interest != null && (
            <p className="text-[11px] text-muted mt-1 text-center">
              {INTEREST_LEVELS.find((l) => l.value === value.interest)?.label}
            </p>
          )}
        </div>

        {showPrice && (
          <div className="animate-in">
            <p className="text-xs font-medium text-muted mb-1.5">Quanto você pagaria?</p>
            <div className="flex flex-col gap-1">
              {bands.map((band, i) => {
                const active = value.bandIndex === i;
                return (
                  <button
                    key={band.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ ...value, bandIndex: i })}
                    className={`text-sm text-left px-3 py-1.5 rounded-lg border transition ${
                      active
                        ? "border-accent bg-accent/15 ring-1 ring-accent"
                        : "border-border bg-surface-2 hover:border-accent-soft"
                    }`}
                  >
                    {band.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
