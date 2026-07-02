import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { applicationApi, internshipApi, keys, matchApi } from "../api/queries";
import { Button } from "../components/Button";
import { LoadingState } from "../components/LoadingState";

export function InternshipExplorer() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("all");
  const { data, isLoading } = useQuery({ queryKey: keys.internships, queryFn: internshipApi.list });
  const matchMutation = useMutation({
    mutationFn: matchApi.generate,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.internships });
      qc.invalidateQueries({ queryKey: keys.matches });
    }
  });
  const applyMutation = useMutation({
    mutationFn: applicationApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.applications });
      qc.invalidateQueries({ queryKey: keys.notifications });
      qc.invalidateQueries({ queryKey: keys.analytics });
    }
  });
  const internships = useMemo(() => {
    const filtered = [...(data?.internships || [])]
      .filter((item) => {
        // Source filter
        if (source !== "all" && item.source !== source) return false;
        // Search filter (case-insensitive across title, company, description)
        const searchText = `${item.title} ${item.company} ${item.description}`.toLowerCase();
        return searchText.includes(search.toLowerCase());
      });
    
    // Sort by match score descending
    return filtered.sort((a, b) => (b.match?.score ?? -1) - (a.match?.score ?? -1));
  }, [data, search, source]);
  const sources = useMemo(() => {
    const allSources = (data?.internships || []).map((item) => item.source).filter(Boolean);
    return ["all", ...new Set(allSources)];
  }, [data]);
  if (isLoading) return <LoadingState />;

  function apply(item) {
    applyMutation.mutate({ internshipId: item._id, status: "APPLIED" });
    window.open(item.applyLink, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Internship Explorer</h1>
        <Button loading={matchMutation.isPending} onClick={() => matchMutation.mutate()}>Generate matches</Button>
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-ink/40" /><input className="w-full rounded-md border border-ink/10 bg-white py-2 pl-10 pr-3" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roles, companies, skills" /></div>
        <select className="rounded-md border border-ink/10 bg-white px-3 py-2" value={source} onChange={(e) => setSource(e.target.value)}>{sources.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {internships.map((item) => (
          <article key={item._id} className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-lg font-black">{item.title}</h2><p className="text-sm text-ink/60">{item.company} · {item.location}</p></div>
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
            <p className="mt-3 line-clamp-2 text-sm text-ink/60">{item.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">{(item.skillsRequired || []).map((skill) => <span key={skill} className="rounded-full bg-ink/10 px-2 py-1 text-xs font-bold">{skill}</span>)}</div>
            <div className="mt-4 flex gap-2">
              <Link className="inline-flex min-h-10 items-center justify-center rounded-md border border-ink/10 bg-white px-4 py-2 text-sm font-bold hover:bg-ink/5" to={`/internships/${item._id}`}>Details</Link>
              <Button onClick={() => apply(item)}><ExternalLink className="h-4 w-4" />Apply</Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
