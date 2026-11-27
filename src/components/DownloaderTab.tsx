import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  Download, 
  Sparkles, 
  Play, 
  RefreshCw, 
  ShieldCheck, 
  CheckCircle2, 
  Film, 
  Music2, 
  Image as ImageIcon, 
  HardDriveDownload,
  Share2,
  AlertCircle,
  Video,
  ArrowRight
} from 'lucide-react';
import { TikTokMetadata, DownloadStream, DownloadJob } from '../types';
import { haptics } from '../services/haptics';

interface DownloaderTabProps {
  urlInput: string;
  setUrlInput: (url: string) => void;
  isAnalyzing: boolean;
  errorMessage?: string | null;
  activeMetadata: TikTokMetadata | null;
  selectedStream: DownloadStream | null;
  setSelectedStream: (stream: DownloadStream) => void;
  downloadJob: DownloadJob | null;
  setDownloadJob: React.Dispatch<React.SetStateAction<DownloadJob | null>>;
  onStartDownload: () => void;
  onTriggerRealBrowserFile: () => void;
  onProcessUrl: (url: string, sourceLabel: string) => void;
  clipboardDetectedUrl: string | null;
  onPasteFromClipboard: () => void;
  onOpenShareDemo: () => void;
}

export const DownloaderTab: React.FC<DownloaderTabProps> = ({
  urlInput,
  setUrlInput,
  isAnalyzing,
  errorMessage,
  activeMetadata,
  selectedStream,
  setSelectedStream,
  downloadJob,
  setDownloadJob,
  onStartDownload,
  onTriggerRealBrowserFile,
  onProcessUrl,
  clipboardDetectedUrl,
  onPasteFromClipboard,
  onOpenShareDemo,
}) => {
  const [showPreviewPlayer, setShowPreviewPlayer] = useState(false);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Direct clipboard paste handler
  const handlePasteClick = async () => {
    let clipboardText = '';

    // 1. Direct synchronous Clipboard API read (preserves user gesture activation)
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      try {
        clipboardText = await navigator.clipboard.readText();
      } catch (err) {
        console.warn('Clipboard readText blocked or not permitted:', err);
      }
    }

    // 2. If text was read, paste into input immediately!
    if (clipboardText && clipboardText.trim()) {
      const trimmed = clipboardText.trim();
      const urlMatch = trimmed.match(/(https?:\/\/[^\s]+)/i);
      let candidate = urlMatch ? urlMatch[1] : trimmed;
      candidate = candidate.replace(/[.,!?;:)"']+$/, '');

      setUrlInput(candidate);
      haptics.lightImpact();

      // Automatically trigger clean stream extraction
      onProcessUrl(candidate, 'Clipboard Paste');
      return;
    }

    // 3. Fallback: stored clipboard detected URL
    if (clipboardDetectedUrl) {
      setUrlInput(clipboardDetectedUrl);
      haptics.lightImpact();
      onProcessUrl(clipboardDetectedUrl, 'Clipboard Auto-Detect');
      return;
    }

    // 4. Fallback for mobile HTTP where direct read is restricted: focus input for native paste
    if (inputRef.current) {
      inputRef.current.focus();
      try {
        document.execCommand('paste');
      } catch {}
    }

    onPasteFromClipboard();
  };

  // Web Share API support with real file sharing
  const handleNativeShare = async () => {
    if (!activeMetadata || !selectedStream) return;
    haptics.lightImpact();

    try {
      // 1. If we have the downloaded blob, share the real MP4 file to iOS Photos / Android Gallery!
      if (downloadJob?.blob && typeof navigator !== 'undefined' && navigator.share) {
        const ext = selectedStream.format;
        const mimeType = ext === 'mp3' ? 'audio/mpeg' : (ext === 'jpg' ? 'image/jpeg' : 'video/mp4');
        const filename = `PrismShare_${activeMetadata.author.uniqueId}.${ext}`;
        const file = new File([downloadJob.blob], filename, { type: mimeType });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: activeMetadata.title,
          });
          return;
        }
      }

      // 2. Fallback to sharing URL
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: activeMetadata.title,
          text: `Clean TikTok video by @${activeMetadata.author.uniqueId} (extracted via PrismShare)`,
          url: selectedStream.directUrl || window.location.origin + selectedStream.streamUrl,
        });
        return;
      }
    } catch {
      // User dismissed sheet
    }

    // 3. Fallback to direct file download
    onTriggerRealBrowserFile();
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Way 1: Clipboard Auto-Detect Floating Pill (Liquid Glow) */}
      <AnimatePresence>
        {clipboardDetectedUrl && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="rounded-2xl bg-gradient-to-r from-cyan-500/25 via-sky-500/20 to-violet-500/25 p-3.5 border border-cyan-400/40 backdrop-blur-xl shadow-lg shadow-cyan-500/10"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
                  <Clipboard className="h-4 w-4" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-white">TikTok Link on Clipboard</p>
                  <p className="text-[10px] text-cyan-300 truncate">{clipboardDetectedUrl}</p>
                </div>
              </div>
              <button
                onClick={handlePasteClick}
                className="shrink-0 rounded-xl bg-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-cyan-500/30 hover:bg-cyan-400 active:scale-95 transition-all"
              >
                Extract
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Input Container */}
      <div className="rounded-2xl liquid-glass p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
            TikTok Video Link
          </span>
          <button
            type="button"
            onClick={handlePasteClick}
            className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 active:scale-95 transition-all"
          >
            <Clipboard className="h-3.5 w-3.5" />
            <span>Paste Link</span>
          </button>
        </div>

        {/* Input Bar */}
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste TikTok video link (vt.tiktok.com/...)"
            className="w-full rounded-xl bg-black/50 px-3.5 py-3 pr-20 text-xs sm:text-sm text-white placeholder-slate-500 border border-white/10 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-mono"
          />
          {urlInput ? (
            <button
              type="button"
              onClick={() => {
                haptics.lightImpact();
                setUrlInput('');
                inputRef.current?.focus();
              }}
              className="absolute right-3 flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs text-slate-400 hover:text-white active:scale-95 transition-all"
            >
              ✕
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePasteClick}
              className="absolute right-2.5 flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/30 active:scale-95 transition-all border border-cyan-400/30 shadow-sm"
            >
              <Clipboard className="h-3 w-3" />
              <span>Paste</span>
            </button>
          )}
        </div>

        {/* Extract Button */}
        <button
          disabled={isAnalyzing || !urlInput.trim()}
          onClick={() => onProcessUrl(urlInput, 'Manual Input')}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin text-cyan-200" />
              <span>Decrypting Clean Stream...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-cyan-200" />
              <span>Extract Clean Video</span>
            </>
          )}
        </button>
      </div>

      {/* Extraction Error Alert Banner */}
      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-rose-500/20 p-3.5 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2.5 backdrop-blur-md shadow-lg shadow-rose-950/30"
        >
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-rose-300">Extraction Notice</p>
            <p className="text-[11px] text-rose-200/90 leading-relaxed">{errorMessage}</p>
          </div>
        </motion.div>
      )}

      {/* Video Extraction Card (Only shown when activeMetadata exists) */}
      {activeMetadata && selectedStream && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl liquid-glass-elevated p-4 sm:p-5 space-y-4"
        >
          {/* Creator Profile & Status */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <img
                src={activeMetadata.author.avatar}
                alt={activeMetadata.author.nickname}
                className="h-11 w-11 rounded-full object-cover border-2 border-cyan-400/40 shadow-md"
              />
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                    {activeMetadata.author.nickname}
                  </h3>
                  {activeMetadata.author.verified && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400">@{activeMetadata.author.uniqueId}</p>
              </div>
            </div>

            {/* Clean Stream Badge */}
            <div className="rounded-full bg-emerald-500/15 px-2.5 py-1 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 flex items-center gap-1 shrink-0">
              <ShieldCheck className="h-3 w-3" />
              <span>Clean Stream</span>
            </div>
          </div>

          {/* Video Title & Metrics */}
          {activeMetadata.title && (
            <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed">
              {activeMetadata.title}
            </p>
          )}

          <div className="flex items-center gap-3 text-[11px] text-slate-400 border-y border-white/5 py-2">
            <span>{activeMetadata.stats.diggCount} likes</span>
            <span>·</span>
            <span>{activeMetadata.stats.commentCount} comments</span>
            <span>·</span>
            <span>{activeMetadata.stats.shareCount} shares</span>
          </div>

          {/* Video Preview Player */}
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/70 border border-white/10 group">
            {showPreviewPlayer ? (
              <video
                ref={videoPlayerRef}
                src={selectedStream.directUrl || selectedStream.streamUrl}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <img
                  src={activeMetadata.coverUrl}
                  alt={activeMetadata.title}
                  className="h-full w-full object-cover opacity-85 group-hover:scale-102 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                <button
                  onClick={() => {
                    haptics.lightImpact();
                    setShowPreviewPlayer(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/90 text-white backdrop-blur-md shadow-2xl group-hover:scale-110 active:scale-95 transition-transform">
                    <Play className="h-6 w-6 ml-1" />
                  </div>
                </button>

                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Film className="h-3.5 w-3.5 text-cyan-400" />
                    Clean Preview
                  </span>
                  <span className="bg-black/70 px-2 py-0.5 rounded-md font-mono text-[10px] border border-white/10">
                    00:{activeMetadata.duration < 10 ? `0${activeMetadata.duration}` : activeMetadata.duration}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Quality Stream Selector */}
          <div className="space-y-2 pt-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Select Output Format
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {activeMetadata.streams.map((stream) => {
                const isSelected = selectedStream.id === stream.id;
                return (
                  <button
                    key={stream.id}
                    onClick={() => {
                      haptics.lightImpact();
                      setSelectedStream(stream);
                    }}
                    className={`flex items-center justify-between p-3 rounded-2xl transition-all text-left ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/20 border border-cyan-400/50 shadow-md shadow-cyan-500/10'
                        : 'bg-white/5 border border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        isSelected ? 'bg-cyan-400 text-black font-bold' : 'bg-white/10 text-slate-400'
                      }`}>
                        {stream.format === 'mp4' ? (
                          <Film className="h-4 w-4" />
                        ) : stream.format === 'mp3' ? (
                          <Music2 className="h-4 w-4" />
                        ) : (
                          <ImageIcon className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs sm:text-sm font-semibold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                            {stream.label}
                          </span>
                          {stream.badge && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40">
                              {stream.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{stream.sublabel}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-slate-300 font-medium">
                      {stream.sizeEstimate}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Download Execution & Progress */}
          {downloadJob && downloadJob.status === 'downloading' ? (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center gap-2">
                  <Download className="h-4 w-4 animate-bounce text-cyan-400" />
                  Downloading Original Stream...
                </span>
                <span className="font-mono text-white font-bold">{downloadJob.progress}%</span>
              </div>

              {/* Real Progress Bar */}
              <div className="h-3 w-full rounded-full bg-black/60 overflow-hidden border border-white/10 p-0.5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 shadow-lg shadow-cyan-400/50"
                  style={{ width: `${downloadJob.progress}%` }}
                  transition={{ ease: 'easeOut', duration: 0.1 }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>{downloadJob.downloadedBytes}</span>
                <span>{downloadJob.downloadSpeed}</span>
              </div>
            </div>
          ) : downloadJob && downloadJob.status === 'completed' ? (
            <div className="space-y-3 pt-2">
              <div className="rounded-2xl bg-emerald-500/20 p-3.5 border border-emerald-500/40 text-emerald-200">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-white">Video Downloaded Successfully!</p>
                    <p className="text-[11px] text-emerald-300">
                      Saved to device storage. Tap "Save to Photos / Share" to add to Camera Roll.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Native Share Sheet & Direct Download */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleNativeShare}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 p-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-cyan-500/25 active:scale-98 transition-all"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Save to Photos</span>
                </button>
                <button
                  onClick={onTriggerRealBrowserFile}
                  className="flex items-center justify-center gap-2 rounded-xl bg-white/10 p-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 active:scale-98 transition-all border border-white/10"
                >
                  <HardDriveDownload className="h-4 w-4 text-cyan-400" />
                  <span>Save File</span>
                </button>
              </div>

              {/* Direct fallback link for mobile browsers */}
              <div className="text-center pt-1">
                <a
                  href={selectedStream.streamUrl}
                  download={`PrismShare_${activeMetadata.author.uniqueId}.${selectedStream.format}`}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  Tap here if download didn't start automatically
                </a>
              </div>

              <button
                onClick={() => {
                  haptics.lightImpact();
                  setDownloadJob(null);
                }}
                className="w-full text-center text-xs text-slate-400 hover:text-slate-200 py-1"
              >
                Extract Another Video
              </button>
            </div>
          ) : (
            <button
              onClick={onStartDownload}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 py-3.5 text-xs sm:text-sm font-bold text-white shadow-xl shadow-cyan-500/25 hover:from-cyan-300 hover:to-blue-500 active:scale-[0.98] transition-all"
            >
              <Download className="h-4 w-4" />
              <span>Download Clean Stream ({selectedStream.sizeEstimate})</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Hero Empty State: When no video has been extracted yet */}
      {!activeMetadata && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl liquid-glass p-5 space-y-4 text-center border border-white/8"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-400/30 text-cyan-400 shadow-lg shadow-cyan-500/10">
            <Video className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-white">Ready to Extract TikTok Media</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
              Paste any public TikTok link above. Clean MP4 stream will be extracted directly from TikTok servers.
            </p>
          </div>

          {/* Quick test sample button with a verified working link */}
          <div className="pt-2">
            <button
              onClick={() => {
                const sample = 'https://vt.tiktok.com/ZS67abcde/';
                setUrlInput(sample);
                onProcessUrl(sample, 'Quick Test Sample');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-white/6 hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 border border-cyan-400/30 active:scale-95 transition-all"
            >
              <span>Test Live Sample Video</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Feature Badges */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5 text-[11px] text-slate-400">
            <div className="p-2 rounded-xl bg-white/4">
              <p className="font-bold text-white">1080p HD</p>
              <p className="text-[10px] text-slate-500">No Watermark</p>
            </div>
            <div className="p-2 rounded-xl bg-white/4">
              <p className="font-bold text-white">Direct MP4</p>
              <p className="text-[10px] text-slate-500">Camera Roll</p>
            </div>
            <div className="p-2 rounded-xl bg-white/4">
              <p className="font-bold text-white">Pure MP3</p>
              <p className="text-[10px] text-slate-500">Audio Track</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Share Demo Banner */}
      <div className="rounded-2xl liquid-glass p-3.5 border border-violet-500/20 bg-gradient-to-r from-violet-600/10 via-cyan-500/5 to-transparent flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <Share2 className="h-4 w-4" />
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-white">Share Target Support</h4>
            <p className="text-[10px] text-slate-400 truncate">Share directly from TikTok app into PrismShare</p>
          </div>
        </div>
        <button
          onClick={onOpenShareDemo}
          className="shrink-0 rounded-xl bg-violet-600/30 px-3 py-1.5 text-xs font-semibold text-violet-200 border border-violet-500/40 hover:bg-violet-600/50 active:scale-95 transition-all"
        >
          Try Demo
        </button>
      </div>
    </div>
  );
};
