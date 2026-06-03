import { getAdminClient } from "@/lib/supabase-admin";

export interface Kpis {
  total_responses: number;
  completed_responses: number;
  total_answers: number;
  avg_interest: number | null;
  high_interest_pct: number | null;
  email_capture: number;
  last_response_at: string | null;
}

export interface InterestBucket {
  interest: number;
  count: number;
}

export interface ProductStat {
  product_slug: string;
  product_name: string;
  category: string;
  reference_price_cents: number | null;
  responses: number;
  avg_interest: number;
  interested_pct: number;
  high_pct: number;
  top_band: string | null;
}

export interface CategoryStat {
  category: string;
  responses: number;
  respondents: number;
  avg_interest: number;
  high_pct: number;
}

export interface DemoItem {
  value: string;
  count: number;
}

export interface RecentResponse {
  id: string;
  created_at: string;
  age_range: string | null;
  gender: string | null;
  buys_uniform_freq: string | null;
  email: string | null;
  answers_count: number;
  avg_interest: number | null;
}

export interface SurveyAnalytics {
  kpis: Kpis;
  interest_distribution: InterestBucket[];
  products: ProductStat[];
  categories: CategoryStat[];
  demographics: { age: DemoItem[]; gender: DemoItem[]; freq: DemoItem[] };
  recent: RecentResponse[];
}

export async function fetchSurveyAnalytics(): Promise<SurveyAnalytics> {
  const { data, error } = await getAdminClient().rpc("get_survey_analytics");
  if (error) {
    throw new Error(`Falha ao carregar analytics: ${error.message}`);
  }
  return data as SurveyAnalytics;
}
