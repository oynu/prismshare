import React from 'react';
import { 
  Palette, 
  Sparkles, 
  Sliders, 
  Activity, 
  Layers, 
  Smartphone,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { haptics } from '../services/haptics';

export const DesignSystemGuide: React.FC = () => {
  return (
    <div className="mx-auto max-w-6xl py-6 px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 px-3 py-1 text-xs font-semibold text-pink-400 border border-pink-500/20">
          <Palette className="h-3.5 w-3.5" />
          <span>UI/UX Design System Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          "Liquid Glass" Design Constitution
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          The aesthetic foundation of PrismShare: hyper-translucent frosted glass, specular highlights, organic ambient glow meshes, and tactile spring physics engineered for zero-friction one-handed thumb interaction.
        </p>
      </div>

      {/* Interactive Surface Palette Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Surface 1: Base Glass */}
        <div className="rounded-3xl liquid-glass p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Surface 01</span>
            <span className="font-mono text-[10px] text-slate-400">blur(24px)</span>
          </div>
          <h3 className="text-base font-bold text-white">Base Liquid Glass</h3>
          <p className="text-xs text-slate-300">
            For primary content cards, input boxes, and non-modal backgrounds. 65% opacity with 190% saturation.
          </p>
          <div className="rounded-xl bg-black/40 p-2.5 font-mono text-[11px] text-slate-400">
            rgba(18, 22, 34, 0.65)
          </div>
        </div>

        {/* Surface 2: Elevated Glass */}
        <div className="rounded-3xl liquid-glass-elevated p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">Surface 02</span>
            <span className="font-mono text-[10px] text-slate-400">blur(32px)</span>
          </div>
          <h3 className="text-base font-bold text-white">Elevated Specular</h3>
          <p className="text-xs text-slate-300">
            For modals, download execution panels, and bottom sheets. Highlights borders with 135° light ray.
          </p>
          <div className="rounded-xl bg-black/40 p-2.5 font-mono text-[11px] text-slate-400">
            rgba(26, 32, 50, 0.78)
          </div>
        </div>

        {/* Surface 3: Accent Aura */}
        <div className="rounded-3xl liquid-glass-accent p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-pink-400">Surface 03</span>
            <span className="font-mono text-[10px] text-slate-400">blur(20px)</span>
          </div>
          <h3 className="text-base font-bold text-white">Reactive Gradient Mesh</h3>
          <p className="text-xs text-slate-300">
            Ambient background orbs in Cyan-500, Sky-400, and Violet-600 with radial falloff.
          </p>
          <div className="rounded-xl bg-black/40 p-2.5 font-mono text-[11px] text-slate-400">
            linear-gradient(135deg, cyan, violet)
          </div>
        </div>
      </div>

      {/* Physics & Micro-Interactions */}
      <div className="rounded-3xl liquid-glass-elevated p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sliders className="h-5 w-5 text-cyan-400" />
          <span>Spring Physics & Haptic Feedback Matrix</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Spring Physics Parameters */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Spring Dynamics Specification</h3>
            <div className="space-y-3 text-xs">
              <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-cyan-300 font-bold">
                  <span>Button Press & Tap Down</span>
                  <span className="font-mono">scale: 0.96 · spring(400, 28)</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Rapid tactile compression response within 80ms, settling with zero oscillation overshoot.
                </p>
              </div>

              <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between text-violet-300 font-bold">
                  <span>Bottom Sheet & Modal Transition</span>
                  <span className="font-mono">stiffness: 350 · damping: 30</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Natural inertia matching iOS 18 fluid gesture dismissal.
                </p>
              </div>
            </div>
          </div>

          {/* Haptic Sensory Feedback */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Haptic Feedback Trigger Map</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 border border-white/5">
                <div>
                  <p className="font-semibold text-white">Clipboard URL Detected</p>
                  <p className="text-[11px] text-slate-400">Light tactile impact</p>
                </div>
                <button
                  onClick={() => haptics.lightImpact()}
                  className="rounded-lg bg-cyan-500/20 px-2.5 py-1 font-semibold text-cyan-300 hover:bg-cyan-500/30"
                >
                  Test Light
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 border border-white/5">
                <div>
                  <p className="font-semibold text-white">Quality Preset Selected</p>
                  <p className="text-[11px] text-slate-400">Medium mechanical click</p>
                </div>
                <button
                  onClick={() => haptics.mediumImpact()}
                  className="rounded-lg bg-violet-500/20 px-2.5 py-1 font-semibold text-violet-300 hover:bg-violet-500/30"
                >
                  Test Medium
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 border border-white/5">
                <div>
                  <p className="font-semibold text-white">Download & Gallery Saved</p>
                  <p className="text-[11px] text-slate-400">Success sequence chime</p>
                </div>
                <button
                  onClick={() => haptics.successNotification()}
                  className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/30"
                >
                  Test Success
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Typography Hierarchy */}
      <div className="rounded-3xl liquid-glass p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-white">Typography & Spatial Hierarchy</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
          <div className="rounded-2xl bg-black/40 p-4 border border-white/10 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Display & Brand</span>
            <p className="text-lg font-extrabold text-white">Plus Jakarta Sans</p>
            <p className="text-slate-400 text-[11px]">Optical tracking -0.02em, tight line-height for headings and card kickers.</p>
          </div>

          <div className="rounded-2xl bg-black/40 p-4 border border-white/10 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Body & Controls</span>
            <p className="text-sm font-medium text-white">System Sans-Serif</p>
            <p className="text-slate-400 text-[11px]">Clear legibility on dark glass with 4.5:1 WCAG AA contrast ratio.</p>
          </div>

          <div className="rounded-2xl bg-black/40 p-4 border border-white/10 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Telemetry & Code</span>
            <p className="text-sm font-mono text-cyan-300">JetBrains Mono</p>
            <p className="text-slate-400 text-[11px]">Tabular figures (<code className="text-white">tabular-nums</code>) for jitter-free download MB/s progress.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
