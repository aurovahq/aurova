import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Palette, TrendingUp, Users, ShoppingBag, BookOpen, Quote, History, Sparkles } from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";

export default function Welcome() {
  const { settings } = useAdminData();
  const navigate = useNavigate();
  const enableGuest = () => {
    localStorage.setItem("aurova.guest", "true");
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      {/* Absolute Logo */}
      <div className="absolute top-0 left-0 w-full z-30 p-8 lg:p-12 pointer-events-none">
        <div className="container mx-auto px-4 flex justify-between items-center pointer-events-auto">
          <Link to="/" className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-white hover:text-gold transition-colors">
            {settings.siteName.toUpperCase()}
          </Link>
          <Link to="/auth" className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/70 hover:text-white transition-colors border-b border-white/20 pb-1">
            Member Access
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Elements with Darker Overlay for Readability */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-0 w-full h-full bg-black/50 z-10" />
          <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#FDFCFB] to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=2000" 
            alt="Soft Life Interior" 
            className="w-full h-full object-cover scale-105 animate-slow-zoom"
          />
        </div>

        <div className="container mx-auto px-4 relative z-20 text-center">
          <div className="max-w-4xl mx-auto space-y-10">
            <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-white/70 mb-4 block animate-fade-in">
              The Art of Living Well
            </span>
            <h1 className="text-6xl lg:text-8xl font-display font-bold text-white tracking-tight leading-none">
              Design is more than <br />
              <span className="text-gold italic font-serif">Aesthetics.</span>
            </h1>
            <p className="text-lg lg:text-xl text-white/90 font-medium max-w-2xl mx-auto leading-relaxed font-body">
              Step into a sanctuary of curated elegance. Discover the palettes, guides, and trends that define the soft-life experience.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
              <Link
                to="/auth"
                className="w-full sm:w-auto bg-white text-black px-12 py-5 rounded-sm text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-gold hover:text-white transition-all duration-500 shadow-2xl shadow-black/10"
              >
                Sign In / Sign Up <ArrowRight size={14} className="inline ml-2" />
              </Link>
              <button
                onClick={enableGuest}
                className="w-full sm:w-auto bg-black/10 backdrop-blur-xl text-white border border-white/30 px-12 py-5 rounded-sm text-[11px] font-bold uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all duration-500"
              >
                Continue as Guest
              </button>
            </div>
            <p className="text-[9px] text-white/60 uppercase tracking-[0.4em] font-bold">
              Premium access requires an account
            </p>
          </div>
        </div>

        {/* Elegant Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 text-white/40">
          <span className="text-[9px] uppercase tracking-[0.5em] font-bold vertical-text">Explore</span>
          <div className="w-[1px] h-16 bg-gradient-to-b from-white/40 to-transparent" />
        </div>
      </section>

      {/* Design Quote Section - Soft & Minimal */}
      <section className="py-32 bg-[#F9F7F5] border-y border-[#EAE6E1] relative overflow-hidden">
        <div className="container mx-auto px-4 text-center relative z-10">
          <blockquote className="max-w-5xl mx-auto">
            <p className="text-4xl lg:text-6xl font-display font-medium text-black/90 leading-tight italic">
              "Your home should be the antidote to the world outside."
            </p>
            <cite className="mt-12 block text-[11px] font-bold uppercase tracking-[0.5em] text-gold not-italic">
              — Aurova Philosophy
            </cite>
          </blockquote>
        </div>
      </section>

      {/* Features Grid - Soft Shadows & Elegant Tones */}
      <section className="py-32 container mx-auto px-4 bg-white">
        <div className="text-center mb-24">
          <span className="text-gold text-[10px] font-bold uppercase tracking-[0.4em] mb-4 block">Our Offering</span>
          <h2 className="text-4xl font-display font-bold uppercase tracking-tight text-black/90">Curated for the Sophisticated</h2>
          <div className="w-12 h-[1px] bg-gold/50 mx-auto mt-6" />
        </div>
        <div className="grid md:grid-cols-3 gap-16">
          <FeatureCard 
            icon={Palette}
            title="Champagne Palettes"
            description="Warm neutrals and soft metals. Expertly balanced palettes for spaces that breathe luxury."
          />
          <FeatureCard 
            icon={BookOpen}
            title="The Design Library"
            description="Exclusive digital guides and practical playbooks—from minimalist layering to historical restorations and modern fit-outs."
          />
          <FeatureCard 
            icon={Sparkles}
            title="Intelligence Reports"
            description="Real-time analysis as trends emerge across the design world, ensuring your spaces remain timelessly modern."
          />
        </div>
      </section>

      {/* Design History Section */}
      <section className="py-24 bg-secondary/20 relative">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800" 
                  alt="Modern Design" 
                  className="rounded-sm shadow-xl mt-12"
                />
                <img 
                  src="https://images.unsplash.com/photo-1538688598194-58e99ff4f9a2?auto=format&fit=crop&q=80&w=800" 
                  alt="Classic Design" 
                  className="rounded-sm shadow-xl"
                />
              </div>
            </div>
            <div className="flex-1 space-y-8 order-1 lg:order-2">
              <div className="flex items-center gap-3 text-gold">
                <History size={24} />
                <span className="text-xs font-bold uppercase tracking-[0.3em]">Our Philosophy</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-display font-bold text-foreground leading-tight">
                Rooted in <br />
                <span className="text-gold">Design History.</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                From the timeless symmetry of the Renaissance to the bold minimalism of the Bauhaus movement, we draw inspiration from the centuries of human creativity that defined the spaces we live in today.
              </p>
              <div className="space-y-4">
                <div className="p-4 border-l-2 border-gold bg-background shadow-sm">
                  <p className="text-sm font-bold text-foreground mb-1 italic">"Design is a plan for arranging elements in such a way as best to accomplish a particular purpose."</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">— Charles Eames</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="bg-background py-24 border-y border-border relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gold/[0.02] -skew-x-12 translate-x-1/2" />
        <div className="container mx-auto px-4 flex flex-col lg:flex-row items-center gap-16 relative z-10">
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-3 text-gold">
              <Sparkles size={24} />
              <span className="text-xs font-bold uppercase tracking-[0.3em]">Intelligence</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-display font-bold text-foreground leading-tight">
              A Home for <br />
              <span className="text-gold">Design Intelligence.</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              We believe great design should be accessible. Our platform brings together professional insights, community discussions, and a curated marketplace to help you build a home you love.
            </p>
            <ul className="space-y-4 pt-4">
              <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-foreground">
                <div className="w-2 h-2 rounded-full bg-gold" /> Personalized Recommendations
              </li>
              <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-foreground">
                <div className="w-2 h-2 rounded-full bg-gold" /> Early Access to New Collections
              </li>
              <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-foreground">
                <div className="w-2 h-2 rounded-full bg-gold" /> Expert Consultations & Support
              </li>
            </ul>
          </div>
          <div className="flex-1 relative group">
            <div className="absolute -inset-4 bg-gold/10 rounded-sm blur-2xl group-hover:bg-gold/20 transition-all duration-500" />
            <img 
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=1200" 
              alt="Community" 
              className="relative rounded-sm shadow-2xl border border-border transition-all duration-700"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 text-center container mx-auto px-4">
        <div className="max-w-4xl mx-auto space-y-10 p-16 border border-border rounded-sm bg-card relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold/5 blur-3xl rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="space-y-4 relative z-10">
            <h2 className="text-4xl lg:text-5xl font-display font-bold text-foreground uppercase tracking-tight leading-none">Ready to transform your spaces?</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Sign up for free and start your design journey today. Unlock exclusive guides and track your favorite palettes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 relative z-10">
            <Link
              to="/auth"
              className="w-full sm:w-auto bg-primary text-primary-foreground px-12 py-5 rounded-sm text-sm font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-all shadow-xl shadow-primary/10"
            >
              Join the community
            </Link>
            <button
              onClick={enableGuest}
              className="w-full sm:w-auto border border-border bg-background px-12 py-5 rounded-sm text-sm font-bold uppercase tracking-[0.2em] hover:bg-secondary transition-all"
            >
              Continue as Guest
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold relative z-10">
            * Sign-in required for checkout & purchases
          </p>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: any) {
  return (
    <div className="p-8 border border-border rounded-sm bg-card hover:border-gold/30 transition-all group shadow-sm hover:shadow-xl hover:-translate-y-1 duration-300">
      <div className="w-14 h-14 rounded-sm bg-secondary flex items-center justify-center text-gold mb-8 group-hover:bg-gold group-hover:text-white transition-all">
        <Icon size={28} />
      </div>
      <h3 className="text-xl font-display font-bold text-foreground mb-4 uppercase tracking-tight">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}
