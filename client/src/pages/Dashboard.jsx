import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { analyticsApi, applicationApi, internshipApi, keys, matchApi, materialApi, notificationApi, profileApi } from "../api/queries";
import { Button } from "../components/Button";
import { LoadingState } from "../components/LoadingState";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";
import { WorkflowGraph } from "../components/WorkflowGraph";

export function Dashboard() {
  const qc = useQueryClient();
  const autoSynced = useRef(false);
  const profile = useQuery({ queryKey: keys.profile, queryFn: profileApi.get });
  const internships = useQuery({ queryKey: keys.internships, queryFn: internshipApi.list });
  const applications = useQuery({ queryKey: keys.applications, queryFn: applicationApi.list });
  const notifications = useQuery({ queryKey: keys.notifications, queryFn: notificationApi.list });
  const analytics = useQuery({ queryKey: keys.analytics, queryFn: analyticsApi.get });
  const versions = useQuery({ queryKey: keys.versions, queryFn: materialApi.list });
  const syncMutation = useMutation({
    mutationFn: internshipApi.sync,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.internships })
  });
  const matchMutation = useMutation({
    mutationFn: matchApi.generate,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.internships });
      qc.invalidateQueries({ queryKey: keys.matches });
      qc.invalidateQueries({ queryKey: keys.analytics });
    }
  });

  useEffect(() => {
    const hasResume = Boolean(profile.data?.profile?.resumeText);
    const hasInternships = Boolean(internships.data?.internships?.length);
    if (hasResume && !hasInternships && !internships.isLoading && !syncMutation.isPending && !autoSynced.current) {
      autoSynced.current = true;
      syncMutation.mutate();
    }
  }, [profile.data, internships.data, internships.isLoading, syncMutation]);

  if (profile.isLoading || internships.isLoading) return <LoadingState />;
  const ranked = [...(internships.data?.internships || [])].sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0)).slice(0, 4);
  const metrics = analytics.data?.analytics;
  const hasInternships = ranked.length > 0;

  return (
    <div className="space-y-6">
      <WorkflowGraph
        profile={profile.data?.profile}
        internships={internships.data?.internships || []}
        applications={applications.data?.applications || []}
        notifications={notifications.data?.notifications || []}
        resumeVersions={versions.data?.resumeVersions || []}
      />
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Applications" value={metrics?.totalApplications ?? 0} />
        <MetricCard label="Interview rate" value={`${metrics?.interviewRate ?? 0}%`} />
        <MetricCard label="Offer rate" value={`${metrics?.offerRate ?? 0}%`} />
        <MetricCard label="Match effect" value={metrics?.matchScoreEffectiveness ?? 0} />
      </div>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black">Ranked Opportunities</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" loading={syncMutation.isPending} onClick={() => syncMutation.mutate()}>Sync discovery</Button>
            <Button loading={matchMutation.isPending} disabled={!hasInternships} onClick={() => matchMutation.mutate()}>Generate matches</Button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {ranked.map((item) => (
            <Link key={item._id} to={`/internships/${item._id}`} className="rounded-md border border-ink/10 p-4 hover:bg-ink/5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-black">{item.title}</p><p className="text-sm text-ink/60">{item.company}</p></div>
                <span className="rounded-full bg-moss/10 px-3 py-1 text-sm font-black text-moss">{item.match?.score ?? "New"}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-ink/60">{item.description}</p>
            </Link>
          ))}
          {!ranked.length && <p className="text-sm font-semibold text-ink/60">Discovery is starting from your current resume.</p>}
        </div>
      </section>
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black">Tracker Preview</h2>
        <div className="mt-4 space-y-2">
          {(applications.data?.applications || []).slice(0, 5).map((app) => (
            <div key={app._id} className="flex items-center justify-between rounded-md border border-ink/10 p-3">
              <span className="font-bold">{app.internship?.title}</span>
              <StatusPill status={app.status} />
            </div>
          ))}
          {!applications.data?.applications?.length && <p className="text-sm text-ink/60">No tracked applications yet.</p>}
        </div>
      </section>
    </div>
  );
}
