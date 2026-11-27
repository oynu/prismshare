import React, { useState } from 'react';
import { 
  FolderHeart, 
  HardDriveDownload, 
  Share2, 
  Trash2, 
  Film, 
  Music2, 
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { DownloadJob } from '../types';
import { TikTokEngine } from '../services/tiktokEngine';
import { haptics } from '../services/haptics';

interface VaultTabProps {
  savedVault: DownloadJob[];
  onRemoveItem: (id: string) => void;
  onGoToDownloader: () => void;
}

export const VaultTab: React.FC<VaultTabProps> = ({
  savedVault,
  onRemoveItem,
  onGoToDownloader,
}) => {
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(null);

  const handleShareItem = async (item: DownloadJob) => {
    haptics.lightImpact();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: item.metadata.title,
          text: `Clean TikTok media by @${item.metadata.author.uniqueId}`,
          url: item.selectedStream.streamUrl,
        });
      } catch {}
    } else {
      // Trigger download
      TikTokEngine.triggerBrowserDownload(
        item.selectedStream.streamUrl,
        `PrismShare_${item.metadata.author.uniqueId}.${item.selectedStream.format}`
      );
    }
  };

  const handleDownloadFile = (item: DownloadJob) => {
    haptics.lightImpact();
    TikTokEngine.triggerBrowserDownload(
      item.selectedStream.streamUrl,
      `PrismShare_${item.metadata.author.uniqueId}_${item.selectedStream.quality.replace(/\s+/g, '_')}.${item.selectedStream.format}`
    );
  };

  return (
    <div className="space-y-4">
      {/* Vault Header Stats */}
      <div className="flex items-center justify-between pb-1">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <FolderHeart className="h-4 w-4 text-cyan-400" />
            <span>Local Media Vault</span>
          </h2>
          <p className="text-[11px] text-slate-400">Indexed camera roll storage</p>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-cyan-300 font-semibold border border-white/10">
          {savedVault.length} items
        </span>
      </div>

      {savedVault.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl liquid-glass p-8 text-center space-y-3 border border-white/10">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/5 mx-auto border border-white/10">
            <FolderHeart className="h-8 w-8 text-slate-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Media Vault is Empty</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
              Downloaded TikTok clean videos and MP3 tracks will be indexed here for offline viewing and sharing.
            </p>
          </div>
          <button
            onClick={() => {
              haptics.lightImpact();
              onGoToDownloader();
            }}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
          >
            <span>Extract First Video</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        /* Vault Items List */
        <div className="space-y-2.5">
          {savedVault.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl liquid-glass p-3 border border-white/10 space-y-2.5 transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                {/* Thumbnail & Info */}
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-black/60 shrink-0 border border-white/10">
                    <img
                      src={item.metadata.coverUrl}
                      alt={item.metadata.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      {item.selectedStream.format === 'mp3' ? (
                        <Music2 className="h-5 w-5 text-white/80" />
                      ) : (
                        <Film className="h-5 w-5 text-white/80" />
                      )}
                    </div>
                  </div>

                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-white truncate">{item.metadata.title}</p>
                    <p className="text-[10px] text-slate-400">
                      @{item.metadata.author.uniqueId} · <span className="text-cyan-300 font-medium">{item.selectedStream.quality}</span>
                    </p>
                    <p className="text-[9px] text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      Saved · {item.completedAt || 'Today'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleShareItem(item)}
                    title="Share Media"
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 active:scale-95 transition-all"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDownloadFile(item)}
                    title="Save to Disk"
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20 active:scale-95 transition-all"
                  >
                    <HardDriveDownload className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      haptics.lightImpact();
                      onRemoveItem(item.id);
                    }}
                    title="Delete"
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 active:scale-95 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Inline media playback expandable */}
              {activePlaybackId === item.id ? (
                <div className="pt-2 border-t border-white/10">
                  <video
                    src={item.selectedStream.streamUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full rounded-xl max-h-48 object-cover bg-black"
                  />
                  <button
                    onClick={() => setActivePlaybackId(null)}
                    className="w-full text-center text-[10px] text-slate-400 hover:text-white mt-1 py-1"
                  >
                    Close Preview
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    haptics.lightImpact();
                    setActivePlaybackId(item.id);
                  }}
                  className="w-full text-center text-[11px] font-medium text-cyan-400 hover:text-cyan-300 py-1 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
                >
                  Play In Vault
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
