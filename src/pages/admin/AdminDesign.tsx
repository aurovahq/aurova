import { Plus, Trash2, Edit, Palette, BookOpen, DollarSign, Tag, FileUp, Check, X } from "lucide-react";
import { useAdminData, type DesignGuide } from "@/providers/AdminDataProvider";
import { useState, useMemo } from "react";
import { toast } from "sonner";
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
import { useCurrency } from "@/providers/CurrencyProvider";

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, false] }],
    ['bold', 'italic', 'underline'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    ['link', 'clean']
  ],
};

export default function AdminDesign() {
  const {
    palettes, upsertPalette, deletePalette,
    designGuides, upsertDesignGuide, deleteDesignGuide,
    fileToDataUrl
  } = useAdminData();
  const { formatMoney } = useCurrency();

  const [activeTab, setActiveTab] = useState<"palettes" | "guides">("palettes");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newColor, setNewColor] = useState("");

  // Drafts
  const [paletteDraft, setPaletteDraft] = useState<any>(null);
  const [guideDraft, setGuideDraft] = useState<DesignGuide | null>(null);

  const openCreate = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    setEditingId(null);

    if (activeTab === "palettes") {
      setPaletteDraft({
        id,
        name: "",
        description: "",
        colors: ["#F5F0EB", "#D4A574"],
        mood: "",
        spaceType: "",
        image: "" // Keeping for schema compatibility but will not be used in UI
      });
    } else {
      setGuideDraft({
        id,
        title: "",
        description: "",
        price: 0,
        discountPrice: 0,
        pdfUrl: "",
        coverImage: "",
        active: true
      });
    }
    setDialogOpen(true);
  };

  const openEditPalette = (p: any) => {
    setEditingId(p.id);
    setPaletteDraft({ ...p });
    setDialogOpen(true);
  };

  const openEditGuide = (g: DesignGuide) => {
    setEditingId(g.id);
    setGuideDraft({ ...g });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setPaletteDraft(null);
    setGuideDraft(null);
    setNewColor("");
  };

  const addColorToPalette = () => {
    if (!newColor.trim()) return;
    let color = newColor.trim();
    if (!color.startsWith("#") && /^[0-9A-F]{3,6}$/i.test(color)) {
      color = `#${color}`;
    }
    
    // Simple validation
    if (!/^#[0-9A-F]{3,6}$/i.test(color)) {
      toast.error("Invalid color code");
      return;
    }

    setPaletteDraft({
      ...paletteDraft,
      colors: [...paletteDraft.colors, color]
    });
    setNewColor("");
  };

  const savePalette = () => {
    if (!paletteDraft?.name) return toast.error("Name is required");
    // Normalize colors to include #
    const normalizedColors = paletteDraft.colors.map((c: string) => 
      c.startsWith("#") ? c : `#${c}`
    );
    upsertPalette({ ...paletteDraft, colors: normalizedColors });
    toast.success(editingId ? "Palette updated" : "Palette created");
    closeDialog();
  };

  const saveGuide = () => {
    if (!guideDraft?.title) return toast.error("Title is required");
    if (!guideDraft?.pdfUrl) return toast.error("PDF file is required");
    upsertDesignGuide(guideDraft);
    toast.success(editingId ? "Design guide updated" : "Design guide created");
    closeDialog();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">Design & Aesthetics</h2>
          <p className="text-sm text-muted-foreground">Manage color inspiration and premium design guides</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold rounded-sm hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> New {activeTab === "palettes" ? "Palette" : "Guide"}
        </button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="bg-secondary/50 p-1 mb-8">
          <TabsTrigger value="palettes" className="flex items-center gap-2">
            <Palette size={14} /> Color Palettes
          </TabsTrigger>
          <TabsTrigger value="guides" className="flex items-center gap-2">
            <BookOpen size={14} /> Design Guides
          </TabsTrigger>
        </TabsList>

        <TabsContent value="palettes">
          <div className="grid gap-6">
            {palettes.map((p) => (
              <div key={p.id} className="flex gap-6 p-6 border border-border rounded-sm bg-card">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-display font-bold text-foreground">{p.name}</h3>
                  <div 
                    className="text-sm text-muted-foreground mt-1 mb-4 prose prose-sm prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: p.description }}
                  />
                  <div className="flex items-center gap-3">
                    {p.colors.map((c, i) => (
                      <div key={i} className="group relative">
                        <div className="w-12 h-12 rounded-sm shadow-sm border border-black/10" style={{ backgroundColor: c }} title={c} />
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          {c}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 mt-8">
                    <span className="text-xs uppercase tracking-wide text-gold font-bold bg-gold/5 px-2 py-0.5 rounded-sm">{p.mood}</span>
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

        <TabsContent value="guides">
          <div className="grid gap-6">
            {designGuides.length === 0 && (
              <div className="text-center py-12 border border-dashed border-border rounded-sm">
                <BookOpen size={48} className="mx-auto text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground">No design guides uploaded yet.</p>
              </div>
            )}
            {designGuides.map((g) => (
              <div key={g.id} className="flex gap-6 p-6 border border-border rounded-sm bg-card relative overflow-hidden">
                {!g.active && <div className="absolute top-0 right-0 bg-secondary text-muted-foreground text-[10px] font-bold uppercase px-3 py-1">Draft</div>}
                <div className="w-40 aspect-[3/4] rounded-sm overflow-hidden bg-secondary shrink-0 border border-border shadow-sm">
                  <img src={g.coverImage} alt={g.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-display font-bold text-foreground">{g.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{g.description}</p>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-gold" />
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">Price</p>
                        <div className="flex items-center gap-2">
                          <span className={g.discountPrice ? "text-sm line-through text-muted-foreground" : "text-lg font-bold text-foreground"}>
                            {formatMoney(g.price)}
                          </span>
                          {g.discountPrice && (
                            <span className="text-lg font-bold text-sale">
                              {formatMoney(g.discountPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <FileUp size={16} className="text-gold" />
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold">PDF Asset</p>
                        <p className="text-xs font-medium text-foreground truncate max-w-[150px]">
                          {g.pdfUrl.substring(0, 30)}...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => openEditGuide(g)} className="p-2 text-muted-foreground hover:text-foreground border border-border rounded-sm transition-colors"><Edit size={16} /></button>
                  <button onClick={() => { if (window.confirm(`Delete "${g.title}"?`)) { deleteDesignGuide(g.id); toast.success("Guide deleted"); } }} className="p-2 text-muted-foreground hover:text-sale border border-border rounded-sm transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit" : "Create New"} {activeTab === "palettes" ? "Color Palette" : "Design Guide"}</DialogTitle>
          </DialogHeader>

          {activeTab === "palettes" && paletteDraft && (
            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Palette Name</label>
                <input value={paletteDraft.name} onChange={(e) => setPaletteDraft({...paletteDraft, name: e.target.value})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" placeholder="e.g. Earthy Minimalist" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Description & Inspiration</label>
                <div className="bg-white text-black rounded-sm overflow-hidden border border-border">
                  <ReactQuill 
                    theme="snow"
                    value={paletteDraft.description}
                    onChange={(v) => setPaletteDraft({...paletteDraft, description: v})}
                    modules={quillModules}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Mood</label>
                  <input value={paletteDraft.mood} onChange={(e) => setPaletteDraft({...paletteDraft, mood: e.target.value})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" placeholder="e.g. Calm" />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Space Type</label>
                  <input value={paletteDraft.spaceType} onChange={(e) => setPaletteDraft({...paletteDraft, spaceType: e.target.value})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" placeholder="e.g. Living Room" />
                </div>
              </div>
              <div className="grid gap-2 mt-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">
                  Selected Colours
                </label>
                
                {/* New Color Input */}
                <div className="flex gap-2 mb-2">
                  <div className="flex-1 relative">
                    <input 
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addColorToPalette();
                        }
                      }}
                      placeholder="Enter hex code (e.g. #D4A574)"
                      className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                    {newColor.trim() && (
                      <div 
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-sm border border-black/10"
                        style={{ backgroundColor: newColor.startsWith("#") ? newColor : `#${newColor}` }}
                      />
                    )}
                  </div>
                  <button 
                    onClick={(e) => { e.preventDefault(); addColorToPalette(); }}
                    className="bg-gold text-white px-4 py-2 rounded-sm text-xs font-bold uppercase hover:opacity-90 transition-opacity"
                  >
                    Add
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {paletteDraft.colors.map((c: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 bg-secondary/50 p-2 rounded-sm relative group border border-border">
                      <div className="relative w-10 h-10 shrink-0">
                        <input 
                          type="color" 
                          value={c.startsWith("#") ? c : `#${c}`} 
                          onChange={(e) => {
                            const next = [...paletteDraft.colors];
                            next[i] = e.target.value;
                            setPaletteDraft({...paletteDraft, colors: next});
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div 
                          className="absolute inset-0 rounded-sm border border-black/10" 
                          style={{ backgroundColor: c.startsWith("#") ? c : `#${c}` }} 
                        />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold mb-0.5">Hex Code</p>
                        <input 
                          type="text" 
                          value={c} 
                          placeholder="#000000"
                          onChange={(e) => {
                            const next = [...paletteDraft.colors];
                            next[i] = e.target.value;
                            setPaletteDraft({...paletteDraft, colors: next});
                          }}
                          className="w-full bg-transparent text-sm font-mono border-none focus:ring-0 p-0 text-foreground"
                        />
                      </div>
                      <button 
                        onClick={() => {
                          const next = paletteDraft.colors.filter((_: any, idx: number) => idx !== i);
                          setPaletteDraft({...paletteDraft, colors: next});
                        }}
                        className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-sale opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove color"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "guides" && guideDraft && (
            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Guide Title</label>
                <input value={guideDraft.title} onChange={(e) => setGuideDraft({...guideDraft, title: e.target.value})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
              </div>
              <div className="grid gap-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Description</label>
                <div className="bg-white text-black rounded-sm overflow-hidden border border-border">
                  <ReactQuill 
                    theme="snow"
                    value={guideDraft.description}
                    onChange={(v) => setGuideDraft({...guideDraft, description: v})}
                    modules={quillModules}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Base Price</label>
                  <input type="number" value={guideDraft.price} onChange={(e) => setGuideDraft({...guideDraft, price: Number(e.target.value)})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Discount Price (Optional)</label>
                  <input type="number" value={guideDraft.discountPrice} onChange={(e) => setGuideDraft({...guideDraft, discountPrice: Number(e.target.value)})} className="w-full bg-secondary rounded-sm px-3 py-2 text-sm" />
                </div>
              </div>

              <div className="grid gap-4">
                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Cover Image</label>
                  <div className="flex flex-col gap-2 p-4 border border-dashed border-border rounded-sm bg-secondary/20">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={async (e) => { 
                        const f = e.target.files?.[0]; 
                        if (f) setGuideDraft({...guideDraft, coverImage: await fileToDataUrl(f)}) 
                      }} 
                      className="text-xs text-muted-foreground"
                    />
                    {guideDraft.coverImage && (
                      <div className="mt-2 w-full max-w-[200px] aspect-[3/4] rounded-sm overflow-hidden border border-border shadow-sm">
                        <img src={guideDraft.coverImage} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">PDF Guide Book</label>
                  <div className="flex flex-col gap-2 p-4 border border-dashed border-border rounded-sm bg-secondary/20">
                    <input 
                      type="file" 
                      accept="application/pdf" 
                      onChange={async (e) => { 
                        const f = e.target.files?.[0]; 
                        if (f) setGuideDraft({...guideDraft, pdfUrl: await fileToDataUrl(f)}) 
                      }} 
                      className="text-xs text-muted-foreground"
                    />
                    {guideDraft.pdfUrl && (
                      <div className="mt-2 flex items-center gap-2 p-3 bg-white rounded-sm border border-border shadow-sm w-fit">
                        <BookOpen size={16} className="text-gold" />
                        <span className="text-xs font-medium text-foreground">PDF Asset Attached</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="guide-active" checked={guideDraft.active} onChange={(e) => setGuideDraft({...guideDraft, active: e.target.checked})} />
                <label htmlFor="guide-active" className="text-xs font-bold text-muted-foreground uppercase cursor-pointer">Published & Visible</label>
              </div>
            </div>
          )}

          <DialogFooter>
            <button onClick={closeDialog} className="px-4 py-2 text-sm font-semibold border border-border rounded-sm hover:bg-secondary">Cancel</button>
            <button onClick={activeTab === "palettes" ? savePalette : saveGuide} className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm">Save Changes</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
