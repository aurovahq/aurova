import { Plus, Trash2, Edit } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAdminData, type Banner } from "@/providers/AdminDataProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminAds() {
  const { banners, upsertBanner, deleteBanner, fileToDataUrl } = useAdminData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = useMemo(() => banners.find((b) => b.id === editingId) ?? null, [banners, editingId]);

  const [draft, setDraft] = useState<Banner | null>(null);

  const openCreate = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    setEditingId(null);
    setDraft({
      id,
      title: "",
      subtitle: "",
      buttonLabel: "Learn More",
      href: "/shop",
      image: "",
      active: true,
      placement: "home",
    });
    setDialogOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditingId(b.id);
    setDraft({ ...b });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setDraft(null);
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!draft.image) {
      toast.error("Please upload an image");
      return;
    }
    if (!draft.href.trim()) {
      toast.error("Link (href) is required");
      return;
    }

    upsertBanner({
      ...draft,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim(),
      buttonLabel: draft.buttonLabel.trim() || "Learn More",
      href: draft.href.trim(),
    });

    toast.success(editing ? "Banner updated" : "Banner created");
    closeDialog();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Ads & Banners</h2>
          <p className="text-sm text-muted-foreground">Manage homepage promotional banners</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold rounded-sm hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> New Banner
        </button>
      </div>

      <div className="grid gap-4">
        {banners.length === 0 ? (
          <div className="border border-border rounded-sm p-6 text-sm text-muted-foreground">
            No banners yet. Create one to feature it on the homepage.
          </div>
        ) : null}

        {banners.map((b) => (
          <div key={b.id} className="flex gap-4 p-4 border border-border rounded-sm hover:bg-secondary/30 transition-colors">
            <div className="w-24 h-16 rounded-sm overflow-hidden bg-secondary shrink-0">
              <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-foreground line-clamp-1">{b.title}</h3>
                <span className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-sm ${b.active ? "bg-deep-green/10 text-deep-green" : "bg-secondary text-muted-foreground"}`}>
                  {b.active ? "Active" : "Inactive"}
                </span>
                <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-sm bg-gold/10 text-gold">
                  {b.placement}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{b.subtitle}</p>
              <p className="text-xs text-muted-foreground mt-2">Link: {b.href}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => openEdit(b)}
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Edit banner"
              >
                <Edit size={14} />
              </button>
              <button
                onClick={() => {
                  const ok = window.confirm(`Delete "${b.title}"?`);
                  if (!ok) return;
                  deleteBanner(b.id);
                  toast.success("Banner deleted");
                }}
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-sale transition-colors"
                aria-label="Delete banner"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => (!open ? closeDialog() : setDialogOpen(true))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Banner" : "New Banner"}</DialogTitle>
            <DialogDescription>
              Upload an image and configure the headline and button link.
            </DialogDescription>
          </DialogHeader>

          {draft ? (
            <div className="grid gap-4">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</label>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Subtitle</label>
                <input
                  value={draft.subtitle}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Button Label</label>
                  <input
                    value={draft.buttonLabel}
                    onChange={(e) => setDraft({ ...draft, buttonLabel: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Link (href)</label>
                  <input
                    value={draft.href}
                    onChange={(e) => setDraft({ ...draft, href: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</label>
                  <select
                    value={draft.active ? "active" : "inactive"}
                    onChange={(e) => setDraft({ ...draft, active: e.target.value === "active" })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Placement</label>
                  <select
                    value={draft.placement}
                    onChange={(e) => setDraft({ ...draft, placement: e.target.value as "home" | "trends" })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  >
                    <option value="home">Home Page Hero</option>
                    <option value="trends">Trends Page Hero</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await fileToDataUrl(file);
                    setDraft({ ...draft, image: url });
                  }}
                  className="text-sm"
                />
              </div>

              {draft.image ? (
                <div className="w-full aspect-[16/9] rounded-sm overflow-hidden bg-secondary">
                  <img src={draft.image} alt={draft.title || "Preview"} className="w-full h-full object-cover" />
                </div>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <button
              onClick={closeDialog}
              className="px-4 py-2 text-sm font-semibold border border-border rounded-sm hover:bg-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={saveDraft}
              className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm hover:opacity-90 transition-opacity"
            >
              Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
