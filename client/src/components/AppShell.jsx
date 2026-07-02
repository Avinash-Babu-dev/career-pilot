import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BarChart3, Briefcase, FileText, LayoutDashboard, LogOut, Search, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { keys, notificationApi } from "../api/queries";
import { useAuthStore } from "../store/authStore";
import { formatDate, cx } from "../utils/format";

const nav = [
  ["Dashboard", "/", LayoutDashboard],
  ["Profile", "/profile", User],
  ["Internships", "/internships", Search],
  ["Tracker", "/tracker", Briefcase],
  ["Analytics", "/analytics", BarChart3]
];

export function AppShell() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const { data } = useQuery({ queryKey: keys.notifications, queryFn: notificationApi.list });
  const notifications = data?.notifications || [];
  const unread = notifications.filter((item) => !item.read).length;
  const readMutation = useMutation({
    mutationFn: notificationApi.read,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications })
  });

  useEffect(() => {
    function onPointer(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const linkClass = ({ isActive }) =>
    cx("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-black transition", isActive ? "bg-ink text-white" : "text-ink/70 hover:bg-ink/5");

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-r border-ink/10 bg-white px-4 py-6 lg:block">
        <div className="flex items-center gap-3 px-3 text-xl font-black">
          <FileText className="h-6 w-6 text-moss" />
          CareerPilot AI
        </div>
        <nav className="mt-8 space-y-2">
          {nav.map(([label, path, Icon]) => (
            <NavLink key={path} to={path} end={path === "/"} className={linkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="pb-20 lg:pb-0">
        <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase text-ink/45">Welcome back</p>
              <h1 className="text-lg font-black">{user?.name || "Student"}</h1>
            </div>
            <div className="relative flex items-center gap-2" ref={panelRef}>
              <button className="relative rounded-md border border-ink/10 bg-white p-2" onClick={() => setOpen((value) => !value)}>
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-coral px-1.5 text-xs font-black text-white">{unread}</span>}
              </button>
              {open && (
                <div className="absolute right-12 top-12 max-h-96 w-80 overflow-auto rounded-lg border border-ink/10 bg-white p-3 shadow-soft">
                  {notifications.length === 0 && <p className="p-3 text-sm text-ink/60">No notifications yet.</p>}
                  {notifications.map((item) => (
                    <button
                      key={item._id}
                      className={cx("block w-full rounded-md p-3 text-left hover:bg-ink/5", !item.read && "bg-moss/5")}
                      onClick={() => !item.read && readMutation.mutate(item._id)}
                    >
                      <p className="text-sm font-black">{item.title}</p>
                      <p className="text-sm text-ink/65">{item.message}</p>
                      <p className="mt-1 text-xs text-ink/40">{formatDate(item.createdAt)}</p>
                    </button>
                  ))}
                </div>
              )}
              <button
                className="rounded-md border border-ink/10 bg-white p-2"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-ink/10 bg-white lg:hidden">
        {nav.map(([label, path, Icon]) => (
          <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => cx("flex flex-col items-center gap-1 py-2 text-xs font-black", isActive ? "text-moss" : "text-ink/50")}>
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
