import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  Megaphone,
  Palette,
  Settings,
  BarChart3,
  Users,
  ChevronLeft,
  Menu,
  Globe,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import { useCurrency } from "@/providers/CurrencyProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const navItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { to: "/admin/products", icon: Package, label: "Products" },
  { to: "/admin/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/admin/trends", icon: FileText, label: "Content" },
  { to: "/admin/design", icon: Palette, label: "Design" },
  { to: "/admin/ads", icon: Megaphone, label: "Ads" },
  { to: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/admin/users", icon: Users, label: "Users" },
  { to: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { currency, setCurrency, availableCurrencies } = useCurrency();

  const isActive = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const SidebarContent = () => (
    <nav className="flex flex-col gap-1 p-3">
      {navItems.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors ${
            isActive(item.to, item.exact)
              ? "bg-sidebar-accent text-sidebar-primary"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          }`}
        >
          <item.icon size={18} />
          {!collapsed && <span>{item.label}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border transition-all ${
          collapsed ? "w-16" : "w-56"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
          {!collapsed && (
            <Link to="/" className="font-display text-lg font-bold text-sidebar-foreground">
              AUROVA
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-sidebar-foreground hover:text-sidebar-primary transition-colors"
          >
            <ChevronLeft size={16} className={collapsed ? "rotate-180" : ""} />
          </button>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-foreground/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 h-full bg-sidebar animate-slide-in">
            <div className="flex items-center h-16 px-4 border-b border-sidebar-border">
              <Link to="/" className="font-display text-lg font-bold text-sidebar-foreground">
                AUROVA
              </Link>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-4 justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
            >
              <Menu size={20} />
            </button>
            <h1 className="font-display font-bold text-foreground">Admin Panel</h1>
          </div>

          <div className="flex items-center gap-4">
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="h-9 w-auto gap-2 border-border bg-secondary/50 px-3 text-xs font-bold uppercase tracking-widest hover:bg-secondary transition-colors">
                <Globe size={14} className="text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="bg-popover border-border">
                {availableCurrencies.map((code) => (
                  <SelectItem key={code} value={code} className="text-xs font-bold uppercase tracking-widest cursor-pointer">
                    {code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Link
              to="/"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-gold transition-colors"
            >
              View Site <ArrowRight size={14} />
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
