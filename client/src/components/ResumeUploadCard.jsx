import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { profileApi, keys } from "../api/queries";
import { Button } from "./Button";
import { ErrorBanner } from "./ErrorBanner";

export function ResumeUploadCard({ profile }) {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: profileApi.uploadResume,
    onSuccess: () => {
      [keys.profile, keys.history, keys.internships, keys.matches, keys.applications, keys.notifications, keys.analytics, keys.versions].forEach((queryKey) =>
        qc.invalidateQueries({ queryKey })
      );
    }
  });

  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <Upload className="h-5 w-5 text-moss" />
        <h2 className="text-xl font-black">Resume Source</h2>
      </div>
      <div className="mt-4 space-y-4">
        <ErrorBanner error={mutation.error?.response?.data?.message} />
        <input
          className="block w-full rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm"
          type="file"
          accept="application/pdf"
          onChange={(event) => event.target.files?.[0] && mutation.mutate(event.target.files[0])}
        />
        {mutation.data?.pipelineReset && (
          <div className="rounded-md bg-moss/10 p-3 space-y-1">
            <p className="text-sm font-bold text-moss">Pipeline reset — your resume was updated successfully.</p>
            <p className="text-sm text-moss/80">Please re-generate matches for your new resume.</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {(profile?.skills || []).map((skill) => <span key={skill} className="rounded-full bg-ink/10 px-3 py-1 text-xs font-black">{skill}</span>)}
        </div>
        {mutation.isPending && <Button loading>Parsing resume</Button>}
      </div>
    </section>
  );
}
