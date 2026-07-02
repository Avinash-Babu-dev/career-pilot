import { Bell, Briefcase, CheckCircle2, FileText, Gauge, Search, Sparkles, Target } from "lucide-react";

export function WorkflowGraph({ profile, internships = [], applications = [], notifications = [], resumeVersions = [] }) {
  const nodes = [
    {
      label: "Profile Agent",
      icon: FileText,
      active: Boolean(profile?.resumeText),
      description: "Parses resume, extracts skills"
    },
    {
      label: "Discovery Agent",
      icon: Search,
      active: Boolean(profile?.resumeText) && internships.length > 0,
      description: "Finds relevant internships"
    },
    {
      label: "Matching Agent",
      icon: Target,
      active: internships.some((i) => i.match),
      description: "Scores internship fit"
    },
    {
      label: "Skill-Gap Agent",
      icon: Sparkles,
      active: internships.some((i) => i.match?.missingSkills?.length > 0 || i.match?.matchedSkills?.length > 0),
      description: "Identifies skill gaps"
    },
    {
      label: "Preparation Agent",
      icon: CheckCircle2,
      active: resumeVersions.length > 0,
      description: "Tailors resume per job"
    },
    {
      label: "Tracker Agent",
      icon: Briefcase,
      active: applications.length > 0,
      description: "Tracks applications"
    },
    {
      label: "Feedback Agent",
      icon: Gauge,
      active: applications.some((a) => ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"].includes(a.status)),
      description: "Computes analytics"
    },
    {
      label: "Notification Agent",
      icon: Bell,
      active: notifications.length > 0,
      description: "Sends milestone alerts"
    }
  ];
  
  const activeCount = nodes.filter((node) => node.active).length;
  
  return (
    <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">Workflow Automation</h2>
        <span className="rounded-full bg-moss/10 px-3 py-1 text-sm font-black text-moss">
          {activeCount}/8 stages active
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {nodes.map(({ label, icon: Icon, active, description }) => (
          <div key={label} className="rounded-md border border-ink/10 p-4">
            <div className="flex items-center gap-3">
              <span className={active ? "text-moss" : "text-ink/35"}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-black">{label}</p>
                <p className={active ? "text-xs font-bold text-moss" : "text-xs font-bold text-ink/40"}>
                  {active ? "Active" : "Waiting"}
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-ink/60">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
