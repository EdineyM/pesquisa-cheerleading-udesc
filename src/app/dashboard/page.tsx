import { isAuthenticated } from "./auth";
import { fetchSurveyAnalytics } from "@/lib/analytics";
import { Dashboard } from "@/components/Dashboard";
import { DashboardLogin } from "@/components/DashboardLogin";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  if (!(await isAuthenticated())) {
    return <DashboardLogin error={error} />;
  }

  const data = await fetchSurveyAnalytics();
  return <Dashboard data={data} />;
}
