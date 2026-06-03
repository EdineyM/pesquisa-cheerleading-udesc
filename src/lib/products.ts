export type Category =
  | "Jerseys"
  | "Camisetas"
  | "Moletons e Jaquetas"
  | "Tops e Cropped"
  | "Bodies";

export interface Product {
  slug: string;
  name: string;
  category: Category;
  /** Preço de referência do site, em centavos. null = sem preço público. */
  referencePriceCents: number | null;
  image: string;
  url: string;
}

const SITE = "https://audazuniformes.com";
const UPLOADS = `${SITE}/wp-content/uploads`;

export const PRODUCTS: Product[] = [
  { slug: "camisa-baseball-personalizada", name: "Jersey MLB (Camisa Baseball)", category: "Jerseys", referencePriceCents: 9900, image: `${UPLOADS}/2023/10/jersey-mlb-baseball-personalizada-1.webp`, url: `${SITE}/produtopersonalizado/camisa-baseball-personalizada/` },
  { slug: "jersey-nfl-personalizada", name: "Jersey NFL (Fut. Americano)", category: "Jerseys", referencePriceCents: 8900, image: `${UPLOADS}/2023/10/jersey-nfl-personalizada-1.webp`, url: `${SITE}/produtopersonalizado/jersey-nfl-personalizada/` },
  { slug: "regata-basquete-personalizada", name: "Jersey NBA (Regata Basquete)", category: "Jerseys", referencePriceCents: 5900, image: `${UPLOADS}/2024/01/jersey-nba-baseball-personalizada-1.webp`, url: `${SITE}/produtopersonalizado/regata-basquete-personalizada/` },
  { slug: "camiseta-esportiva-pacote-essencial", name: "Camiseta Esportiva", category: "Camisetas", referencePriceCents: 5900, image: `${UPLOADS}/2023/11/camiseta-esportiva-personalizada-essencial-2.webp`, url: `${SITE}/produtopersonalizado/camiseta-esportiva-pacote-essencial/` },
  { slug: "camiseta-casual-algodao-personalizada", name: "Camiseta Casual", category: "Camisetas", referencePriceCents: 5900, image: `${UPLOADS}/2023/10/camiseta-casual-personalizada-miniatura.webp`, url: `${SITE}/produtopersonalizado/camiseta-casual-algodao-personalizada/` },
  { slug: "moletom-basico-personalizado", name: "Moletom Básico", category: "Moletons e Jaquetas", referencePriceCents: 12500, image: `${UPLOADS}/2023/10/moletom-basico-personalizado-miniatura.webp`, url: `${SITE}/produtopersonalizado/moletom-basico-personalizado/` },
  { slug: "moletom-canguru-personalizado", name: "Moletom Canguru", category: "Moletons e Jaquetas", referencePriceCents: 14500, image: `${UPLOADS}/2023/10/moletom-canguru-personalizado-miniatura.webp`, url: `${SITE}/produtopersonalizado/moletom-canguru-personalizado/` },
  { slug: "jaqueta-college-personalizada", name: "Jaqueta College", category: "Moletons e Jaquetas", referencePriceCents: 17500, image: `${UPLOADS}/2023/10/jaqueta-college-personalizada-miniatura.webp`, url: `${SITE}/produtopersonalizado/jaqueta-college-personalizada/` },
  { slug: "jaqueta-corta-vento-personalizada", name: "Jaqueta Corta Vento", category: "Moletons e Jaquetas", referencePriceCents: 15500, image: `${UPLOADS}/2023/10/jaqueta-corta-vento-personalizada-miniatura.webp`, url: `${SITE}/produtopersonalizado/jaqueta-corta-vento-personalizada/` },
  { slug: "regata-cropped", name: "Regata Cropped", category: "Tops e Cropped", referencePriceCents: 4900, image: `${UPLOADS}/2023/12/cropped-regata-personalizado-3-1.webp`, url: `${SITE}/produtopersonalizado/regata-cropped/` },
  { slug: "top-nadador", name: "Top Nadador", category: "Tops e Cropped", referencePriceCents: 4500, image: `${UPLOADS}/2023/10/top-nadador-personalizado-miniatura.webp`, url: `${SITE}/produtopersonalizado/top-nadador/` },
  { slug: "top-mula", name: "Top Mula", category: "Tops e Cropped", referencePriceCents: 4500, image: `${UPLOADS}/2023/12/top-mula-personalizado-1.webp`, url: `${SITE}/produtopersonalizado/top-mula/` },
  { slug: "body", name: "Body", category: "Bodies", referencePriceCents: 5900, image: `${UPLOADS}/2023/10/body-personalizado-1-1.webp`, url: `${SITE}/produtopersonalizado/body/` },
  { slug: "body-mula", name: "Body Mula", category: "Bodies", referencePriceCents: 5900, image: `${UPLOADS}/2023/12/body-mula-personalizado-2.webp`, url: `${SITE}/produtopersonalizado/body-mula/` },
];

/** Ordem dos steps da pesquisa. Cada step agrupa os produtos de uma categoria. */
export const CATEGORY_ORDER: Category[] = [
  "Jerseys",
  "Camisetas",
  "Moletons e Jaquetas",
  "Tops e Cropped",
  "Bodies",
];

export const PRODUCT_GROUPS: Product[][] = CATEGORY_ORDER.map((category) =>
  PRODUCTS.filter((p) => p.category === category),
);

export interface PriceBand {
  label: string;
  minCents: number;
  maxCents: number | null;
}

const roundTo5 = (reais: number) => Math.round(reais / 5) * 5;
const fmt = (reais: number) => `R$ ${reais}`;

/**
 * Faixas de preço relativas ao preço de referência do produto.
 * Sem referência (ex: Bandeira) cai num conjunto padrão de baixo valor.
 */
export function getPriceBands(referencePriceCents: number | null): PriceBand[] {
  const refReais = referencePriceCents ? referencePriceCents / 100 : 50;
  const a = roundTo5(refReais * 0.6);
  const b = roundTo5(refReais);
  const c = roundTo5(refReais * 1.4);
  const d = roundTo5(refReais * 1.9);

  return [
    { label: `Até ${fmt(a)}`, minCents: 0, maxCents: a * 100 },
    { label: `${fmt(a)} a ${fmt(b)}`, minCents: a * 100, maxCents: b * 100 },
    { label: `${fmt(b)} a ${fmt(c)}`, minCents: b * 100, maxCents: c * 100 },
    { label: `${fmt(c)} a ${fmt(d)}`, minCents: c * 100, maxCents: d * 100 },
    { label: `Mais de ${fmt(d)}`, minCents: d * 100, maxCents: null },
  ];
}

export const INTEREST_LEVELS = [
  { value: 1, label: "Não compraria", emoji: "🚫" },
  { value: 2, label: "Pouco provável", emoji: "🤔" },
  { value: 3, label: "Talvez", emoji: "😐" },
  { value: 4, label: "Provável", emoji: "🙂" },
  { value: 5, label: "Com certeza", emoji: "🤩" },
] as const;

/** Acima deste nível de interesse pedimos a faixa de preço. */
export const PRICE_THRESHOLD = 3;

export function formatPrice(cents: number | null): string {
  if (cents == null) return "Sob consulta";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}
