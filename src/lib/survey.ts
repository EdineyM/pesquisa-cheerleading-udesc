export interface ProductAnswer {
  product_slug: string;
  product_name: string;
  category: string;
  reference_price_cents: number | null;
  interest: number;
  price_band: string;
  price_min_cents: number | null;
  price_max_cents: number | null;
}

export interface Respondent {
  age_range: string;
  gender: string;
  buys_uniform_freq: string;
  email: string;
}

export interface SurveyPayload {
  respondent: Respondent;
  answers: ProductAnswer[];
}

export const AGE_RANGES = ["até 17", "18–24", "25–34", "35–44", "45–54", "55+"] as const;
export const GENDERS = ["Feminino", "Masculino", "Outro", "Prefiro não dizer"] as const;
export const BUY_FREQ = [
  "Nunca comprei",
  "1x por ano",
  "Algumas vezes por ano",
  "Mensalmente",
  "Para um time/grupo",
] as const;
