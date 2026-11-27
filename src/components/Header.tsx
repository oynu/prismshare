import React from 'react';
import { Smartphone, Layers, Code2, Palette, Share2 } from 'lucide-react';
import { MainTabType, DeviceFrameType } from '../types';

interface HeaderProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  deviceFrame: DeviceFrameType;
  onDeviceFrameChange: (frame: DeviceFrameType) => void;
  onTriggerShareDemo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  deviceFrame,
  onDeviceFrameChange,
  onTriggerShareDemo,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#090b12]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-400 to-violet-500 shadow-md shadow-cyan-500/20">
            <Share2 className="h-4.5 w-4.5 text-white" />
          </div>
          <button
            onClick={() => onTabChange('simulator')}
            className="text-left font-bold tracking-tight text-white hover:text-cyan-400 transition-colors"
          >
            <span className="text-lg">PrismShare</span>
            <span className="ml-2 text-xs font-normal text-slate-400 hidden sm:inline">Engine</span>
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => onTabChange('simulator')}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'simulator'
                ? 'bg-white/12 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Smartphone className="h-4 w-4 text-cyan-400" />
            <span>Simulator</span>
          </button>

          <button
            onClick={() => onTabChange('blueprint')}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'blueprint'
                ? 'bg-white/12 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Layers className="h-4 w-4 text-violet-400" />
            <span>Architecture</span>
          </button>

          <button
            onClick={() => onTabChange('codebase')}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'codebase'
                ? 'bg-white/12 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Code2 className="h-4 w-4 text-emerald-400" />
            <span>Codebase</span>
          </button>

          <button
            onClick={() => onTabChange('design_tokens')}
            className={`hidden sm:flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'design_tokens'
                ? 'bg-white/12 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Palette className="h-4 w-4 text-pink-400" />
            <span>Liquid Glass</span>
          </button>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2">
          {activeTab === 'simulator' && (
            <div className="hidden lg:flex items-center rounded-lg bg-black/40 p-0.5 border border-white/10 text-xs">
              <button
                onClick={() => onDeviceFrameChange('iphone16')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  deviceFrame === 'iphone16' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                iPhone 16
              </button>
              <button
                onClick={() => onDeviceFrameChange('pixel9')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  deviceFrame === 'pixel9' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Pixel 9
              </button>
              <button
                onClick={() => onDeviceFrameChange('canvas')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  deviceFrame === 'canvas' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Full
              </button>
            </div>
          )}

          <button
            onClick={onTriggerShareDemo}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs sm:text-sm font-medium text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition-all active:scale-95 whitespace-nowrap"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Simulate</span> Share Sheet
          </button>
        </div>
      </div>
    </header>
  );
};
