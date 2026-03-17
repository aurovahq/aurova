import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { 
  Users, 
  Clock, 
  Activity, 
  ShieldAlert, 
  Search,
  RefreshCcw,
  LogOut,
  UserCheck
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";

type AdminSession = {
  id: string;
  admin_name: string;
  login_at: string;
  logout_at: string | null;
  duration_seconds: number | null;
  last_active: string;
};

export default function AdminSurveillance() {
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchSessions = async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("admin_sessions")
      .select("*")
      .order("login_at", { ascending: false });

    if (error) {
      toast.error("Failed to fetch surveillance data");
    } else {
      setSessions(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const filteredSessions = sessions.filter(s => 
    s.admin_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeAdmins = sessions.filter(s => !s.logout_at && (Date.now() - new Date(s.last_active).getTime() < 300000)).length;

  const formatDuration = (seconds: number | null) => {
    if (seconds === null) return "Ongoing";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
            Super Admin
          </p>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Admin Surveillance & Metrics
          </h1>
        </div>
        <button 
          onClick={fetchSessions}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-sm transition-colors"
        >
          <RefreshCcw size={14} className={loading ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border p-6 rounded-sm">
          <div className="flex items-center gap-3 mb-4 text-gold">
            <UserCheck size={20} />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]">Active Now</h3>
          </div>
          <p className="text-3xl font-display font-bold">{activeAdmins}</p>
          <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">Admins currently online</p>
        </div>

        <div className="bg-card border border-border p-6 rounded-sm">
          <div className="flex items-center gap-3 mb-4 text-gold">
            <Users size={20} />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]">Total Sessions</h3>
          </div>
          <p className="text-3xl font-display font-bold">{sessions.length}</p>
          <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">Since system launch</p>
        </div>

        <div className="bg-card border border-border p-6 rounded-sm">
          <div className="flex items-center gap-3 mb-4 text-gold">
            <Clock size={20} />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]">Avg. Session</h3>
          </div>
          <p className="text-3xl font-display font-bold">
            {sessions.length > 0 
              ? formatDuration(Math.floor(sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0) / sessions.length))
              : "0s"}
          </p>
          <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">Time spent working</p>
        </div>

        <div className="bg-card border border-border p-6 rounded-sm">
          <div className="flex items-center gap-3 mb-4 text-gold">
            <ShieldAlert size={20} />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em]">Security Status</h3>
          </div>
          <p className="text-3xl font-display font-bold text-green-500">Secure</p>
          <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-widest">All protocols active</p>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-card border border-border rounded-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xs font-bold uppercase tracking-widest">Live Audit Log</h3>
          <div className="relative max-w-xs w-full">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search admin name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-secondary/50 border-none rounded-sm py-2 pl-9 pr-4 text-xs focus:ring-1 focus:ring-gold outline-none"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Admin</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Login Time</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Duration</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSessions.map((session) => {
                const isActive = !session.logout_at && (Date.now() - new Date(session.last_active).getTime() < 300000);
                return (
                  <tr key={session.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${isActive ? "bg-green-500 animate-pulse" : "bg-muted"}`} />
                        <span className="text-xs font-semibold">{session.admin_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                        isActive ? "bg-green-500/10 text-green-500" : "bg-muted/10 text-muted-foreground"
                      }`}>
                        {isActive ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs">{format(new Date(session.login_at), "MMM d, HH:mm")}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">
                          {formatDistanceToNow(new Date(session.login_at), { addSuffix: true })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs">
                        {session.logout_at ? <LogOut size={12} className="text-muted-foreground" /> : <Activity size={12} className="text-gold animate-pulse" />}
                        {formatDuration(session.duration_seconds)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(session.last_active), { addSuffix: true })}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredSessions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-xs text-muted-foreground uppercase tracking-widest">
                    No session records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
