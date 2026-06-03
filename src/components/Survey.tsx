"use client";

import { useMemo, useState } from "react";
import {
  PRODUCTS,
  PRODUCT_GROUPS,
  PRICE_THRESHOLD,
  getPriceBands,
  type Product,
} from "@/lib/products";
import {
  AGE_RANGES,
  GENDERS,
  BUY_FREQ,
  type ProductAnswer,
  type Respondent,
} from "@/lib/survey";
import { submitSurvey } from "@/app/actions";
import { ProductCard, type CardValue } from "./ProductCard";

const GROUPS = PRODUCT_GROUPS;
type Phase = "intro" | "demo" | "products" | "review";

export function Survey() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [groupIndex, setGroupIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, CardValue>>({});
  const [demo, setDemo] = useState({ age_range: "", gender: "", buys_uniform_freq: "" });
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalGroups = GROUPS.length;
  const answeredCount = useMemo(
    () => Object.values(answers).filter((a) => a.interest != null).length,
    [answers],
  );
  const progress = Math.round((answeredCount / PRODUCTS.length) * 100);

  const setCard = (slug: string, value: CardValue) =>
    setAnswers((prev) => ({ ...prev, [slug]: value }));

  const groupComplete = (group: Product[]) =>
    group.every((p) => {
      const a = answers[p.slug];
      if (!a || a.interest == null) return false;
      if (a.interest >= PRICE_THRESHOLD && a.bandIndex == null) return false;
      return true;
    });

  const demoComplete = demo.age_range && demo.gender && demo.buys_uniform_freq;

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    const payloadAnswers: ProductAnswer[] = PRODUCTS.map((p) => {
      const a = answers[p.slug];
      const interest = a?.interest ?? 1;
      if (interest >= PRICE_THRESHOLD && a?.bandIndex != null) {
        const band = getPriceBands(p.referencePriceCents)[a.bandIndex];
        return {
          product_slug: p.slug,
          product_name: p.name,
          category: p.category,
          reference_price_cents: p.referencePriceCents,
          interest,
          price_band: band.label,
          price_min_cents: band.minCents,
          price_max_cents: band.maxCents,
        };
      }
      return {
        product_slug: p.slug,
        product_name: p.name,
        category: p.category,
        reference_price_cents: p.referencePriceCents,
        interest,
        price_band: "sem_interesse",
        price_min_cents: null,
        price_max_cents: null,
      };
    });

    const respondent: Respondent = { ...demo, email };
    const res = await submitSurvey({ respondent, answers: payloadAnswers });
    setSubmitting(false);
    if (res.ok) setSubmitted(true);
    else setError(res.error ?? "Erro ao enviar. Tente novamente.");
  }

  if (submitted) {
    return (
      <Shell>
        <div className="text-center py-16 animate-in">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold mb-2">Obrigado pela sua resposta!</h1>
          <p className="text-muted max-w-md mx-auto">
            Sua opinião ajuda a Audaz Uniformes a oferecer as peças certas pelo preço justo.
          </p>
        </div>
      </Shell>
    );
  }

  if (phase === "intro") {
    return (
      <Shell progress={0}>
        <div className="text-center py-10 animate-in">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            Pesquisa rápida
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-4">
            O que você compraria na <span className="text-accent">Audaz</span>?
          </h1>
          <p className="text-muted max-w-lg mx-auto mb-8">
            Mostramos {PRODUCTS.length} peças. Em cada uma, diga se compraria e quanto pagaria.
            Leva menos de 3 minutos e é anônimo.
          </p>
          <button
            type="button"
            onClick={() => setPhase("demo")}
            className="bg-accent hover:bg-accent-soft text-white font-semibold px-8 py-3 rounded-xl transition"
          >
            Começar
          </button>
        </div>
      </Shell>
    );
  }

  if (phase === "demo") {
    return (
      <Shell progress={5}>
        <div className="animate-in max-w-md mx-auto py-6">
          <h2 className="text-xl font-bold mb-1">Sobre você</h2>
          <p className="text-muted text-sm mb-6">Três perguntas rápidas antes de começar.</p>

          <ChoiceGroup
            label="Sua faixa de idade"
            options={[...AGE_RANGES]}
            value={demo.age_range}
            onChange={(v) => setDemo((d) => ({ ...d, age_range: v }))}
          />
          <ChoiceGroup
            label="Gênero"
            options={[...GENDERS]}
            value={demo.gender}
            onChange={(v) => setDemo((d) => ({ ...d, gender: v }))}
          />
          <ChoiceGroup
            label="Com que frequência você compra roupas personalizadas?"
            options={[...BUY_FREQ]}
            value={demo.buys_uniform_freq}
            onChange={(v) => setDemo((d) => ({ ...d, buys_uniform_freq: v }))}
          />

          <NavBar
            onBack={() => setPhase("intro")}
            onNext={() => setPhase("products")}
            nextDisabled={!demoComplete}
          />
        </div>
      </Shell>
    );
  }

  if (phase === "products") {
    const group = GROUPS[groupIndex];
    const complete = groupComplete(group);
    const isLast = groupIndex === totalGroups - 1;

    return (
      <Shell progress={progress}>
        <div className="animate-in py-2">
          <div className="mb-4">
            <h2 className="text-lg font-bold leading-tight">{group[0].category}</h2>
            <p className="text-sm text-muted">
              Categoria {groupIndex + 1} de {totalGroups} · {answeredCount}/{PRODUCTS.length} avaliados
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {group.map((p) => (
              <ProductCard
                key={p.slug}
                product={p}
                value={answers[p.slug] ?? {}}
                onChange={(v) => setCard(p.slug, v)}
              />
            ))}
          </div>

          <NavBar
            onBack={() =>
              groupIndex === 0 ? setPhase("demo") : setGroupIndex((i) => i - 1)
            }
            onNext={() => {
              if (isLast) setPhase("review");
              else setGroupIndex((i) => i + 1);
            }}
            nextDisabled={!complete}
            nextLabel={isLast ? "Revisar" : "Próximos"}
          />
        </div>
      </Shell>
    );
  }

  // review
  return (
    <Shell progress={100}>
      <div className="animate-in max-w-md mx-auto py-6">
        <h2 className="text-xl font-bold mb-1">Quase lá!</h2>
        <p className="text-muted text-sm mb-6">
          Você avaliou todas as {PRODUCTS.length} peças. Quer receber novidades e promoções? (opcional)
        </p>

        <label className="block text-sm font-medium mb-1.5" htmlFor="email">
          Seu e-mail (opcional)
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@email.com"
          className="w-full bg-surface-2 border border-border rounded-xl px-4 py-2.5 outline-none focus:border-accent transition mb-6"
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setPhase("products")}
            disabled={submitting}
            className="flex-1 border border-border rounded-xl px-5 py-3 font-medium hover:bg-surface-2 transition disabled:opacity-50"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 bg-accent hover:bg-accent-soft text-white font-semibold px-5 py-3 rounded-xl transition disabled:opacity-60"
          >
            {submitting ? "Enviando…" : "Enviar respostas"}
          </button>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children, progress }: { children: React.ReactNode; progress?: number }) {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 sm:py-10">
      <header className="flex items-center justify-between mb-6">
        <span className="font-bold tracking-tight text-lg">
          Audaz<span className="text-accent">.</span>
        </span>
        {progress != null && (
          <span className="text-xs text-muted">{progress}%</span>
        )}
      </header>
      {progress != null && (
        <div className="h-1.5 w-full bg-surface-2 rounded-full overflow-hidden mb-8">
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {children}
    </main>
  );
}

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mb-5">
      <p className="text-sm font-medium mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt)}
              className={`text-sm px-3.5 py-2 rounded-full border transition ${
                active
                  ? "border-accent bg-accent/15 ring-1 ring-accent"
                  : "border-border bg-surface-2 hover:border-accent-soft"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NavBar({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continuar",
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="flex gap-3 mt-8">
      <button
        type="button"
        onClick={onBack}
        className="border border-border rounded-xl px-5 py-3 font-medium hover:bg-surface-2 transition"
      >
        Voltar
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="flex-1 bg-accent hover:bg-accent-soft text-white font-semibold px-5 py-3 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {nextLabel}
      </button>
    </div>
  );
}
