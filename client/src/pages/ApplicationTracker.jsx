import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { applicationApi, keys } from "../api/queries";
import { Button } from "../components/Button";
import { LoadingState } from "../components/LoadingState";
import { StatusPill } from "../components/StatusPill";
import { formatDate } from "../utils/format";

const statuses = ["SAVED", "PREPARING", "APPLIED", "INTERVIEW", "OFFER", "REJECTED"];

export function ApplicationTracker() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: keys.applications, queryFn: applicationApi.list });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: keys.applications });
    qc.invalidateQueries({ queryKey: keys.notifications });
    qc.invalidateQueries({ queryKey: keys.analytics });
  };
  const update = useMutation({ mutationFn: ({ id, data }) => applicationApi.update(id, data), onSuccess: refresh });
  const remove = useMutation({ mutationFn: applicationApi.remove, onSuccess: refresh });
  if (isLoading) return <LoadingState />;
  const apps = data?.applications || [];

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black">Application Tracker</h1>
      <div className="grid gap-4 xl:grid-cols-6">
        {statuses.map((status) => (
          <section key={status} className="min-h-56 rounded-lg border border-ink/10 bg-white p-3 shadow-soft">
            <div className="mb-3 flex items-center justify-between"><StatusPill status={status} /><span className="text-xs font-black text-ink/40">{apps.filter((app) => app.status === status).length}</span></div>
            <div className="space-y-3">
              {apps.filter((app) => app.status === status).map((app) => (
                <form
                  key={app._id}
                  className="rounded-md border border-ink/10 p-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    update.mutate({ id: app._id, data: { status: form.get("status"), nextActionDate: form.get("nextActionDate"), notes: form.get("notes") } });
                  }}
                >
                  <p className="font-black">{app.internship?.title}</p>
                  <p className="text-xs text-ink/50">{app.internship?.company} · applied {formatDate(app.appliedAt)}</p>
                  <select name="status" defaultValue={app.status} className="mt-3 w-full rounded-md border border-ink/10 px-2 py-1 text-sm">{statuses.map((item) => <option key={item}>{item}</option>)}</select>
                  <input name="nextActionDate" type="date" defaultValue={app.nextActionDate?.slice?.(0, 10) || ""} className="mt-2 w-full rounded-md border border-ink/10 px-2 py-1 text-sm" />
                  <textarea name="notes" defaultValue={app.notes} rows="3" className="mt-2 w-full rounded-md border border-ink/10 px-2 py-1 text-sm" />
                  <div className="mt-2 flex gap-2">
                    <Button className="flex-1" loading={update.isPending}>Save</Button>
                    <Button type="button" variant="danger" onClick={() => window.confirm("Delete this application?") && remove.mutate(app._id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </form>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
