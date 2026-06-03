"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DASH_COOKIE, expectedToken } from "./auth";

export async function login(formData: FormData) {
  const token = expectedToken();
  if (!token) redirect("/dashboard?error=config");

  const password = String(formData.get("password") ?? "");
  if (password !== process.env.DASHBOARD_PASSWORD) {
    redirect("/dashboard?error=bad");
  }

  (await cookies()).set(DASH_COOKIE, token!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/dashboard",
    maxAge: 60 * 60 * 8,
  });

  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).set(DASH_COOKIE, "", { path: "/dashboard", maxAge: 0 });
  redirect("/dashboard");
}
