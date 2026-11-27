import React, { useState } from 'react';
import { 
  Share2, 
  Smartphone, 
  ChevronDown,
  Zap
} from 'lucide-react';
import { SAMPLE_TIKTOK_VIDEOS } from '../data/mockVideos';
import { haptics } from '../services/haptics';

interface PhoneHeaderProps {
  onSelectSample: (url: string) => void;
  onOpenInstallModal: () => void;
  onTriggerShareDemo: () => void;
  canInstallPwa: boolean;
  isStandalone: boolean;
}

export const PhoneHeader: React.FC<PhoneHeaderProps> = ({
  onSelectSample,
  onOpenInstallModal,
  onTriggerShareDemo,
  canInstallPwa,
  isStandalone,
}) => {
  const [showSampleDropdown, setShowSampleDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#07090e]/85 backdrop-blur-xl border-b border-white/8 pt-safe">
      <div className="flex h-14 items-center justify-between px-3.5 sm:px-5">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-violet-600 shadow-md shadow-cyan-500/25">
            <Share2 className="h-4 w-4 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-white">PrismShare</span>
              <span className="flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-400 border border-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Native Mobile Engine</span>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex items-center gap-2">
          {/* Sample quick picker */}
          <div className="relative">
            <button
              onClick={() => {
                haptics.lightImpact();
                setShowSampleDropdown(!showSampleDropdown);
              }}
              className="flex items-center gap-1 rounded-xl bg-white/6 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <Zap className="h-3 w-3 text-cyan-400" />
              <span className="hidden xs:inline">Test</span>
              <span>Videos</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showSampleDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowSampleDropdown(false)} 
                />
                <div className="absolute right-0 mt-2 z-50 w-52 rounded-2xl liquid-glass-elevated p-1.5 shadow-2xl border border-white/15 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Pre-loaded TikTok Demos
                  </div>
                  {SAMPLE_TIKTOK_VIDEOS.map((vid, idx) => (
                    <button
                      key={vid.id}
                      onClick={() => {
                        haptics.mediumImpact();
                        onSelectSample(vid.sourceUrl);
                        setShowSampleDropdown(false);
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <img 
                        src={vid.coverUrl} 
                        alt={vid.title} 
                        className="h-7 w-7 rounded-lg object-cover shrink-0" 
                      />
                      <div className="overflow-hidden">
                        <p className="font-semibold truncate text-[11px] text-white">
                          {idx === 0 ? 'Restricted Tech Video' : idx === 1 ? 'Viral Ramen Recipe' : 'FPV Drone 4K'}
                        </p>
                        <p className="text-[9px] text-slate-400 truncate">@{vid.author.uniqueId}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Install App button or Standalone indicator */}
          <button
            onClick={() => {
              haptics.lightImpact();
              onOpenInstallModal();
            }}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
              isStandalone 
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-400/40 hover:from-cyan-500/30 hover:to-blue-500/30'
            }`}
          >
            <Smartphone className="h-3 w-3" />
            <span>{isStandalone ? 'Installed' : 'Install'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
