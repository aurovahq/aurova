import { useMemo, useState } from "react";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import type { Product } from "@/data/products";
import { useCurrency } from "@/providers/CurrencyProvider";
import { toast } from "sonner";
import { useAdminData } from "@/providers/AdminDataProvider";
import { getEffectivePriceUsd, getIsDiscounted, getOriginalPriceUsd } from "@/lib/pricing";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const { formatMoney } = useCurrency();

  const { products, upsertProduct, deleteProduct, fileToDataUrl } = useAdminData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = useMemo(
    () => products.find((p) => p.id === editingId) ?? null,
    [products, editingId],
  );

  const [draft, setDraft] = useState<Product | null>(null);

  const openCreate = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    setEditingId(null);
    setDraft({
      id,
      name: "",
      price: 0,
      image: "",
      category: "decor",
      rating: 4.5,
      reviewCount: 0,
      inStock: true,
      description: "",
      badge: "",
      colors: [],
      style: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setDraft({ ...p });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setDraft(null);
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!draft.category.trim()) {
      toast.error("Category is required");
      return;
    }
    if (!draft.description.trim()) {
      toast.error("Description is required");
      return;
    }
    if (!draft.image) {
      toast.error("Please upload a product image");
      return;
    }

    const cleaned: Product = {
      ...draft,
      price: Number.isFinite(draft.price) ? draft.price : 0,
      discountPercent:
        draft.discountPercent !== undefined && draft.discountPercent !== null && String(draft.discountPercent).length
          ? Number(draft.discountPercent)
          : undefined,
      originalPrice:
        draft.originalPrice !== undefined && draft.originalPrice !== null && String(draft.originalPrice).length
          ? Number(draft.originalPrice)
          : undefined,
      badge: draft.badge?.trim() ? draft.badge : undefined,
      colors: draft.colors?.filter(Boolean).length ? draft.colors : undefined,
      style: draft.style?.trim() ? draft.style : undefined,
    };

    upsertProduct(cleaned);
    toast.success(editing ? "Product updated" : "Product created");
    closeDialog();
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Products</h2>
          <p className="text-sm text-muted-foreground">{products.length} products in catalogue</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold rounded-sm hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm bg-secondary rounded-sm pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-gold"
        />
      </div>

      {/* Table */}
      <div className="border border-border rounded-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Product</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Price</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stock</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Rating</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-sm overflow-hidden bg-secondary shrink-0">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-medium line-clamp-1">{product.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 capitalize text-muted-foreground">{product.category.replace("-", " ")}</td>
                <td className="px-5 py-3">
                  {(() => {
                    const effective = getEffectivePriceUsd(product);
                    const original = getOriginalPriceUsd(product);
                    return (
                      <>
                        <span className="font-medium">{formatMoney(effective)}</span>
                        {original && (
                          <span className="text-xs text-muted-foreground ml-1 line-through">{formatMoney(original)}</span>
                        )}
                      </>
                    );
                  })()}
                </td>
                <td className="px-5 py-3">
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-sm ${product.inStock ? "bg-deep-green/10 text-deep-green" : "bg-sale/10 text-sale"}`}>
                    {product.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{product.rating} ★</td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(product)}
                      className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => {
                        const ok = window.confirm(`Delete "${product.name}"?`);
                        if (!ok) return;
                        deleteProduct(product.id);
                        toast.success("Product deleted");
                      }}
                      className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-sale transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={(open) => (!open ? closeDialog() : setDialogOpen(true))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update product details and pricing." : "Create a new product for your catalogue."}
            </DialogDescription>
          </DialogHeader>

          {draft && (
            <div className="grid gap-4">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Base Price</label>
                  <input
                    type="number"
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Original Price (optional)</label>
                  <input
                    type="number"
                    value={draft.originalPrice ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft({ ...draft, originalPrice: v === "" ? undefined : Number(v) });
                    }}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Discount % (optional)</label>
                  <input
                    type="number"
                    value={draft.discountPercent ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setDraft({ ...draft, discountPercent: v === "" ? undefined : Number(v) });
                    }}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Discount</label>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, discountPercent: undefined })}
                    className="w-full px-3 py-2 text-sm font-semibold border border-border rounded-sm hover:bg-secondary transition-colors"
                    disabled={draft.discountPercent === undefined}
                  >
                    Clear Discount
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</label>
                  <input
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                    placeholder="decor, wall-art, furniture..."
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Style (optional)</label>
                  <input
                    value={draft.style ?? ""}
                    onChange={(e) => setDraft({ ...draft, style: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Badge (optional)</label>
                  <input
                    value={draft.badge ?? ""}
                    onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                    placeholder="Sale, Bestseller..."
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">In Stock</label>
                  <select
                    value={draft.inStock ? "yes" : "no"}
                    onChange={(e) => setDraft({ ...draft, inStock: e.target.value === "yes" })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</label>
                <textarea
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  rows={4}
                  className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Product Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-sm overflow-hidden bg-secondary shrink-0">
                    {draft.image ? (
                      <img src={draft.image} alt={draft.name || "Preview"} className="w-full h-full object-cover" />
                    ) : null}
                  </div>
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
                  (() => {
                    const effective = getEffectivePriceUsd(draft);
                    const discounted = getIsDiscounted(draft);
                    const original = getOriginalPriceUsd(draft);
                    return (
                      <p className="text-xs text-muted-foreground">
                        Preview pricing: {formatMoney(effective)}
                        {discounted && original ? ` (was ${formatMoney(original)})` : ""}
                      </p>
                    );
                  })()
                ) : null}
              </div>
            </div>
          )}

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
