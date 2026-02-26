import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, ArrowRight } from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";
import { toast } from "sonner";

const STORAGE_KEY = "aurova.admin.free";

export default function AdminAuth() {
  const { settings } = useAdminData();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const validEmail = (v: string) => /\S+@\S+\.\S+/.test(v);
  const strongPassword = (v: string) =>
    v.length >= 8 && /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validEmail(email)) {
      toast.error("Enter a valid email");
      return;
    }
    if (!isLogin) {
      if (!strongPassword(password)) {
        toast.error("Password must be 8+ chars with upper, lower, and number");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }
    } else {
      if (!password) {
        toast.error("Enter your password");
        return;
      }
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    localStorage.setItem(STORAGE_KEY, "true");
    setLoading(false);
    toast.success(isLogin ? "Admin access granted" : "Admin account created");
    navigate("/admin");
  };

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
          <h2 className="text-2xl font-display font-bold text-foreground mt-2">
            {isLogin ? "Sign in to Admin" : "Create Admin Access"}
          </h2>
          <p className="text-[11px] text-muted-foreground mt-2">
            Free access enabled. No credentials required for now.
          </p>
        </div>

        <div className="bg-card border border-border p-8 rounded-sm shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? "Enter your password" : "Set a strong password"}
                className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
              />
            </div>

            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
                />
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-primary text-primary-foreground py-3 rounded-sm text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? "Enter Admin Panel" : "Create Admin Access"}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-muted-foreground">
            {isLogin ? "Need to create access?" : "Already have access?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-gold font-bold hover:underline ml-1"
            >
              {isLogin ? "Create" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
