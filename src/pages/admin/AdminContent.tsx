import { Plus, Trash2, Edit, Palette, LayoutGrid, Newspaper, FileText } from "lucide-react";
import type { Article, Category, ColourPalette } from "@/data/products";
import { toast } from "sonner";
import { useAdminData } from "@/providers/AdminDataProvider";
import { useMemo, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['link', 'clean']
  ],
};

export default function AdminContent() {
  const {
    articles, upsertArticle, deleteArticle,
    categories, upsertCategory, deleteCategory,
    palettes, upsertPalette, deletePalette,
    trendsCategories, upsertTrendsCategory, deleteTrendsCategory,
    fileToDataUrl
  } = useAdminData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"articles" | "categories" | "palettes" | "trends-categories">("articles");

  // Draft states
  const [articleDraft, setArticleDraft] = useState<(Article & { body?: string; featured?: boolean }) | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<Category | null>(null);
  const [paletteDraft, setPaletteDraft] = useState<ColourPalette | null>(null);
  const [trendsCategoryDraft, setTrendsCategoryDraft] = useState<{ id: string, label: string, value: string, iconName: string } | null>(null);

  const openCreate = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    setEditingId(null);

    if (activeTab === "articles") {
      setArticleDraft({
        id,
        title: "",
        excerpt: "",
        body: "",
        image: "",
        category: "News",
        date: new Date().toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" }),
        readTime: "3 min read",
        featured: false,
      });
    } else if (activeTab === "categories") {
      setCategoryDraft({ id: id.toLowerCase().replace(/\s+/g, "-"), name: "", image: "", count: 0 });
    } else if (activeTab === "palettes") {
      setPaletteDraft({ id, name: "", description: "", colors: ["#F5F0EB", "#D4A574", "#8B7355", "#2C2C2C"], mood: "", spaceType: "", image: "" });
    } else if (activeTab === "trends-categories") {
      setTrendsCategoryDraft({ id, label: "", value: "", iconName: "Newspaper" });
    }
    setDialogOpen(true);
  };

  const openEditArticle = (a: Article & { body?: string; featured?: boolean }) => {
    setEditingId(a.id);
    setArticleDraft({ ...a, body: a.body ?? a.excerpt, featured: a.featured ?? false });
    setDialogOpen(true);
  };

  const openEditCategory = (c: Category) => {
    setEditingId(c.id);
    setCategoryDraft({ ...c });
    setDialogOpen(true);
  };

  const openEditPalette = (p: ColourPalette) => {
    setEditingId(p.id);
    setPaletteDraft({ ...p });
    setDialogOpen(true);
  };

  const openEditTrendsCategory = (c: { id: string, label: string, value: string, iconName: string }) => {
    setEditingId(c.id);
    setTrendsCategoryDraft({ ...c });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setArticleDraft(null);
    setCategoryDraft(null);
    setPaletteDraft(null);
    setTrendsCategoryDraft(null);
  };

  const saveArticle = () => {
    if (!articleDraft) return;
    if (!articleDraft.title.trim()) { toast.error("Title is required"); return; }
    if (!articleDraft.image) { toast.error("Please upload a cover image"); return; }
    upsertArticle(articleDraft);
    toast.success(editingId ? "Article updated" : "Article created");
    closeDialog();
  };

  const saveCategory = () => {
    if (!categoryDraft) return;
    if (!categoryDraft.name.trim()) { toast.error("Name is required"); return; }
    if (!categoryDraft.image) { toast.error("Please upload an image"); return; }
    upsertCategory(categoryDraft);
    toast.success(editingId ? "Category updated" : "Category created");
    closeDialog();
  };

  const savePalette = () => {
    if (!paletteDraft) return;
    if (!paletteDraft.name.trim()) { toast.error("Name is required"); return; }
    if (!paletteDraft.image) { toast.error("Please upload an image"); return; }
    upsertPalette(paletteDraft);
    toast.success(editingId ? "Palette updated" : "Palette created");
    closeDialog();
  };

  const saveTrendsCategory = () => {
    if (!trendsCategoryDraft) return;
    if (!trendsCategoryDraft.label.trim()) { toast.error("Label is required"); return; }
    if (!trendsCategoryDraft.value.trim()) { toast.error("Value is required"); return; }
    upsertTrendsCategory(trendsCategoryDraft);
    toast.success(editingId ? "Trends category updated" : "Trends category created");
    closeDialog();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Content Management</h2>
          <p className="text-sm text-muted-foreground">Manage articles, categories, and color palettes</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold rounded-sm hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> New {activeTab === "articles" ? "Article" : activeTab === "categories" ? "Category" : activeTab === "palettes" ? "Palette" : "Trends Category"}
        </button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="bg-secondary/50 p-1 mb-8 overflow-x-auto h-auto flex-wrap justify-start">
          <TabsTrigger value="articles" className="flex items-center gap-2">
            <Newspaper size={14} /> Articles
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <LayoutGrid size={14} /> Shop Categories
          </TabsTrigger>
          <TabsTrigger value="palettes" className="flex items-center gap-2">
            <Palette size={14} /> Palettes
          </TabsTrigger>
          <TabsTrigger value="trends-categories" className="flex items-center gap-2">
            <FileText size={14} /> Trends Categories
          </TabsTrigger>
        </TabsList>

        <TabsContent value="articles">
          <div className="grid gap-4">
            {articles.map((article) => (
              <div key={article.id} className="flex gap-4 p-4 border border-border rounded-sm hover:bg-secondary/30 transition-colors">
                <div className="w-24 h-16 rounded-sm overflow-hidden bg-secondary shrink-0">
                  <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-foreground line-clamp-1">{article.title}</h3>
                    {article.featured && (
                      <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-sm bg-gold/10 text-gold font-bold">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{article.excerpt}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-gold font-medium">{article.category}</span>
                    <span className="text-xs text-muted-foreground">{article.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditArticle(article)} className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1 border border-border rounded-sm">Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete "${article.title}"?`)) { deleteArticle(article.id); toast.success("Article deleted"); } }} className="text-xs text-muted-foreground hover:text-sale transition-colors px-3 py-1 border border-border rounded-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div key={cat.id} className="group relative aspect-[4/5] rounded-sm overflow-hidden border border-border">
                <img src={cat.image} alt={cat.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative h-full flex flex-col items-center justify-center text-center p-4">
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider">{cat.name}</h3>
                  <p className="text-xs text-white/70">{cat.count} Items</p>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditCategory(cat)} className="p-1.5 bg-white/10 hover:bg-white/20 rounded-sm text-white"><Edit size={14} /></button>
                    <button onClick={() => { if (window.confirm(`Delete "${cat.name}"?`)) { deleteCategory(cat.id); toast.success("Category deleted"); } }} className="p-1.5 bg-white/10 hover:bg-sale/20 rounded-sm text-white hover:text-sale"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="palettes">
          <div className="grid gap-6">
            {palettes.map((p) => (
              <div key={p.id} className="flex gap-6 p-6 border border-border rounded-sm">
                <div className="w-32 aspect-square rounded-sm overflow-hidden bg-secondary shrink-0">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-display font-bold text-foreground">{p.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 mb-4">{p.description}</p>
                  <div className="flex items-center gap-3">
                    {p.colors.map((c, i) => (
                      <div key={i} className="w-8 h-8 rounded-sm shadow-sm" style={{ backgroundColor: c }} title={c} />
                    ))}
                  </div>
                  <div className="flex items-center gap-4 mt-4">
                    <span className="text-xs uppercase tracking-wide text-gold font-bold">{p.mood}</span>
                    <span className="text-xs text-muted-foreground italic">{p.spaceType}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => openEditPalette(p)} className="p-2 text-muted-foreground hover:text-foreground border border-border rounded-sm transition-colors"><Edit size={16} /></button>
                  <button onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) { deletePalette(p.id); toast.success("Palette deleted"); } }} className="p-2 text-muted-foreground hover:text-sale border border-border rounded-sm transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends-categories">
          <div className="grid gap-4">
            {trendsCategories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-4 p-4 border border-border rounded-sm hover:bg-secondary/30 transition-colors">
                <div className="w-10 h-10 rounded-sm bg-secondary flex items-center justify-center text-gold">
                  {/* Icon would go here if we had a mapper, but let's just show text for now in admin */}
                  <span className="text-xs font-bold">{cat.iconName}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground">{cat.label}</h3>
                  <p className="text-xs text-muted-foreground">Value: {cat.value}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditTrendsCategory(cat)} className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1 border border-border rounded-sm">Edit</button>
                  <button onClick={() => { if (window.confirm(`Delete "${cat.label}"?`)) { deleteTrendsCategory(cat.id); toast.success("Trends category deleted"); } }} className="text-xs text-muted-foreground hover:text-sale transition-colors px-3 py-1 border border-border rounded-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={(open) => (!open && closeDialog())}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit" : "New"} {activeTab === "articles" ? "Article" : activeTab === "categories" ? "Category" : activeTab === "palettes" ? "Palette" : "Trends Category"}
            </DialogTitle>
          </DialogHeader>

          {activeTab === "articles" && articleDraft && (
            <div className="grid gap-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Title</label>
                <input value={articleDraft.title} onChange={(e) => setArticleDraft({ ...articleDraft, title: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</label>
                  <select
                    value={articleDraft.category}
                    onChange={(e) => setArticleDraft({ ...articleDraft, category: e.target.value })}
                    className="w-full bg-secondary rounded-sm px-3 py-2 text-sm"
                  >
                    {trendsCategories.map(c => <option key={c.id} value={c.value}>{c.label}</option>)}
                    <option value="News">News</option>
                  </select>
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Read Time</label>
                  <input value={articleDraft.readTime} onChange={(e) => setArticleDraft({ ...articleDraft, readTime: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <input type="checkbox" id="featured" checked={articleDraft.featured} onChange={(e) => setArticleDraft({ ...articleDraft, featured: e.target.checked })} />
                <label htmlFor="featured" className="text-xs font-semibold text-muted-foreground uppercase tracking-wide cursor-pointer">Feature in Trends Hero Carousel</label>
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cover Image</label>
                <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setArticleDraft({ ...articleDraft, image: await fileToDataUrl(file) }); }} />
                {articleDraft.image && <img src={articleDraft.image} className="mt-2 w-full aspect-video object-cover rounded-sm" />}
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Excerpt</label>
                <div className="bg-white text-black rounded-sm overflow-hidden">
                  <ReactQuill 
                    theme="snow"
                    value={articleDraft.excerpt}
                    onChange={(val) => setArticleDraft({ ...articleDraft, excerpt: val })}
                    modules={quillModules}
                  />
                </div>
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Body</label>
                <div className="bg-white text-black rounded-sm overflow-hidden">
                  <ReactQuill 
                    theme="snow"
                    value={articleDraft.body ?? ""}
                    onChange={(val) => setArticleDraft({ ...articleDraft, body: val })}
                    modules={quillModules}
                    className="min-h-[200px]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "categories" && categoryDraft && (
            <div className="grid gap-4">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</label>
                <input value={categoryDraft.name} onChange={(e) => setCategoryDraft({ ...categoryDraft, name: e.target.value, id: e.target.value.toLowerCase().replace(/\s+/g, "-") })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Count (Manual override)</label>
                <input type="number" value={categoryDraft.count} onChange={(e) => setCategoryDraft({ ...categoryDraft, count: Number(e.target.value) })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category Image</label>
                <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setCategoryDraft({ ...categoryDraft, image: await fileToDataUrl(file) }); }} />
                {categoryDraft.image && <img src={categoryDraft.image} className="mt-2 w-full aspect-[4/5] object-cover rounded-sm mx-auto h-48" />}
              </div>
            </div>
          )}

          {activeTab === "palettes" && paletteDraft && (
            <div className="grid gap-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</label>
                <input value={paletteDraft.name} onChange={(e) => setPaletteDraft({ ...paletteDraft, name: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</label>
                <textarea value={paletteDraft.description} onChange={(e) => setPaletteDraft({ ...paletteDraft, description: e.target.value })} rows={2} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mood</label>
                  <input value={paletteDraft.mood} onChange={(e) => setPaletteDraft({ ...paletteDraft, mood: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Space Type</label>
                  <input value={paletteDraft.spaceType} onChange={(e) => setPaletteDraft({ ...paletteDraft, spaceType: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Colors (Hex codes, comma separated)</label>
                <input value={paletteDraft.colors.join(", ")} onChange={(e) => setPaletteDraft({ ...paletteDraft, colors: e.target.value.split(",").map(s => s.trim()) })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                <div className="flex gap-2 mt-2">
                  {paletteDraft.colors.map((c, i) => (
                    <div key={i} className="w-6 h-6 rounded-sm border border-border" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reference Image</label>
                <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setPaletteDraft({ ...paletteDraft, image: await fileToDataUrl(file) }); }} />
                {paletteDraft.image && <img src={paletteDraft.image} className="mt-2 w-full aspect-square object-cover rounded-sm" />}
              </div>
            </div>
          )}

          {activeTab === "trends-categories" && trendsCategoryDraft && (
            <div className="grid gap-4">
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Label</label>
                <input value={trendsCategoryDraft.label} onChange={(e) => setTrendsCategoryDraft({ ...trendsCategoryDraft, label: e.target.value, value: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Value (Internal filter name)</label>
                <input value={trendsCategoryDraft.value} onChange={(e) => setTrendsCategoryDraft({ ...trendsCategoryDraft, value: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Icon Name (Lucide React name, e.g. "TrendingUp")</label>
                <input value={trendsCategoryDraft.iconName} onChange={(e) => setTrendsCategoryDraft({ ...trendsCategoryDraft, iconName: e.target.value })} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
            </div>
          )}

          <DialogFooter>
            <button onClick={closeDialog} className="px-4 py-2 text-sm font-semibold border border-border rounded-sm hover:bg-secondary">Cancel</button>
            <button
              onClick={() => {
                if (activeTab === "articles") saveArticle();
                else if (activeTab === "categories") saveCategory();
                else if (activeTab === "palettes") savePalette();
                else if (activeTab === "trends-categories") saveTrendsCategory();
              }}
              className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm"
            >
              Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
