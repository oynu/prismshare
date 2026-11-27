import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Share2, 
  Copy, 
  MessageCircle, 
  Send, 
  Bookmark, 
  QrCode, 
  Download, 
  Sparkles,
  Check
} from 'lucide-react';
import { TikTokMetadata } from '../types';
import { haptics } from '../services/haptics';

interface ShareSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: TikTokMetadata;
  onSelectPrismShare: (url: string) => void;
}

export const ShareSheetModal: React.FC<ShareSheetModalProps> = ({
  isOpen,
  onClose,
  video,
  onSelectPrismShare,
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopyLink = () => {
    haptics.lightImpact();
    navigator.clipboard?.writeText(video.sourceUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrismShareClick = () => {
    haptics.mediumImpact();
    onSelectPrismShare(video.sourceUrl);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Modal Container: Native iOS 18 / Android 15 Sheet */}
          <motion.div
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="relative w-full max-w-md overflow-hidden rounded-t-[32px] sm:rounded-[32px] bg-[#161a24]/90 p-5 backdrop-blur-2xl border border-white/15 shadow-2xl z-10"
          >
            {/* Grab handle bar */}
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/20" />

            {/* Header info */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={video.coverUrl}
                  alt={video.title}
                  className="h-12 w-12 rounded-xl object-cover border border-white/10"
                />
                <div className="max-w-[220px]">
                  <p className="text-xs font-semibold text-white truncate">{video.title}</p>
                  <p className="text-[11px] text-slate-400">@{video.author.uniqueId} · TikTok</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Simulated Native Extension Callout Banner */}
            <div className="my-3 rounded-2xl bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-violet-500/15 p-3 border border-cyan-500/30">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-cyan-200">Native Share Extension (Way 2)</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Select PrismShare below to intercept the TikTok link via native OS Send Intent.
                  </p>
                </div>
              </div>
            </div>

            {/* App Targets Row with PrismShare Front & Center */}
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">Send To App</p>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {/* PrismShare Primary Target */}
              <button
                onClick={handlePrismShareClick}
                className="group flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition-all bg-gradient-to-b from-cyan-500/25 to-blue-600/20 border-2 border-cyan-400/60 shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95"
              >
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 via-sky-400 to-violet-600 text-white shadow-md shadow-cyan-500/40">
                  <Share2 className="h-6 w-6" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white">
                    ★
                  </span>
                </div>
                <span className="text-[11px] font-bold text-cyan-300 group-hover:text-cyan-200">PrismShare</span>
                <span className="text-[9px] text-emerald-400 font-medium">Bypass Clean</span>
              </button>

              {/* Messages */}
              <div className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 opacity-60">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-medium text-slate-300">Messages</span>
                <span className="text-[9px] text-slate-500">App</span>
              </div>

              {/* WhatsApp */}
              <div className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 opacity-60">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500 text-white shadow-sm">
                  <Send className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-medium text-slate-300">WhatsApp</span>
                <span className="text-[9px] text-slate-500">Chat</span>
              </div>

              {/* Native Save (Disabled in TikTok for restricted video) */}
              <div className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 opacity-40">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-slate-400">
                  <Download className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-medium text-slate-400 line-through">Save Video</span>
                <span className="text-[9px] text-rose-400 font-medium">Restricted</span>
              </div>
            </div>

            {/* Quick Actions Row */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <button
                onClick={handleCopyLink}
                className="flex w-full items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Copy className="h-4 w-4 text-cyan-400" />
                  <span>{copied ? 'Link Copied to Clipboard!' : 'Copy TikTok Video Link'}</span>
                </div>
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <span className="text-[10px] text-slate-400">Way 1</span>}
              </button>

              <button
                onClick={handlePrismShareClick}
                className="flex w-full items-center justify-between rounded-xl bg-cyan-500/15 px-3 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 transition-colors border border-cyan-500/30"
              >
                <div className="flex items-center gap-2.5">
                  <Share2 className="h-4 w-4 text-cyan-300" />
                  <span>Open directly in PrismShare Extension</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Fast Track</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
