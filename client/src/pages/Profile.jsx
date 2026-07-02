import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { keys, profileApi } from "../api/queries";
import { Button } from "../components/Button";
import { Field, inputClass } from "../components/Field";
import { LoadingState } from "../components/LoadingState";
import { ResumeUploadCard } from "../components/ResumeUploadCard";
import { formatDate } from "../utils/format";

export function Profile() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: keys.profile, queryFn: profileApi.get });
  const { data: historyData } = useQuery({ queryKey: keys.history, queryFn: profileApi.history });
  const profile = data?.profile;
  const mutation = useMutation({
    mutationFn: profileApi.updatePreferences,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.profile })
  });
  
  const deleteHistoryMutation = useMutation({
    mutationFn: profileApi.deleteHistory,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.history })
  });
  
  if (isLoading) return <LoadingState />;

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({
      roles: form.get("roles"),
      location: form.get("location"),
      workMode: form.get("workMode"),
      stipendRange: form.get("stipendRange")
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        <ResumeUploadCard profile={profile} />
        <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Profile Extract</h2>
          {["projects", "experience", "education"].map((key) => (
            <div key={key} className="mt-4">
              <h3 className="text-sm font-black capitalize">{key}</h3>
              <ul className="mt-2 space-y-1 text-sm text-ink/70">
                {(profile?.[key] || []).map((item) => <li key={item}>{item}</li>)}
                {!profile?.[key]?.length && <li>Nothing extracted yet.</li>}
              </ul>
            </div>
          ))}
        </section>
      </div>
      <div className="space-y-6">
        <form onSubmit={submit} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Preferences</h2>
          <div className="mt-4 space-y-4">
            <Field label="Roles"><input className={inputClass} name="roles" defaultValue={(profile?.preferences?.roles || []).join(", ")} /></Field>
            <Field label="Location"><input className={inputClass} name="location" defaultValue={profile?.preferences?.location || ""} /></Field>
            <Field label="Work mode"><input className={inputClass} name="workMode" defaultValue={profile?.preferences?.workMode || ""} /></Field>
            <Field label="Stipend range"><input className={inputClass} name="stipendRange" defaultValue={profile?.preferences?.stipendRange || ""} /></Field>
            <Button loading={mutation.isPending}>Save preferences</Button>
          </div>
        </form>
        <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Resume History</h2>
          <div className="mt-4 space-y-3">
            {(historyData?.history || []).map((item) => (
              <div key={item._id} className="rounded-md border border-ink/10 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-black">{item.label}</p>
                    <p className="text-xs text-ink/50">Replaced {formatDate(item.supersededAt)}</p>
                    <p className="mt-2 text-sm text-ink/60">{item.matchCount} matches, {item.highMatchCount} high match</p>
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete ${item.label}? This cannot be undone.`)) {
                        deleteHistoryMutation.mutate(item._id);
                      }
                    }}
                    className="rounded-md p-2 text-coral hover:bg-coral/10"
                    title="Delete this resume history"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            {!historyData?.history?.length && <p className="text-sm text-ink/60">No previous resumes archived.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
