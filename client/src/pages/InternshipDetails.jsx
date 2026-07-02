import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { applicationApi, internshipApi, keys, materialApi, skillGapApi } from "../api/queries";
import { Button } from "../components/Button";
import { LoadingState } from "../components/LoadingState";

export function InternshipDetails() {
  const { id } = useParams();
  const qc = useQueryClient();
  const internshipsQuery = useQuery({ queryKey: keys.internships, queryFn: internshipApi.list });
  const versionsQuery = useQuery({ queryKey: keys.versions, queryFn: materialApi.list });
  
  const item = useMemo(() => 
    (internshipsQuery.data?.internships || []).find((internship) => String(internship._id) === String(id)), 
    [internshipsQuery.data, id]
  );
  
  const skillGapQuery = useQuery({ 
    queryKey: keys.skillGap(id), 
    queryFn: () => skillGapApi.get(id), 
    enabled: Boolean(item?.match),
    retry: false
  });
  
  const generateMutation = useMutation({
    mutationFn: () => materialApi.generate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.versions });
      qc.invalidateQueries({ queryKey: keys.applications });
    }
  });
  
  const approveMutation = useMutation({
    mutationFn: materialApi.approve,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.versions })
  });
  
  const applyMutation = useMutation({
    mutationFn: () => applicationApi.create({ internshipId: id, status: "APPLIED" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.applications });
      qc.invalidateQueries({ queryKey: keys.notifications });
      qc.invalidateQueries({ queryKey: keys.analytics });
    }
  });
  
  const version = useMemo(() => 
    (versionsQuery.data?.resumeVersions || []).find((entry) => String(entry.internshipId) === String(id)),
    [versionsQuery.data, id]
  );
  
  if (internshipsQuery.isLoading) return <LoadingState />;
  if (!item) return <p className="font-bold">Internship not found.</p>;

  function applyNow() {
    applyMutation.mutate();
    window.open(item.applyLink, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <section className="rounded-lg border border-ink/10 bg-white p-6 shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black">{item.title}</h1>
            <p className="mt-1 text-ink/60">{item.company} · {item.location} · {item.source}</p>
          </div>
          {item.match ? (
            <span className={`rounded-full px-3 py-1 text-sm font-black ${
              item.match.score >= 70 ? "bg-moss/10 text-moss" :
              item.match.score >= 40 ? "bg-yellow-100 text-yellow-700" :
              "bg-coral/10 text-coral"
            }`}>
              {item.match.score}%
            </span>
          ) : (
            <span className="rounded-full bg-ink/10 px-3 py-1 text-sm font-black text-ink/60">
              Unmatched
            </span>
          )}
        </div>
        <p className="mt-5 text-sm leading-6 text-ink/70">{item.description}</p>
        
        {/* Match Panel */}
        {item.match && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-md bg-moss/10 p-4">
              <h2 className="font-black text-moss">Matched Skills</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {(item.match.matchedSkills || []).map((skill) => (
                  <span key={skill} className="rounded-full bg-moss/20 px-2 py-1 text-xs font-bold text-moss">
                    {skill}
                  </span>
                ))}
                {!item.match.matchedSkills?.length && <p className="text-sm text-ink/60">None yet</p>}
              </div>
            </div>
            <div className="rounded-md bg-coral/10 p-4">
              <h2 className="font-black text-coral">Missing Skills</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {(item.match.missingSkills || []).map((skill) => (
                  <span key={skill} className="rounded-full bg-coral/20 px-2 py-1 text-xs font-bold text-coral">
                    {skill}
                  </span>
                ))}
                {!item.match.missingSkills?.length && <p className="text-sm text-ink/60">No listed gaps</p>}
              </div>
            </div>
          </div>
        )}
        <p className="mt-4 rounded-md bg-ink/5 p-4 text-sm font-semibold">
          {item.match?.reason || "Generate matches to see a personalized reason."}
        </p>
      </section>
      
      <aside className="space-y-6">
        {/* Skill Gap Panel */}
        <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Skill Gaps</h2>
          {!item.match && (
            <p className="mt-3 text-sm text-ink/60">Generate matches first.</p>
          )}
          {item.match && skillGapQuery.isLoading && (
            <p className="mt-3 text-sm text-ink/60">Loading skill gaps...</p>
          )}
          {item.match && skillGapQuery.data && (
            <div className="mt-3 space-y-3">
              {(skillGapQuery.data?.skillGap?.priorities || []).map((gap) => (
                <div key={gap.skill} className="rounded-md border border-ink/10 p-3">
                  <div className="flex items-center gap-2">
                    <p className="font-black">{gap.skill}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      gap.priority === "High" ? "bg-coral/10 text-coral" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {gap.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink/60">{gap.suggestedAction}</p>
                  <p className="mt-1 text-xs font-bold text-ink/50">{gap.miniProject}</p>
                </div>
              ))}
              {!skillGapQuery.data?.skillGap?.priorities?.length && (
                <p className="text-sm text-ink/60">No skill gaps identified.</p>
              )}
            </div>
          )}
        </section>
        
        {/* Resume Version Panel */}
        <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black">Resume Version</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button 
              loading={generateMutation.isPending} 
              onClick={() => generateMutation.mutate()}
            >
              Generate tailored resume
            </Button>
            {version && (
              <>
                <Button variant="secondary" onClick={() => materialApi.openPdf(version._id)}>
                  View PDF
                </Button>
                <Button 
                  variant="secondary" 
                  loading={approveMutation.isPending} 
                  onClick={() => approveMutation.mutate(version._id)}
                >
                  Approve
                </Button>
              </>
            )}
          </div>
          {version && (
            <div className="mt-4 space-y-3">
              <ul className="list-inside list-disc text-sm text-ink/65">
                {(version.changeSummary || []).map((line, idx) => <li key={idx}>{line}</li>)}
              </ul>
              <pre className="max-h-80 overflow-auto rounded-md bg-ink p-3 text-xs text-white scrollbar-thin">
                {version.content}
              </pre>
            </div>
          )}
          <Button 
            className="mt-4 w-full" 
            onClick={applyNow}
            loading={applyMutation.isPending}
          >
            <ExternalLink className="h-4 w-4" />
            Apply with updated resume
          </Button>
        </section>
      </aside>
    </div>
  );
}
