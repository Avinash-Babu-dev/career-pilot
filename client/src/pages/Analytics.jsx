import { useQuery } from "@tanstack/react-query";
import { analyticsApi, keys } from "../api/queries";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";

export function Analytics() {
  const { data, isLoading } = useQuery({ queryKey: keys.analytics, queryFn: analyticsApi.get });
  if (isLoading) return <LoadingState />;
  const analytics = data?.analytics || {};
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Applications" value={analytics.totalApplications || 0} />
        <MetricCard label="Interview rate" value={`${analytics.interviewRate || 0}%`} />
        <MetricCard label="Offer rate" value={`${analytics.offerRate || 0}%`} />
        <MetricCard label="Match effect" value={analytics.matchScoreEffectiveness || 0} />
      </div>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Top-Performing Skills</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(analytics.topPerformingSkills || []).map((item) => <span key={item.skill} className="rounded-full bg-moss/10 px-3 py-1 text-sm font-black text-moss">{item.skill} · {item.count}</span>)}
          {!analytics.topPerformingSkills?.length && <p className="text-sm text-ink/60">No skill signal yet.</p>}
        </div>
      </section>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Recommendation</h2>
        <p className="mt-2 text-ink/70">{analytics.recommendationNote}</p>
      </section>
    </div>
  );
}
