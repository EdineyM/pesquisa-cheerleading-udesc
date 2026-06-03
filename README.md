# Pesquisa Audaz Uniformes

Formulário de pesquisa de **interesse de compra** e **faixa de preço** para as 25 peças do catálogo da [Audaz Uniformes](https://audazuniformes.com/produtos/).

O respondente avalia os produtos em grupos de 4 (card a card, com a imagem real de cada peça): para cada item escolhe o nível de interesse (escala 1–5) e, quando o interesse é "Talvez" ou maior, indica quanto pagaria (faixa de preço relativa ao preço de referência do site).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Supabase** (Postgres) para persistência
- Imagens servidas direto do site da Audaz via `next/image`

## Rodando local

```bash
npm install
cp .env.example .env.local   # preencha as credenciais do Supabase
npm run dev                  # http://localhost:3000
```

### Variáveis de ambiente (`.env.local`)

| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable/anon key |

## Modelo de dados

Migrations aplicadas no projeto Supabase `audaz-pesquisa`:

- **`responses`** — uma linha por respondente (faixa etária, gênero, frequência de compra, e-mail opcional, user-agent).
- **`answers`** — uma linha por produto avaliado: `interest` (1–5), `price_band` (rótulo da faixa) e `price_min_cents`/`price_max_cents`. Interesse abaixo de "Talvez" grava `price_band = 'sem_interesse'`.
- **`product_stats`** (view) — agregado por produto: interesse médio, contagem de "compraria" e preço médio disposto a pagar.

### Segurança

- RLS habilitado em `responses` e `answers` com **deny-all** (sem policies públicas).
- Toda escrita passa pela função `submit_survey(jsonb, jsonb, text)` (`SECURITY DEFINER`), única superfície exposta ao role `anon`. Ela insere a resposta + respostas de forma atômica.
- A view `product_stats` é `security_invoker` e fora da API pública — leitura de resultados via SQL editor / service role.

## Vendo os resultados

No SQL editor do Supabase (ou via service role):

```sql
-- Ranking de interesse + preço médio por produto
select product_name, category, total_answers, avg_interest,
       count_would_buy, (avg_willing_price_cents / 100.0) as avg_willing_price
from product_stats
order by avg_interest desc;

-- Distribuição de faixas de preço de um produto
select price_band, count(*)
from answers
where product_slug = 'jersey-retro' and price_band <> 'sem_interesse'
group by price_band
order by min(price_min_cents);
```

## Editando o catálogo

Os produtos ficam em [`src/lib/products.ts`](src/lib/products.ts) (nome, categoria, preço de referência, imagem, link). As faixas de preço são geradas a partir do preço de referência em `getPriceBands()`.

## Deploy

Deploy na Vercel: configure as duas variáveis de ambiente no painel do projeto. O `next.config.ts` já libera o host de imagens `audazuniformes.com`.
