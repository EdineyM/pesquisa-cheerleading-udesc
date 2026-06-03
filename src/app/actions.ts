"use server";

import { headers } from "next/headers";
import { supabase } from "@/lib/supabase";
import type { SurveyPayload } from "@/lib/survey";
import { PRODUCTS } from "@/lib/products";

const VALID_SLUGS = new Set(PRODUCTS.map((p) => p.slug));

export interface SubmitResult {
  ok: boolean;
  error?: string;
}

export async function submitSurvey(payload: SurveyPayload): Promise<SubmitResult> {
  const { answers, respondent } = payload;

  if (!Array.isArray(answers) || answers.length === 0) {
    return { ok: false, error: "Nenhuma resposta recebida." };
  }

  for (const a of answers) {
    if (!VALID_SLUGS.has(a.product_slug)) {
      return { ok: false, error: `Produto inválido: ${a.product_slug}` };
    }
    if (!Number.isInteger(a.interest) || a.interest < 1 || a.interest > 5) {
      return { ok: false, error: `Interesse inválido para ${a.product_slug}` };
    }
  }

  const userAgent = (await headers()).get("user-agent") ?? null;

  const { error } = await supabase.rpc("submit_survey", {
    p_respondent: respondent,
    p_answers: answers,
    p_user_agent: userAgent,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
