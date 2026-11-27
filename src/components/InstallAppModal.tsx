import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Smartphone, 
  Download, 
  Share, 
  PlusSquare, 
  CheckCircle2, 
  Copy, 
  Check, 
  Sparkles
} from 'lucide-react';
import { haptics } from '../services/haptics';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  deferredPrompt: any;
  onInstallAccepted: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  deferredPrompt,
  onInstallAccepted,
}) => {
  const [activeTab, setActiveTab] = useState<'pwa' | 'native'>('pwa');
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    // Check if app is running in standalone mode (installed PWA)
    const standalone = window.matchMedia('(display-mode: standalone)').matches || 
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);
  }, []);

  const handleInstallClick = async () => {
    haptics.mediumImpact();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onInstallAccepted();
        onClose();
      }
    }
  };

  const handleCopyCommand = (cmd: string, id: string) => {
    haptics.lightImpact();
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Sheet */}
        <motion.div
          initial={{ y: '100%', opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 350 }}
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] bg-[#101420]/95 p-6 backdrop-blur-2xl border border-white/15 shadow-2xl z-10 text-slate-100"
        >
          {/* Grab handle for mobile */}
          <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/20 sm:hidden" />

          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-violet-600 shadow-lg shadow-cyan-500/25">
                <Smartphone className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Install Phone App</h3>
                <p className="text-xs text-cyan-400">PrismShare on iOS & Android</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sub Switcher: 1-Tap PWA vs Native Capacitor */}
          <div className="my-4 flex rounded-xl bg-white/5 p-1 border border-white/10">
            <button
              onClick={() => {
                haptics.lightImpact();
                setActiveTab('pwa');
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                activeTab === 'pwa'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Instant Web App (PWA)
            </button>
            <button
              onClick={() => {
                haptics.lightImpact();
                setActiveTab('native');
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                activeTab === 'native'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Native Build (Capacitor)
            </button>
          </div>

          {activeTab === 'pwa' ? (
            <div className="space-y-4">
              {isStandalone ? (
                <div className="rounded-2xl bg-emerald-500/20 p-4 border border-emerald-500/40 text-emerald-200 flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-white">Already Installed!</h4>
                    <p className="text-xs text-emerald-300">
                      You are running PrismShare in native standalone mode.
                    </p>
                  </div>
                </div>
              ) : deferredPrompt ? (
                <div className="rounded-2xl liquid-glass p-4 text-center space-y-3">
                  <Sparkles className="h-8 w-8 text-cyan-400 mx-auto" />
                  <div>
                    <h4 className="text-sm font-bold text-white">1-Tap Install to Home Screen</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Installs directly as a full-screen mobile app with offline caching and native share target integration.
                    </p>
                  </div>
                  <button
                    onClick={handleInstallClick}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/30 hover:brightness-110 active:scale-98 transition-all"
                  >
                    <Download className="h-4 w-4" />
                    <span>Install PrismShare Now</span>
                  </button>
                </div>
              ) : (
                /* iOS or standard browser guide */
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">
                    Add PrismShare to your phone's home screen for the full borderless mobile app experience:
                  </p>

                  {/* iOS Instructions */}
                  <div className="rounded-2xl bg-white/5 p-4 border border-white/10 space-y-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      iPhone & iPad (Safari) {isIOS ? '• (Detected on your device)' : ''}
                    </span>
                    <ol className="space-y-2 text-xs text-slate-300">
                      <li className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">1</span>
                        <span>Tap the <strong className="text-white">Share</strong> button in Safari's bottom toolbar (<Share className="inline h-3.5 w-3.5 mx-1 text-cyan-400" />)</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">2</span>
                        <span>Scroll down and select <strong className="text-white">Add to Home Screen</strong> (<PlusSquare className="inline h-3.5 w-3.5 mx-1 text-cyan-400" />)</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">3</span>
                        <span>Tap <strong className="text-white">Add</strong> in the top right corner. Done!</span>
                      </li>
                    </ol>
                  </div>

                  {/* Android Instructions */}
                  <div className="rounded-2xl bg-white/5 p-4 border border-white/10 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      Android (Chrome) {!isIOS ? '• (Detected on your device)' : ''}
                    </span>
                    <p className="text-xs text-slate-300">
                      Tap the <strong className="text-white">three dots menu (⋮)</strong> in Chrome and tap <strong className="text-white">"Install app"</strong> or <strong className="text-white">"Add to Home screen"</strong>.
                    </p>
                  </div>
                </div>
              )}

              {/* Share Target Highlight */}
              <div className="rounded-2xl bg-gradient-to-r from-violet-600/15 via-cyan-500/10 to-transparent p-3.5 border border-violet-500/20 text-xs space-y-1">
                <span className="font-bold text-violet-300 flex items-center gap-1.5">
                  <Share className="h-3.5 w-3.5" />
                  Native Share Sheet Integration
                </span>
                <p className="text-slate-400 text-[11px]">
                  Once installed, PrismShare appears in your phone's native Share Sheet. You can share TikTok videos straight to PrismShare without copying links!
                </p>
              </div>
            </div>
          ) : (
            /* Native Capacitor packaging */
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Package PrismShare into a native iOS (<code className="text-cyan-300 font-mono">.ipa</code>) and Android (<code className="text-cyan-300 font-mono">.apk</code>) binary using Capacitor:
              </p>

              <div className="space-y-3 font-mono text-[11px]">
                <div className="rounded-xl bg-black/60 p-3 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Step 1: Build Web Assets</span>
                    <button
                      onClick={() => handleCopyCommand('npm run build', 'c1')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedCmd === 'c1' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <p className="text-cyan-300">npm run build</p>
                </div>

                <div className="rounded-xl bg-black/60 p-3 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Step 2: Add Native Platforms</span>
                    <button
                      onClick={() => handleCopyCommand('npx cap add ios && npx cap add android', 'c2')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedCmd === 'c2' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <p className="text-cyan-300">npx cap add ios && npx cap add android</p>
                </div>

                <div className="rounded-xl bg-black/60 p-3 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Step 3: Open in Xcode / Android Studio</span>
                    <button
                      onClick={() => handleCopyCommand('npx cap open ios', 'c3')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedCmd === 'c3' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <p className="text-cyan-300">npx cap open ios  # or npx cap open android</p>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 p-3 text-[11px] text-slate-400 border border-white/10">
                <p>
                  A configured <code className="text-violet-300 font-mono">capacitor.config.ts</code> is included with app ID <code className="text-violet-300 font-mono">com.prismshare.app</code>.
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 pt-3 border-t border-white/10 flex justify-end">
            <button
              onClick={onClose}
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
