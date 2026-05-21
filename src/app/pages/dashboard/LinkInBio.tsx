import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "motion/react";
import { useAuth } from "../../../lib/auth/AuthContext";
import { bioService } from "../../../lib/api/bio.service";
import type { BioLink } from "../../../lib/api/types";
import type { BioThemeId, BioButtonStyle, BioFontFamily } from "../../../lib/api/types";
import { IconEdit, IconTrash, IconPlus, IconGrab } from "../../components/ui/Icons";
import { Layout, Link as LinkIcon, Settings, Palette } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { usePageMeta } from "../../../lib/usePageMeta";

export default function LinkInBio() {
  usePageMeta("Link in Bio — Sociofy", "Manage your Sociofy Link in Bio page, add links, and customize your theme.");
  const { user, planTier } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'links'|'appearance'|'settings'>('links');
  
  const [links, setLinks] = useState<BioLink[]>([]);
  const [username, setUsername] = useState("");
  
  // Theme State
  const [themeId, setThemeId] = useState<BioThemeId>('minimal');
  const [buttonStyle, setButtonStyle] = useState<BioButtonStyle>('rounded');
  const [fontFamily, setFontFamily] = useState<BioFontFamily>('inter');
  const [brandingEnabled, setBrandingEnabled] = useState(true);

  // Link Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  
  // Save status
  const [isSavingTheme, setIsSavingTheme] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  async function loadBio() {
    try {
      setLoading(true);
      setError(null);
      const res = await bioService.getBioPage();
      if (res) {
        setUsername(res.username);
        setLinks(res.links.sort((a,b) => a.position - b.position));
        setThemeId(res.theme_id || 'minimal');
        setButtonStyle(res.button_style || 'rounded');
        setFontFamily(res.font_family || 'inter');
        setBrandingEnabled(res.branding_enabled);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBio();
    if (planTier === "pro") setBrandingEnabled(false);
  }, [planTier]);

  // -- Link Management Functions --

  const startEdit = (link: BioLink) => {
    setEditingId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await bioService.updateLink(editingId, { title: editTitle, url: editUrl });
      setLinks((prev) =>
        prev.map((l) => (l.id === editingId ? { ...l, title: editTitle, url: editUrl } : l))
      );
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteLink = async (id: string) => {
    try {
      await bioService.deleteLink(id);
      setLinks((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const addLink = async () => {
    if (!newTitle || !newUrl) return;
    try {
      const res = await bioService.addLink({ title: newTitle, url: newUrl });
      setLinks(res.links.sort((a,b) => a.position - b.position));
      setNewTitle("");
      setNewUrl("");
      setAddingNew(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReorder = async (reordered: BioLink[]) => {
    setLinks(reordered);
    const ids = reordered.map(l => l.id);
    try {
      const updated = await bioService.reorderLinks(ids);
      setLinks(updated.sort((a,b) => a.position - b.position));
    } catch (err) {
      console.error(err);
    }
  };

  // -- Theme Management Functions --
  
  const handleThemeChange = async (newTheme: BioThemeId) => {
    setThemeId(newTheme);
    saveTheme({ theme_id: newTheme });
  };
  
  const handleButtonChange = async (newStyle: BioButtonStyle) => {
    setButtonStyle(newStyle);
    saveTheme({ button_style: newStyle });
  };
  
  const handleFontChange = async (newFont: BioFontFamily) => {
    setFontFamily(newFont);
    saveTheme({ font_family: newFont });
  };

  const saveTheme = async (updates: Partial<import('../../../lib/api/types').BioTheme>) => {
    setIsSavingTheme(true);
    try {
      await bioService.updateTheme(updates);
    } catch (e) {
      console.error("Failed to save theme", e);
    } finally {
      setIsSavingTheme(false);
    }
  };

  // -- Theme Previews Config --
  const THEMES: { id: BioThemeId, name: string, previewBg: string }[] = [
    { id: 'minimal', name: 'Minimal', previewBg: 'bg-[#f7f8f9]' },
    { id: 'bold', name: 'Neo Brutalist', previewBg: 'bg-[#b8f53b] border-2 border-black' },
    { id: 'glass', name: 'Frosted Glass', previewBg: 'bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400' },
    { id: 'gradient', name: 'Smooth Gradient', previewBg: 'bg-gradient-to-tr from-blue-600 to-purple-600' },
    { id: 'neon', name: 'Midnight Neon', previewBg: 'bg-gray-900 border border-purple-500/30' },
  ];

  const BUTTON_STYLES: { id: BioButtonStyle, name: string, activeCss: string }[] = [
    { id: 'rounded', name: 'Rounded', activeCss: 'rounded-xl' },
    { id: 'pill', name: 'Pill', activeCss: 'rounded-full' },
    { id: 'sharp', name: 'Sharp', activeCss: 'rounded-none' },
    { id: 'outline', name: 'Outline', activeCss: 'bg-transparent border-2 border-current' },
  ];

  const FONTS: { id: BioFontFamily, name: string, css: string }[] = [
    { id: 'inter', name: 'Inter (Default)', css: 'font-sans' },
    { id: 'outfit', name: 'Outfit (Modern)', css: 'font-sans tracking-wide' }, // Assuming custom fonts are loaded, or using sans
    { id: 'space-grotesk', name: 'Space Grotesk (Tech)', css: 'font-mono tracking-tight' },
  ];

  // Helper for live preview rendering
  const getThemeClasses = () => {
    switch (themeId) {
      case 'minimal': return { bg: 'bg-[#f7f8f9]', text: 'text-gray-900', linkBg: 'bg-white shadow-sm border border-gray-200', linkText: 'text-gray-900' };
      case 'bold': return { bg: 'bg-[#b8f53b]', text: 'text-black', linkBg: 'bg-white border-[3px] border-black shadow-[4px_4px_0_0_#000]', linkText: 'text-black font-bold' };
      case 'glass': return { bg: 'bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400', text: 'text-white', linkBg: 'bg-white/20 backdrop-blur-md border border-white/30 shadow-xl', linkText: 'text-white font-medium' };
      case 'gradient': return { bg: 'bg-gradient-to-tr from-blue-600 to-purple-600', text: 'text-white', linkBg: 'bg-white/10 hover:bg-white/20 transition-colors', linkText: 'text-white font-medium' };
      case 'neon': return { bg: 'bg-gray-950', text: 'text-gray-100', linkBg: 'bg-gray-900 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]', linkText: 'text-purple-300 font-medium tracking-wide' };
      default: return { bg: 'bg-[#f7f8f9]', text: 'text-gray-900', linkBg: 'bg-white', linkText: 'text-gray-900' };
    }
  };
  
  const getButtonBorder = () => {
    if (buttonStyle === 'outline') {
      if (themeId === 'bold') return 'border-[3px] border-black bg-transparent shadow-[4px_4px_0_0_#000] text-black font-bold';
      if (themeId === 'minimal') return 'border-2 border-gray-900 bg-transparent text-gray-900';
      return 'border-2 border-white/50 bg-transparent text-white';
    }
    switch (buttonStyle) {
      case 'pill': return 'rounded-full';
      case 'rounded': return 'rounded-xl';
      case 'sharp': return 'rounded-none';
      default: return 'rounded-xl';
    }
  };

  const getFontCss = () => FONTS.find(f => f.id === fontFamily)?.css || '';
  const themeStyles = getThemeClasses();
  const buttonBorder = getButtonBorder();

  return (
    <div className="p-6 grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8">
      {/* LEFT: Editor Panel */}
      <div className="space-y-6">
        
        {/* Header & Tabs */}
        <div>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-[#1e2330]">Link in Bio</h2>
              <p className="text-[14px] text-gray-500 mt-1">sociofy.bio/@{username || "username"}</p>
            </div>
            <a href={`/u/${username}`} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-[#b8f53b] bg-[#1e2330] px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-colors">
              View Live <Layout size={14} />
            </a>
          </div>

          <div className="flex gap-2 border-b border-gray-200 pb-px">
            <button onClick={() => setActiveTab('links')} className={`flex items-center gap-2 px-5 py-3 text-[14px] font-medium border-b-2 transition-colors ${activeTab === 'links' ? 'border-[#1e2330] text-[#1e2330]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              <LinkIcon size={16} /> Links
            </button>
            <button onClick={() => setActiveTab('appearance')} className={`flex items-center gap-2 px-5 py-3 text-[14px] font-medium border-b-2 transition-colors ${activeTab === 'appearance' ? 'border-[#1e2330] text-[#1e2330]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              <Palette size={16} /> Appearance
            </button>
            <button onClick={() => setActiveTab('settings')} className={`flex items-center gap-2 px-5 py-3 text-[14px] font-medium border-b-2 transition-colors ${activeTab === 'settings' ? 'border-[#1e2330] text-[#1e2330]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              <Settings size={16} /> Settings
            </button>
          </div>
        </div>

        {/* --- TAB CONTENT: LINKS --- */}
        {activeTab === 'links' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <button
              onClick={() => setAddingNew(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#b8f53b] text-[#1e2330] px-4 py-3.5 rounded-xl text-[14px] font-bold hover:bg-lime-300 transition-colors shadow-sm"
            >
              <IconPlus size={16} /> Add New Link
            </button>

            <AnimatePresence>
              {addingNew && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white rounded-2xl p-5 border-2 border-[#b8f53b] space-y-3 overflow-hidden shadow-sm"
                >
                  <p className="text-[14px] font-bold text-[#1e2330]">Add New Link</p>
                  <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title (e.g. My YouTube Channel)"
                    className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[13px] font-medium outline-none border border-gray-200 focus:border-gray-400 focus:bg-white transition-all" />
                  <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://..."
                    className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[13px] font-medium outline-none border border-gray-200 focus:border-gray-400 focus:bg-white transition-all" />
                  <div className="flex gap-2 pt-2">
                    <button onClick={addLink} className="bg-[#1e2330] text-white px-5 py-2.5 rounded-xl text-[13px] font-bold hover:bg-gray-800 transition-colors">Add</button>
                    <button onClick={() => setAddingNew(false)} className="bg-gray-100 text-gray-600 px-5 py-2.5 rounded-xl text-[13px] font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {loading && (
              <div className="space-y-4 mt-6 animate-pulse">
                {[0, 1, 2].map(i => (
                  <div key={i} className="h-16 bg-white rounded-2xl border border-gray-100" />
                ))}
              </div>
            )}

            {error && !loading && (
              <div className="mt-6">
                <ErrorState
                  title="Links couldn't load"
                  description="We couldn't fetch your bio links. Please try again."
                  onRetry={loadBio}
                />
              </div>
            )}

            {!loading && !error && (
              <Reorder.Group values={links} onReorder={handleReorder} className="space-y-4 mt-6">
                {links.map((link) => (
                  <Reorder.Item key={link.id} value={link}>
                    <motion.div layout className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden group">
                    {editingId === link.id ? (
                      <div className="p-5 space-y-3">
                        <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[13px] font-medium outline-none border border-gray-200 focus:border-gray-400" />
                        <input value={editUrl} onChange={(e) => setEditUrl(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-3 text-[13px] font-medium outline-none border border-gray-200 focus:border-gray-400" />
                        <div className="flex gap-2 pt-1">
                          <button onClick={saveEdit} className="bg-[#1e2330] text-white px-4 py-2 rounded-xl text-[13px] font-bold">Save</button>
                          <button onClick={() => setEditingId(null)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl text-[13px] font-bold">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 flex items-center gap-4">
                        <div className="cursor-grab text-gray-300 hover:text-gray-500 transition-colors py-2 px-1">
                          <IconGrab size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-bold text-[#1e2330] truncate">{link.title}</p>
                          <p className="text-[12px] text-gray-500 truncate mt-0.5">{link.url}</p>
                        </div>
                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity pr-2">
                          <button onClick={() => startEdit(link)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-500 transition-colors">
                            <IconEdit size={16} />
                          </button>
                          <button onClick={() => deleteLink(link.id)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
            )}
            
            {!loading && !error && links.length === 0 && !addingNew && (
              <EmptyState
                icon={<LinkIcon size={24} color="#1e2330" />}
                title="No links yet"
                description="Add links to your shop, latest post, or anywhere you want followers to go."
                actionLabel="Add Link"
                onAction={() => setAddingNew(true)}
              />
            )}
          </motion.div>
        )}

        {/* --- TAB CONTENT: APPEARANCE --- */}
        {activeTab === 'appearance' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            
            {/* Themes Gallery */}
            <section>
              <h3 className="text-[15px] font-bold text-[#1e2330] mb-4">Themes</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {THEMES.map(theme => (
                  <button 
                    key={theme.id}
                    onClick={() => handleThemeChange(theme.id)}
                    className="flex flex-col gap-2 text-left group"
                  >
                    <div className={`w-full aspect-[9/16] rounded-2xl ${theme.previewBg} p-3 flex flex-col gap-2 items-center justify-center ring-offset-2 transition-all ${themeId === theme.id ? 'ring-2 ring-[#1e2330]' : 'hover:ring-2 hover:ring-gray-200'}`}>
                      <div className="w-10 h-10 rounded-full bg-black/10 backdrop-blur-sm" />
                      <div className="w-3/4 h-2 rounded-full bg-black/10 backdrop-blur-sm" />
                      <div className="w-full h-8 rounded-md bg-black/5 mt-2" />
                      <div className="w-full h-8 rounded-md bg-black/5" />
                    </div>
                    <span className={`text-[13px] font-medium px-1 ${themeId === theme.id ? 'text-[#1e2330] font-bold' : 'text-gray-500'}`}>{theme.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <hr className="border-gray-100" />

            {/* Buttons Customization */}
            <section>
              <h3 className="text-[15px] font-bold text-[#1e2330] mb-4">Buttons</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {BUTTON_STYLES.map(btn => (
                  <button
                    key={btn.id}
                    onClick={() => handleButtonChange(btn.id)}
                    className={`h-12 flex items-center justify-center text-[13px] font-semibold border-2 transition-all ${buttonStyle === btn.id ? 'border-[#1e2330] text-[#1e2330]' : 'border-gray-200 text-gray-500 hover:border-gray-300'} ${btn.activeCss}`}
                  >
                    {btn.name}
                  </button>
                ))}
              </div>
            </section>

            <hr className="border-gray-100" />

            {/* Typography */}
            <section>
              <h3 className="text-[15px] font-bold text-[#1e2330] mb-4">Typography</h3>
              <div className="space-y-3">
                {FONTS.map(font => (
                  <button
                    key={font.id}
                    onClick={() => handleFontChange(font.id)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${fontFamily === font.id ? 'border-[#1e2330] bg-gray-50' : 'border-gray-100 hover:border-gray-200'} ${font.css}`}
                  >
                    <span className="text-[14px] text-gray-900">{font.name}</span>
                    {fontFamily === font.id && <div className="w-3 h-3 rounded-full bg-[#b8f53b] border-2 border-[#1e2330]" />}
                  </button>
                ))}
              </div>
            </section>

          </motion.div>
        )}

        {/* --- TAB CONTENT: SETTINGS --- */}
        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-[15px] font-bold text-[#1e2330]">"Powered by Sociofy" watermark</p>
                <p className="text-[13px] text-gray-500 mt-1">Remove the branding logo from the bottom of your public bio page. Requires Pro plan.</p>
              </div>
              <button onClick={() => setBrandingEnabled((v) => !v)}
                className={`w-12 h-6 rounded-full transition-colors ${!brandingEnabled ? "bg-[#1e2330]" : "bg-gray-200"} relative`}>
                <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow-sm ${!brandingEnabled ? "left-6" : "left-0.5"}`} />
              </button>
            </div>
          </motion.div>
        )}

      </div>

      {/* RIGHT: Live Preview Phone Skeleton */}
      <div className="sticky top-6 lg:justify-self-center hidden md:block">
        <div className="bg-white rounded-[3rem] p-3 shadow-2xl border-[8px] border-gray-900 w-[340px] h-[720px] relative overflow-hidden flex flex-col">
          {/* Dynamic Rendered Background */}
          <div className={`absolute inset-0 z-0 bg-cover bg-center transition-colors duration-500 ${themeStyles.bg}`} />
          
          {/* Internal Content wrapper with scroll */}
          <div className={`relative z-10 flex-1 overflow-y-auto no-scrollbar pt-12 pb-10 px-5 text-center ${themeStyles.text} ${getFontCss()}`}>
            
            {/* Top Notch mock */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl" />

            {/* Profile Avatar */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 bg-black/10 backdrop-blur-md rounded-full flex items-center justify-center mb-4 overflow-hidden border border-white/20">
                {(user as any)?.profile_image_url ? (
                  <img src={(user as any).profile_image_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold uppercase mix-blend-difference">{user?.name?.[0] || username?.[0] || "C"}</span>
                )}
              </div>
              <h3 className="text-[17px] font-bold mb-1">{user?.name || username || "Creator"}</h3>
              <p className="text-[13px] opacity-80 font-medium">Digital Creator & Visionary</p>
            </div>

            {/* Links Stack */}
            <div className="space-y-3.5 mt-8 w-full flex flex-col items-center">
              {links.map((link) => (
                <a 
                  key={link.id} 
                  href="#" 
                  onClick={e => e.preventDefault()}
                  className={`block w-full py-3.5 px-6 text-[14px] text-center transition-all duration-300 hover:scale-[1.02] ${themeStyles.linkBg} ${themeStyles.linkText} ${buttonBorder}`}
                >
                  {link.title}
                </a>
              ))}
              
              {links.length === 0 && (
                <div className="w-full py-4 opacity-50 text-[13px] animate-pulse">
                  Links will appear here...
                </div>
              )}
            </div>

            {brandingEnabled && (
              <p className="mt-12 text-[11px] font-semibold tracking-wide opacity-50 uppercase flex items-center justify-center gap-1.5">
                <Settings size={12} /> Powered by Sociofy
              </p>
            )}
          </div>
          
        </div>
      </div>
      
    </div>
  );
}
