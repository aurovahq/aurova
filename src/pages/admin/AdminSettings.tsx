import { useState } from "react";
import { useAdminData, type SiteSettings } from "@/providers/AdminDataProvider";
import { toast } from "sonner";
import { Save, Globe, Mail, Phone, MapPin, Share2, TrendingUp, Plus, Trash2 } from "lucide-react";

export default function AdminSettings() {
  const { settings, updateSettings, fileToDataUrl } = useAdminData();
  const [draft, setDraft] = useState<SiteSettings>({ ...settings });
  const [newCurrencyCode, setNewCurrencyCode] = useState("");
  const [newCurrencyRate, setNewCurrencyRate] = useState("");

  const handleSave = () => {
    updateSettings(draft);
    toast.success("Settings saved successfully");
  };

  const addCurrency = () => {
    if (!newCurrencyCode || !newCurrencyRate) return toast.error("Both code and rate are required");
    const code = newCurrencyCode.toUpperCase();
    const rate = parseFloat(newCurrencyRate);
    if (isNaN(rate)) return toast.error("Invalid rate");

    setDraft({
      ...draft,
      exchangeRates: {
        ...draft.exchangeRates,
        [code]: rate
      }
    });
    setNewCurrencyCode("");
    setNewCurrencyRate("");
  };

  const removeCurrency = (code: string) => {
    if (code === "USD") return toast.error("Cannot remove base currency (USD)");
    const nextRates = { ...draft.exchangeRates };
    delete nextRates[code];
    setDraft({ ...draft, exchangeRates: nextRates });
  };

  return (
    <div className="max-w-4xl space-y-12 pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Site Settings</h2>
          <p className="text-sm text-muted-foreground">Manage your storefront identity, currency and contact information</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 text-sm font-semibold rounded-sm hover:opacity-90 transition-opacity"
        >
          <Save size={16} /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-foreground">Currency & Localization</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Configure the currencies available to your customers and set their exchange rates relative to USD.
          </p>
        </div>
        <div className="md:col-span-2 space-y-6">
          <div className="grid gap-4 p-6 border border-border rounded-sm bg-secondary/20">
            <div className="grid gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Default Store Currency</label>
              <select 
                value={draft.defaultCurrency} 
                onChange={(e) => setDraft({...draft, defaultCurrency: e.target.value})}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm border-none focus:ring-1 focus:ring-gold"
              >
                {Object.keys(draft.exchangeRates).map(code => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <label className="text-[10px] font-bold text-muted-foreground uppercase block">Exchange Rates (1 USD = ?)</label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(draft.exchangeRates).map(([code, rate]) => (
                  <div key={code} className="flex items-center justify-between bg-secondary/50 p-2 rounded-sm border border-border group">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gold">{code}</span>
                      <span className="text-xs font-mono">{rate}</span>
                    </div>
                    {code !== "USD" && (
                      <button 
                        onClick={() => removeCurrency(code)}
                        className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input 
                  placeholder="Code (e.g. NGN)" 
                  value={newCurrencyCode}
                  onChange={(e) => setNewCurrencyCode(e.target.value)}
                  className="flex-1 bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
                <input 
                  placeholder="Rate (e.g. 1500)" 
                  type="number"
                  value={newCurrencyRate}
                  onChange={(e) => setNewCurrencyRate(e.target.value)}
                  className="flex-1 bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
                <button 
                  onClick={addCurrency}
                  className="bg-gold/10 text-gold px-4 py-2 rounded-sm text-xs font-bold uppercase hover:bg-gold/20 transition-colors flex items-center gap-2"
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* General Info */}
        <section className="bg-secondary/20 border border-border rounded-sm p-6">
          <div className="flex items-center gap-2 mb-6 text-gold">
            <Globe size={18} />
            <h3 className="font-display font-bold uppercase tracking-wider text-sm">General Information</h3>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Site Name</label>
              <input
                value={draft.siteName}
                onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Site Description</label>
              <textarea
                value={draft.siteDescription}
                onChange={(e) => setDraft({ ...draft, siteDescription: e.target.value })}
                rows={3}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>
        </section>

        {/* Contact Info */}
        <section className="bg-secondary/20 border border-border rounded-sm p-6">
          <div className="flex items-center gap-2 mb-6 text-gold">
            <Mail size={18} />
            <h3 className="font-display font-bold uppercase tracking-wider text-sm">Contact Information</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                <Mail size={12} /> Email Address
              </label>
              <input
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                <Phone size={12} /> Phone Number
              </label>
              <input
                value={draft.contactPhone}
                onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>
          <div className="grid gap-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1">
              <MapPin size={12} /> Physical Address
            </label>
            <input
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
        </section>

        {/* Social Links */}
        <section className="bg-secondary/20 border border-border rounded-sm p-6">
          <div className="flex items-center gap-2 mb-6 text-gold">
            <Share2 size={18} />
            <h3 className="font-display font-bold uppercase tracking-wider text-sm">Social Media Links</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {(["instagram", "pinterest", "twitter", "facebook"] as const).map((platform) => (
              <div key={platform} className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide capitalize">{platform}</label>
                <input
                  value={draft.socialLinks[platform] || ""}
                  onChange={(e) => setDraft({
                    ...draft,
                    socialLinks: { ...draft.socialLinks, [platform]: e.target.value }
                  })}
                  placeholder="https://..."
                  className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Trends Page Customization */}
        <section className="bg-secondary/20 border border-border rounded-sm p-6">
          <div className="flex items-center gap-2 mb-6 text-gold">
            <TrendingUp size={18} />
            <h3 className="font-display font-bold uppercase tracking-wider text-sm">Trends Page Hero</h3>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hero Title</label>
              <input
                value={draft.trendsHeroTitle}
                onChange={(e) => setDraft({ ...draft, trendsHeroTitle: e.target.value })}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hero Subtitle</label>
              <textarea
                value={draft.trendsHeroSubtitle}
                onChange={(e) => setDraft({ ...draft, trendsHeroSubtitle: e.target.value })}
                rows={2}
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Fallback Hero Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await fileToDataUrl(file);
                  setDraft({ ...draft, trendsHeroImage: url });
                }}
                className="text-sm"
              />
              {draft.trendsHeroImage && (
                <div className="mt-2 w-full aspect-[21/9] rounded-sm overflow-hidden bg-secondary">
                  <img src={draft.trendsHeroImage} alt="Trends Hero Fallback" className="w-full h-full object-cover" />
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-1 italic">
                This image will be used if no articles are marked as "Featured" for the hero carousel.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
