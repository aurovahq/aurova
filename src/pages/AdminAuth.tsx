import { Link } from "react-router-dom";
import { Shield, ArrowRight } from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";

export default function AdminAuth() {
  const { settings } = useAdminData();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-display text-3xl font-bold tracking-tight text-foreground inline-block mb-4">
            {settings.siteName.toUpperCase()}
          </Link>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Shield size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Admin Access</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground mt-2">Restricted Area</h2>
          <p className="text-[11px] text-muted-foreground mt-2">Admin panel requires a verified admin account.</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-sm shadow-sm text-center">
          <p className="text-sm text-muted-foreground mb-6">
            Please sign in with your admin-enabled account to continue.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-sm text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all"
          >
            Go to Sign In <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
