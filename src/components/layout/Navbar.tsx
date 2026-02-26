import { Link, useLocation } from "react-router-dom";
import { Search, ShoppingBag, Heart, User, Menu, X, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "@/hooks/useCart";
import { useCurrency } from "@/providers/CurrencyProvider";
import { useAdminData } from "@/providers/AdminDataProvider";
import { useUser } from "@/providers/UserProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const navLinks = [
  { to: "/home", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/palettes", label: "Inspo" },
  { to: "/trends", label: "Trends" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { currency, setCurrency, availableCurrencies } = useCurrency();
  const { settings } = useAdminData();
  const { user, logout, isAuthenticated } = useUser();
  const { count } = useCart();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isAdmin = location.pathname.startsWith("/admin");
  const isLanding = location.pathname === "/";
  if (isAdmin || isLanding) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/10 backdrop-blur-sm border-b border-white/10">
      {/* White fade overlay for link visibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/40 to-transparent pointer-events-none" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Mobile menu */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Logo */}
          <Link to={(isAuthenticated || (globalThis?.localStorage?.getItem("aurova.guest") === "true")) ? "/home" : "/"} className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
            {settings.siteName.toUpperCase()}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium tracking-wide uppercase transition-colors hover:text-gold ${
                  location.pathname === link.to
                    ? "text-gold"
                    : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Country/Currency selector - desktop */}
            <div className="hidden sm:block">
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-8 w-auto gap-1.5 border-none bg-transparent px-2 text-xs font-medium text-muted-foreground hover:text-foreground focus:ring-0 focus:ring-offset-0">
                  <Globe size={14} />
                  <SelectValue>
                    {currency}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-popover z-[60]">
                  {availableCurrencies.map((code) => (
                    <SelectItem key={code} value={code} className="text-sm">
                      {code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-foreground hover:text-gold transition-colors"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
            <Link
              to="/wishlist"
              className="p-2 text-foreground hover:text-gold transition-colors hidden sm:block"
              aria-label="Wishlist"
            >
              <Heart size={18} />
            </Link>
            <Link to="/cart" className="p-2 text-foreground hover:text-gold transition-colors relative">
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gold text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-2 group relative">
                <button className="p-2 text-foreground hover:text-gold transition-colors flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gold/10 flex items-center justify-center text-[10px] font-bold text-gold border border-gold/20">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                </button>
                <div className="absolute top-full right-0 mt-1 w-40 bg-card border border-border rounded-sm shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
                  <div className="p-3 border-b border-border">
                    <p className="text-xs font-bold truncate">{user?.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <button 
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-sale hover:bg-secondary transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                className="p-2 text-foreground hover:text-gold transition-colors"
                aria-label="Account"
              >
                <User size={18} />
              </Link>
            )}

          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="pb-4 animate-fade-in">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products, inspo, trends..."
                className="w-full bg-secondary rounded-sm pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-gold"
                autoFocus
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="lg:hidden border-t border-border bg-background animate-slide-in">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-medium tracking-wide uppercase py-2 transition-colors hover:text-gold ${
                  location.pathname === link.to
                    ? "text-gold"
                    : "text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {isAuthenticated ? (
              <div className="pt-2 border-t border-border mt-2 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-xs font-bold text-gold border border-gold/20">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-bold">{user?.name}</p>
                    <p className="text-[10px] text-muted-foreground">{user?.email}</p>
                  </div>
                </div>
                <button 
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="w-full text-left py-2 text-xs font-bold uppercase tracking-widest text-sale"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium tracking-wide uppercase py-2 text-foreground"
              >
                Account
              </Link>
            )}

            <div className="pt-2 border-t border-border mt-2">
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-9 w-full text-xs font-medium text-muted-foreground border-border">
                  <Globe size={14} />
                  <SelectValue>
                    {currency}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-popover z-[60]">
                  {availableCurrencies.map((code) => (
                    <SelectItem key={code} value={code} className="text-sm">
                      {code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
