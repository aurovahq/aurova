import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight, Github, Chrome } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/providers/AdminDataProvider";
import { supabase } from "@/lib/supabaseClient";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const { settings } = useAdminData();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!supabase) {
        toast.error("Auth not configured");
        setLoading(false);
        return;
      }
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
        navigate("/home");
      } else {
        if (formData.password.length < 8) {
          toast.error("Password must be at least 8 characters");
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: { data: { name: formData.name } },
        });
        if (error) throw error;
        toast.success("Account created. Check your email to verify.");
        navigate("/auth");
      }
    } catch (err: any) {
      toast.error(err?.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-tight text-foreground inline-block mb-6">
            {settings.siteName.toUpperCase()}
          </Link>
          <h2 className="text-2xl font-display font-bold text-foreground">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            {isLogin 
              ? "Sign in to access your orders and saved palettes." 
              : "Join our community of design enthusiasts today."}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-border p-8 rounded-sm shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <User size={12} /> Full Name
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Mail size={12} /> Email Address
              </label>
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="hello@example.com"
                className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Lock size={12} /> Password
                </label>
                {isLogin && (
                  <button type="button" className="text-[10px] font-bold text-gold uppercase tracking-widest hover:underline">
                    Forgot?
                  </button>
                )}
              </div>
              <input
                required
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-secondary/50 rounded-sm px-4 py-2.5 text-sm border-none focus:ring-1 focus:ring-gold outline-none"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-primary text-primary-foreground py-3 rounded-sm text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign In" : "Create Account"}
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
              <span className="bg-card px-4 text-muted-foreground font-bold">Or continue with</span>
            </div>
          </div>

          {/* Social Auth */}
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 border border-border rounded-sm py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-secondary transition-colors">
              <Chrome size={14} /> Google
            </button>
            <button className="flex items-center justify-center gap-2 border border-border rounded-sm py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-secondary transition-colors">
              <Github size={14} /> Github
            </button>
          </div>
        </div>

        {/* Toggle Auth Mode */}
        <p className="text-center mt-8 text-sm text-muted-foreground">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-gold font-bold hover:underline ml-1"
          >
            {isLogin ? "Sign up now" : "Sign in instead"}
          </button>
        </p>
      </div>
    </div>
  );
}
