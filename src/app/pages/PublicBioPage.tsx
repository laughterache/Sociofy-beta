import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { bioService } from "../../lib/api/bio.service"; // assuming we add a method to fetch by username
import type { BioPage } from "../../lib/api/types";
import { IconSettings } from "../components/ui/Icons";
import { usePageMeta } from "../../lib/usePageMeta";

export default function PublicBioPage() {
  const { username } = useParams<{ username: string }>();
  const [pageData, setPageData] = useState<BioPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  usePageMeta(
    pageData ? `${pageData.username} | Link in Bio` : "Sociofy Link in Bio",
    "Check out my links on Sociofy!"
  );

  useEffect(() => {
    if (!username) return;
    
    // Use the public unauthenticated endpoint to fetch any user's bio page
    bioService.getBioPageByUsername(username)
      .then(res => {
        if (res) {
          setPageData(res);
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#f7f8f9]">
        <div className="w-8 h-8 rounded-full border-4 border-gray-900 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-[#f7f8f9] px-6 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h1>
        <p className="text-gray-500 mb-6">The link in bio page you are looking for does not exist.</p>
        <a href="/" className="bg-[#b8f53b] text-gray-900 px-6 py-3 rounded-xl font-bold hover:bg-lime-300 transition-colors">
          Create your own Sociofy
        </a>
      </div>
    );
  }

  const { theme_id, button_style, font_family, branding_enabled, links } = pageData;

  const getThemeClasses = () => {
    switch (theme_id) {
      case 'minimal': return { bg: 'bg-[#f7f8f9]', text: 'text-gray-900', linkBg: 'bg-white shadow-sm border border-gray-200 hover:shadow-md', linkText: 'text-gray-900' };
      case 'bold': return { bg: 'bg-[#b8f53b]', text: 'text-black', linkBg: 'bg-white border-[3px] border-black shadow-[6px_6px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_#000]', linkText: 'text-black font-bold text-lg' };
      case 'glass': return { bg: 'bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400', text: 'text-white', linkBg: 'bg-white/20 backdrop-blur-md border border-white/30 shadow-xl hover:bg-white/30', linkText: 'text-white font-medium shadow-sm' };
      case 'gradient': return { bg: 'bg-gradient-to-tr from-blue-600 to-purple-600', text: 'text-white', linkBg: 'bg-white/10 hover:bg-white/20 transition-colors', linkText: 'text-white font-medium' };
      case 'neon': return { bg: 'bg-gray-950', text: 'text-gray-100', linkBg: 'bg-gray-900 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)] hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]', linkText: 'text-purple-300 font-medium tracking-wide' };
      default: return { bg: 'bg-[#f7f8f9]', text: 'text-gray-900', linkBg: 'bg-white', linkText: 'text-gray-900' };
    }
  };
  
  const getButtonBorder = () => {
    if (button_style === 'outline') {
      if (theme_id === 'bold') return 'border-[4px] border-black bg-transparent shadow-[6px_6px_0_0_#000] text-black font-bold';
      if (theme_id === 'minimal') return 'border-2 border-gray-900 bg-transparent text-gray-900 hover:bg-gray-900 hover:text-white transition-colors';
      return 'border-2 border-white/50 bg-transparent text-white hover:bg-white hover:text-black transition-colors';
    }
    switch (button_style) {
      case 'pill': return 'rounded-full';
      case 'rounded': return 'rounded-2xl';
      case 'sharp': return 'rounded-none';
      default: return 'rounded-2xl';
    }
  };

  const FONTS: Record<string, string> = {
    'inter': 'font-sans',
    'outfit': 'font-sans tracking-wide',
    'space-grotesk': 'font-mono tracking-tight',
  };

  const themeStyles = getThemeClasses();
  const buttonBorder = getButtonBorder();
  const fontCss = FONTS[font_family] || 'font-sans';

  return (
    <div className={`min-h-screen w-full relative flex flex-col ${fontCss}`}>
      {/* Background layer */}
      <div className={`fixed inset-0 z-0 transition-colors duration-700 ${themeStyles.bg}`} />
      
      {/* Scrollable Content */}
      <div className="relative z-10 flex-1 w-full max-w-[600px] mx-auto px-6 pt-16 pb-20 flex flex-col items-center">
        
        {/* Profile Info */}
        <div className={`flex flex-col items-center mb-10 ${themeStyles.text}`}>
          <div className="w-28 h-28 bg-black/10 backdrop-blur-md rounded-full flex items-center justify-center mb-5 overflow-hidden border border-white/20 shadow-xl">
             <span className="text-4xl font-bold uppercase mix-blend-difference">{pageData.username[0]}</span>
          </div>
          <h1 className="text-2xl font-bold mb-1">@{pageData.username}</h1>
          <p className="text-[15px] opacity-80 font-medium max-w-sm text-center">Checkout my latest content, videos, and social updates.</p>
        </div>

        {/* Links */}
        <div className="w-full flex flex-col gap-4">
          {links.map(link => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className={`block w-full py-4 px-6 text-center transition-all duration-300 ${themeStyles.linkBg} ${themeStyles.linkText} ${buttonBorder}`}
            >
              {link.title}
            </a>
          ))}
          {links.length === 0 && (
            <div className={`w-full py-8 text-center opacity-50 ${themeStyles.text}`}>
              No links to display yet.
            </div>
          )}
        </div>

        {/* Branding */}
        {branding_enabled && (
          <div className="mt-auto pt-16 relative z-10 w-full flex justify-center">
             <p className={`text-[12px] font-bold tracking-widest uppercase flex items-center gap-2 ${themeStyles.text} opacity-50`}>
                <IconSettings size={14} /> Powered by Sociofy
             </p>
          </div>
        )}
      </div>
    </div>
  );
}
