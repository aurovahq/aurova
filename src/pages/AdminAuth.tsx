import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight, Github, Chrome, Eye, EyeOff, Shield } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/providers/AdminDataProvider";
import { useUser } from "@/providers/UserProvider";
import { supabase } from "@/lib/supabaseClient";

export default function AdminAuth() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { settings } = useAdminData();
  const { isAdmin, isAuthenticated, loginAdmin } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
  });

  // If already admin, go to dashboard
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate("/admin");
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Submitting login for:", formData.name);
      const success = await loginAdmin(formData.name, formData.code);
      if (success) {
        toast.success("Access Granted. Welcome, " + formData.name);
        navigate("/admin");
      } else {
        toast.error("Invalid Admin Name or Security Code. Please check the console (F12) for details.");
      }
    } catch (error: any) {
      console.error("Login component error:", error);
      toast.error(error.message || "An error occurred during authentication");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-secondary/20">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-tight text-foreground inline-block mb-6">
            {settings.siteName.toUpperCase()}
          </Link>
          <div className="flex items-center justify-center gap-2 text-gold mb-2">
            <Shield size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">Admin Portal</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            Security Clearance
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Enter your admin name and unique security code to continue.
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-border p-8 rounded-sm shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <User size={12} /> Admin Name
              </label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your registered name"
                className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} /> Security Code
              </label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="Enter unique access code"
                  className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-foreground text-background py-3 rounded-sm text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
              ) : (
                <>
                  Verify Access
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Security Note */}
          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-[10px] text-muted-foreground leading-relaxed uppercase tracking-widest mb-4">
              Access is monitored. Every session is recorded for security audits.
            </p>
            <Link to="/auth" className="text-[10px] font-bold text-gold uppercase tracking-widest hover:underline">
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
