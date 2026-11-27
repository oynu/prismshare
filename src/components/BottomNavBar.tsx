import React from 'react';
import { 
  Download, 
  FolderHeart, 
  Share2, 
  Layers, 
  Code2 
} from 'lucide-react';
import { MobileTab } from '../types';
import { haptics } from '../services/haptics';

interface BottomNavBarProps {
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  vaultCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onTabChange,
  vaultCount,
}) => {
  const tabs: { id: MobileTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'downloader',
      label: 'Extract',
      icon: <Download className="h-4.5 w-4.5" />,
    },
    {
      id: 'vault',
      label: 'Vault',
      icon: <FolderHeart className="h-4.5 w-4.5" />,
      badge: vaultCount,
    },
    {
      id: 'tiktok_feed',
      label: 'Share Demo',
      icon: <Share2 className="h-4.5 w-4.5" />,
    },
    {
      id: 'blueprint',
      label: 'Specs',
      icon: <Layers className="h-4.5 w-4.5" />,
    },
    {
      id: 'codebase',
      label: 'Code',
      icon: <Code2 className="h-4.5 w-4.5" />,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#080b13]/92 backdrop-blur-2xl border-t border-white/10 pb-safe">
      <div className="mx-auto max-w-lg flex items-center justify-around px-2 py-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                haptics.lightImpact();
                onTabChange(tab.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive 
                  ? 'text-cyan-300 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Active ambient glow pill */}
              {isActive && (
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-cyan-500/20 to-sky-500/5 border border-cyan-400/30 shadow-md shadow-cyan-500/10 pointer-events-none" />
              )}

              {/* Icon with optional badge */}
              <div className="relative">
                {tab.icon}
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cyan-500 px-1 text-[9px] font-bold text-black shadow-sm">
                    {tab.badge}
                  </span>
                )}
              </div>

              {/* Label */}
              <span className={`text-[10px] mt-1 transition-all ${
                isActive ? 'font-bold scale-105 text-cyan-300' : 'font-medium'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
