import { useState, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "motion/react";
import { useAuth } from "../../../lib/auth/AuthContext";
import { bioService } from "../../../lib/api/bio.service";
import type { BioLink } from "../../../lib/api/types";
import { IconEdit, IconTrash, IconPlus, IconGrab } from "../../components/ui/Icons";
import { usePageMeta } from "../../../lib/usePageMeta";

export default function LinkInBio() {
  usePageMeta("Link in Bio — Sociofy", "Manage your Sociofy Link in Bio page, add links, and preview your live public profile.");
  const { user, planTier } = useAuth();
  
  const [links, setLinks] = useState<BioLink[]>([]);
  const [username, setUsername] = useState("");
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [brandingEnabled, setBrandingEnabled] = useState(true);

  useEffect(() => {
    bioService.getBioPage().then(res => {
      if (res) {
        setUsername(res.username);
        setLinks(res.links.sort((a,b) => a.position - b.position));
      }
    }).catch(console.error);
    
    if (planTier === "pro") setBrandingEnabled(false);
  }, [planTier]);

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

  return (
    <div className="p-6 grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
      {/* LEFT: link management */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1e2330]">sociofy.bio/@{username || "username"}</h2>
            <p className="text-[13px] text-gray-500 mt-0.5">Manage your public link in bio page</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setAddingNew(true)}
            className="flex items-center gap-1.5 bg-[#b8f53b] text-[#1e2330] px-4 py-2 rounded-xl text-[13px] font-bold hover:bg-lime-300 transition-colors"
          >
            <IconPlus size={14} /> Add Link
          </motion.button>
        </div>

        <AnimatePresence>
          {addingNew && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl p-5 border-2 border-[#b8f53b] space-y-3 overflow-hidden"
            >
              <p className="text-[14px] font-semibold text-[#1e2330]">New Link</p>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title (e.g. My YouTube Channel)"
                className="w-full bg-gray-50 rounded-xl px-4 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
              <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://..."
                className="w-full bg-gray-50 rounded-xl px-4 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
              <div className="flex gap-2">
                <button onClick={addLink} className="bg-[#1e2330] text-white px-4 py-2 rounded-xl text-[13px] font-medium">Save</button>
                <button onClick={() => setAddingNew(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl text-[13px] font-medium">Cancel</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Reorder.Group values={links} onReorder={handleReorder} className="space-y-3">
          {links.map((link) => (
            <Reorder.Item key={link.id} value={link}>
              <motion.div layout className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                {editingId === link.id ? (
                  <div className="p-4 space-y-3">
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
                    <input value={editUrl} onChange={(e) => setEditUrl(e.target.value)} className="w-full bg-gray-50 rounded-xl px-4 py-2.5 text-[13px] outline-none border border-gray-100 focus:border-gray-300" />
                    <div className="flex gap-2">
                      <button onClick={saveEdit} className="bg-[#1e2330] text-white px-4 py-2 rounded-xl text-[13px] font-medium">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl text-[13px] font-medium">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 flex items-center gap-3">
                    <div className="cursor-grab text-gray-300">
                      <IconGrab size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-[#1e2330] truncate">{link.title}</p>
                      <p className="text-[11px] text-gray-400 truncate">{link.url}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-[13px] font-semibold text-[#1e2330]">0</div>
                      <div className="text-[10px] text-gray-400">clicks</div>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button onClick={() => startEdit(link)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700">
                        <IconEdit size={14} />
                      </button>
                      <button onClick={() => deleteLink(link.id)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <IconTrash size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-[14px] font-semibold text-[#1e2330]">"Powered by Sociofy" branding</p>
            <p className="text-[12px] text-gray-500 mt-0.5">Remove on Pro plan</p>
          </div>
          <button onClick={() => setBrandingEnabled((v) => !v)}
            className={`w-12 h-6 rounded-full transition-colors ${!brandingEnabled ? "bg-[#1e2330]" : "bg-gray-200"} relative`}>
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow-sm ${!brandingEnabled ? "left-6" : "left-0.5"}`} />
          </button>
        </div>
      </div>

      {/* RIGHT: preview */}
      <div className="sticky top-6">
        <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Live Preview</p>
        <div className="bg-[#1e2330] rounded-3xl p-6 text-white shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-[#b8f53b] rounded-2xl flex items-center justify-center mb-3">
              <span className="text-[#1e2330] text-2xl font-bold uppercase">{user?.name?.[0] || "C"}</span>
            </div>
            <h3 className="text-[16px] font-bold">{user?.name || "Creator"}</h3>
            <p className="text-[12px] text-gray-400 mt-0.5">Content Creator</p>
            <p className="text-[11px] text-gray-500 mt-1">sociofy.bio/@{username || "username"}</p>
          </div>
          <div className="space-y-2.5">
            {links.map((link) => (
              <div key={link.id} className="bg-white/10 border border-white/10 rounded-2xl px-4 py-3 text-[13px] font-medium text-white text-center">
                {link.title}
              </div>
            ))}
          </div>
          {brandingEnabled && <p className="text-center text-[10px] text-gray-500 mt-5">Powered by Sociofy</p>}
        </div>
      </div>
    </div>
  );
}
