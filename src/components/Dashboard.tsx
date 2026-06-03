import { INTEREST_LEVELS, formatPrice } from "@/lib/products";
import type {
  SurveyAnalytics,
  ProductStat,
  CategoryStat,
  DemoItem,
  RecentResponse,
} from "@/lib/analytics";
import { logout } from "@/app/dashboard/actions";

const INTEREST_LABEL = new Map<number, (typeof INTEREST_LEVELS)[number]>(
  INTEREST_LEVELS.map((l) => [l.value, l]),
);

const numberFmt = new Intl.NumberFormat("pt-BR");
const dateFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const pct = (v: number | null) => (v == null ? "—" : `${v}%`);
const interest = (v: number | null) => (v == null ? "—" : v.toFixed(1));

export function Dashboard({ data }: { data: SurveyAnalytics }) {
  const { kpis } = data;
  const hasData = kpis.total_responses > 0;

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-10">
      <header className="flex items-center justify-between mb-8">
        <div>
          <span className="font-bold tracking-tight text-lg">
            Audaz<span className="text-accent">.</span>
          </span>
          <span className="text-muted text-sm ml-2">Painel de respostas</span>
        </div>
        <div className="flex items-center gap-4">
          {kpis.last_response_at && (
            <span className="text-xs text-muted hidden sm:inline">
              Última resposta {dateFmt.format(new Date(kpis.last_response_at))}
            </span>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="text-sm border border-border rounded-lg px-3 py-1.5 hover:bg-surface-2 transition"
            >
              Sair
            </button>
          </form>
        </div>
      </header>

      {!hasData ? (
        <EmptyState />
      ) : (
        <div className="space-y-10">
          <KpiRow data={data} />
          <ProductDemand products={data.products} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InterestDistribution data={data} />
            <CategoryRanking categories={data.categories} />
          </div>
          <Demographics demo={data.demographics} total={kpis.total_responses} />
          <RecentTable rows={data.recent} />
        </div>
      )}
    </main>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-24 border border-border rounded-2xl bg-surface">
      <div className="text-5xl mb-4">📭</div>
      <h2 className="text-xl font-bold mb-1">Nenhuma resposta ainda</h2>
      <p className="text-muted max-w-sm mx-auto">
        Quando a pesquisa começar a receber respostas, as análises aparecem aqui
        automaticamente.
      </p>
    </div>
  );
}

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-surface border border-border rounded-2xl p-5 ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-bold mb-4">{children}</h2>;
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
      <div
        className="h-full bg-accent rounded-full"
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}

function KpiRow({ data }: { data: SurveyAnalytics }) {
  const { kpis } = data;
  const items = [
    { label: "Respostas", value: numberFmt.format(kpis.total_responses) },
    { label: "Itens avaliados", value: numberFmt.format(kpis.total_answers) },
    { label: "Interesse médio", value: `${interest(kpis.avg_interest)} / 5` },
    { label: "Alto interesse", value: pct(kpis.high_interest_pct) },
    {
      label: "E-mails captados",
      value: numberFmt.format(kpis.email_capture),
      hint:
        kpis.total_responses > 0
          ? `${Math.round((kpis.email_capture / kpis.total_responses) * 100)}% das respostas`
          : undefined,
    },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {items.map((it) => (
        <Card key={it.label}>
          <p className="text-xs uppercase tracking-wide text-muted mb-1">
            {it.label}
          </p>
          <p className="text-2xl font-bold">{it.value}</p>
          {it.hint && <p className="text-xs text-muted mt-1">{it.hint}</p>}
        </Card>
      ))}
    </div>
  );
}

