import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, Pin as Pinterest, Globe } from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";
import { useCurrency } from "@/providers/CurrencyProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Footer() {
  const { settings } = useAdminData();
  const { currency, setCurrency, availableCurrencies } = useCurrency();

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-border pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Logo & About */}
          <div className="space-y-6">
            <Link to="/" className="font-display text-2xl font-bold tracking-tight text-foreground">
              {settings.siteName.toUpperCase()}
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              {settings.siteDescription}
            </p>
            <div className="flex items-center gap-4">
              {settings.socialLinks.instagram && (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-gold hover:border-gold transition-colors">
                  <Instagram size={16} />
                </a>
              )}
              {settings.socialLinks.pinterest && (
                <a href={settings.socialLinks.pinterest} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-gold hover:border-gold transition-colors">
                  <Pinterest size={16} />
                </a>
              )}
              {settings.socialLinks.facebook && (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-gold hover:border-gold transition-colors">
                  <Facebook size={16} />
                </a>
              )}
              {settings.socialLinks.twitter && (
                <a href={settings.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-gold hover:border-gold transition-colors">
                  <Twitter size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-6">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link to="/shop" className="text-sm text-muted-foreground hover:text-gold transition-colors">Shop All</Link></li>
              <li><Link to="/palettes" className="text-sm text-muted-foreground hover:text-gold transition-colors">Inspo & Palettes</Link></li>
              <li><Link to="/trends" className="text-sm text-muted-foreground hover:text-gold transition-colors">Design Trends</Link></li>
              <li><Link to="/welcome" className="text-sm text-muted-foreground hover:text-gold transition-colors">Join Community</Link></li>
              <li><Link to="/cart" className="text-sm text-muted-foreground hover:text-gold transition-colors">My Cart</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-6">Support</h4>
            <ul className="space-y-3">
              <li><Link to="/faq" className="text-sm text-muted-foreground hover:text-gold transition-colors">FAQ</Link></li>
              <li><Link to="/shipping" className="text-sm text-muted-foreground hover:text-gold transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/privacy" className="text-sm text-muted-foreground hover:text-gold transition-colors">Privacy Policy</Link></li>
              <li><Link to="/contact" className="text-sm text-muted-foreground hover:text-gold transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Localization & Contact */}
          <div className="space-y-6">
            <h4 className="font-display font-bold uppercase tracking-wider text-sm mb-6">Localization</h4>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Currency</label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-full h-10 border-border bg-transparent hover:bg-black/5 transition-colors gap-2 text-xs font-bold uppercase tracking-widest px-3">
                    <Globe size={14} className="text-muted-foreground" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="start" className="bg-white border-border">
                    {availableCurrencies.map((code) => (
                      <SelectItem key={code} value={code} className="text-xs font-bold uppercase tracking-widest hover:bg-secondary focus:bg-secondary cursor-pointer">
                        {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 space-y-3">
                <div className="flex items-center gap-3 text-muted-foreground text-sm">
                  <Mail size={16} className="text-gold" />
                  <span>{settings.contactEmail}</span>
                </div>
                {settings.contactPhone && (
                  <div className="flex items-center gap-3 text-muted-foreground text-sm">
                    <Phone size={16} className="text-gold" />
                    <span>{settings.contactPhone}</span>
                  </div>
                )}
                <div className="flex items-start gap-3 text-muted-foreground text-sm">
                  <MapPin size={16} className="text-gold mt-1 shrink-0" />
                  <span>{settings.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {currentYear} {settings.siteName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6"></div>
        </div>
      </div>
    </footer>
  );
}