function ProductDemand({ products }: { products: ProductStat[] }) {
  return (
    <Card>
      <SectionTitle>Demanda por produto</SectionTitle>
      <p className="text-sm text-muted mb-4 -mt-2">
        Ordenado por interesse médio. Faixa = preço mais escolhido entre quem
        demonstrou interesse.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted border-b border-border">
              <th className="font-medium py-2 pr-3">#</th>
              <th className="font-medium py-2 pr-3">Produto</th>
              <th className="font-medium py-2 pr-3 hidden sm:table-cell">
                Categoria
              </th>
              <th className="font-medium py-2 pr-3 w-40">Interesse médio</th>
              <th className="font-medium py-2 pr-3 text-right">Interessados</th>
              <th className="font-medium py-2 pr-3 text-right hidden md:table-cell">
                Alto
              </th>
              <th className="font-medium py-2 pr-3 hidden lg:table-cell">
                Faixa preferida
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.product_slug} className="border-b border-border/50">
                <td className="py-2.5 pr-3 text-muted tabular-nums">{i + 1}</td>
                <td className="py-2.5 pr-3 font-medium">
                  {p.product_name}
                  {p.reference_price_cents != null && (
                    <span className="text-muted font-normal">
                      {" "}
                      · {formatPrice(p.reference_price_cents)}
                    </span>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-muted hidden sm:table-cell">
                  {p.category}
                </td>
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    <Bar pct={(p.avg_interest / 5) * 100} />
                    <span className="tabular-nums text-muted w-8 text-right">
                      {p.avg_interest.toFixed(1)}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums">
                  {pct(p.interested_pct)}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums hidden md:table-cell">
                  {pct(p.high_pct)}
                </td>
                <td className="py-2.5 pr-3 text-muted hidden lg:table-cell">
                  {p.top_band ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function InterestDistribution({ data }: { data: SurveyAnalytics }) {
  const total = data.kpis.total_answers || 1;
  return (
    <Card>
      <SectionTitle>Distribuição de interesse</SectionTitle>
      <div className="space-y-3">
        {[...data.interest_distribution]
          .sort((a, b) => b.interest - a.interest)
          .map((b) => {
            const level = INTEREST_LABEL.get(b.interest);
            const share = (b.count / total) * 100;
            return (
              <div key={b.interest} className="flex items-center gap-3">
                <span className="w-36 text-sm shrink-0">
                  {level?.emoji} {level?.label ?? b.interest}
                </span>
                <Bar pct={share} />
                <span className="w-16 text-right text-sm text-muted tabular-nums">
                  {numberFmt.format(b.count)} ({Math.round(share)}%)
                </span>
              </div>
            );
          })}
      </div>
    </Card>
  );
}

function CategoryRanking({ categories }: { categories: CategoryStat[] }) {
  return (
    <Card>
      <SectionTitle>Categorias por interesse</SectionTitle>
      <div className="space-y-3">
        {categories.map((c) => (
          <div key={c.category} className="flex items-center gap-3">
            <span className="w-36 text-sm shrink-0 truncate" title={c.category}>
              {c.category}
            </span>
            <Bar pct={(c.avg_interest / 5) * 100} />
            <span className="w-10 text-right text-sm text-muted tabular-nums">
              {c.avg_interest.toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DemoColumn({ title, items }: { title: string; items: DemoItem[] }) {
  const total = items.reduce((s, i) => s + i.count, 0) || 1;
  return (
    <div>
      <p className="text-sm font-semibold mb-3">{title}</p>
      <div className="space-y-2.5">
        {items.map((it) => {
          const share = (it.count / total) * 100;
          return (
            <div key={it.value} className="flex items-center gap-3">
              <span className="w-32 text-sm shrink-0 truncate" title={it.value}>
                {it.value}
              </span>
              <Bar pct={share} />
              <span className="w-12 text-right text-xs text-muted tabular-nums">
                {Math.round(share)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Demographics({
  demo,
  total,
}: {
  demo: SurveyAnalytics["demographics"];
  total: number;
}) {
  return (
    <Card>
      <SectionTitle>Perfil dos respondentes</SectionTitle>
      <p className="text-sm text-muted mb-5 -mt-2">
        Base: {numberFmt.format(total)} respostas.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        <DemoColumn title="Faixa de idade" items={demo.age} />
        <DemoColumn title="Gênero" items={demo.gender} />
        <DemoColumn title="Frequência de compra" items={demo.freq} />
      </div>
    </Card>
  );
}

function RecentTable({ rows }: { rows: RecentResponse[] }) {
  return (
    <Card>
      <SectionTitle>Respostas recentes</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted border-b border-border">
              <th className="font-medium py-2 pr-3">Quando</th>
              <th className="font-medium py-2 pr-3">Idade</th>
              <th className="font-medium py-2 pr-3 hidden sm:table-cell">
                Gênero
              </th>
              <th className="font-medium py-2 pr-3 hidden md:table-cell">
                Frequência
              </th>
              <th className="font-medium py-2 pr-3">E-mail</th>
              <th className="font-medium py-2 pr-3 text-right">Interesse</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/50">
                <td className="py-2.5 pr-3 text-muted whitespace-nowrap">
                  {dateFmt.format(new Date(r.created_at))}
                </td>
                <td className="py-2.5 pr-3">{r.age_range ?? "—"}</td>
                <td className="py-2.5 pr-3 hidden sm:table-cell">
                  {r.gender ?? "—"}
                </td>
                <td className="py-2.5 pr-3 text-muted hidden md:table-cell">
                  {r.buys_uniform_freq ?? "—"}
                </td>
                <td className="py-2.5 pr-3">
                  {r.email ? (
                    <span>{r.email}</span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums">
                  {interest(r.avg_interest)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
