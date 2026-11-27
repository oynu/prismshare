import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  Download, 
  Check, 
  Sparkles, 
  Play, 
  Pause, 
  Music, 
  ShieldCheck, 
  FolderHeart, 
  RefreshCw, 
  Share2, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  HardDriveDownload,
  Film,
  Music2,
  Image as ImageIcon,
  CheckCircle2
} from 'lucide-react';
import { 
  TikTokMetadata, 
  DownloadStream, 
  DownloadJob, 
  DeviceFrameType, 
  AppViewMode 
} from '../types';
import { TikTokEngine } from '../services/tiktokEngine';
import { SAMPLE_TIKTOK_VIDEOS } from '../data/mockVideos';
import { haptics } from '../services/haptics';
import { TikTokMockApp } from './TikTokMockApp';
import { ShareSheetModal } from './ShareSheetModal';

interface MobileSimulatorProps {
  deviceFrame: DeviceFrameType;
  sharedUrlFromParent?: string;
  onOpenShareDemo: () => void;
}

export const MobileSimulator: React.FC<MobileSimulatorProps> = ({
  deviceFrame,
  sharedUrlFromParent,
  onOpenShareDemo,
}) => {
  // App views: 'prismshare' or 'tiktok_share_demo'
  const [viewMode, setViewMode] = useState<AppViewMode>('prismshare');
  const [currentTab, setCurrentTab] = useState<'extract' | 'vault'>('extract');

  // Input & validation
  const [urlInput, setUrlInput] = useState<string>('https://www.tiktok.com/@alexcreates/video/7392819284192041289');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeMetadata, setActiveMetadata] = useState<TikTokMetadata | null>(SAMPLE_TIKTOK_VIDEOS[0]);
  const [selectedStream, setSelectedStream] = useState<DownloadStream>(SAMPLE_TIKTOK_VIDEOS[0].streams[0]);
  
  // Download execution state
  const [downloadJob, setDownloadJob] = useState<DownloadJob | null>(null);
  const [savedVault, setSavedVault] = useState<DownloadJob[]>([]);
  const [showShareSheet, setShowShareSheet] = useState<boolean>(false);
  const [clipboardDetectedUrl, setClipboardDetectedUrl] = useState<string | null>(null);
  const [showPreviewPlayer, setShowPreviewPlayer] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const videoPlayerRef = useRef<HTMLVideoElement>(null);

  // Time for mobile status bar
  const [currentTime, setCurrentTime] = useState<string>('9:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  // Handle incoming URL from external demo / share intent
  useEffect(() => {
    if (sharedUrlFromParent) {
      handleDirectUrlProcessing(sharedUrlFromParent, 'Native Share Intent');
    }
  }, [sharedUrlFromParent]);

  // Check clipboard when switching to PrismShare (Way 1 simulation)
  const checkClipboard = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        const validation = TikTokEngine.validateUrl(text);
        if (validation.isValid && validation.cleanUrl !== urlInput) {
          setClipboardDetectedUrl(validation.cleanUrl);
          haptics.lightImpact();
        }
      }
    } catch {
      // Permission blocked or unsupported in iframe
    }
  };

  const handlePasteFromClipboard = async () => {
    haptics.mediumImpact();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        const validation = TikTokEngine.validateUrl(text);
        if (validation.isValid) {
          setUrlInput(validation.cleanUrl);
          handleDirectUrlProcessing(validation.cleanUrl, 'Clipboard Paste');
          setClipboardDetectedUrl(null);
          return;
        }
      }
    } catch {}

    // Fallback if browser clipboard read is denied
    if (clipboardDetectedUrl) {
      setUrlInput(clipboardDetectedUrl);
      handleDirectUrlProcessing(clipboardDetectedUrl, 'Clipboard Auto-Detect');
      setClipboardDetectedUrl(null);
    } else {
      // Select next sample video for seamless demonstration
      const nextSample = SAMPLE_TIKTOK_VIDEOS[1];
      setUrlInput(nextSample.sourceUrl);
      handleDirectUrlProcessing(nextSample.sourceUrl, 'Instant Demo Sample');
    }
  };

  const handleDirectUrlProcessing = async (targetUrl: string, sourceLabel: string) => {
    setIsAnalyzing(true);
    setViewMode('prismshare');
    setCurrentTab('extract');
    haptics.mediumImpact();

    try {
      const { data } = await TikTokEngine.fetchMetadata(targetUrl);
      setActiveMetadata(data);
      setSelectedStream(data.streams[0]);
      setIsAnalyzing(false);
      haptics.successNotification();
    } catch (err: unknown) {
      setIsAnalyzing(false);
      console.error(err);
    }
  };

  const handleStartDownload = async () => {
    if (!activeMetadata || !selectedStream) return;
    haptics.heavyImpact();

    const jobId = `job_${Date.now()}`;
    const initialJob: DownloadJob = {
      id: jobId,
      metadata: activeMetadata,
      selectedStream,
      progress: 0,
      downloadSpeed: '0 MB/s',
      downloadedBytes: '0 MB',
      totalBytes: selectedStream.sizeEstimate,
      status: 'downloading',
      savedToGallery: false,
    };

    setDownloadJob(initialJob);

    try {
      const result = await TikTokEngine.downloadStream(
        selectedStream,
        activeMetadata,
        (progress, speed, downloadedBytes) => {
          setDownloadJob((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              progress,
              downloadSpeed: speed,
              downloadedBytes,
              status: progress < 100 ? 'downloading' : 'saving_gallery',
            };
          });
        }
      );

      // Complete download state and simulate saving to native gallery
      setTimeout(() => {
        haptics.successNotification();
        const completedJob: DownloadJob = {
          ...initialJob,
          progress: 100,
          downloadSpeed: 'Complete',
          status: 'completed',
          savedToGallery: true,
          blobUrl: result.blobUrl,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setDownloadJob(completedJob);
        setSavedVault((prev) => [completedJob, ...prev]);
      }, 400);

    } catch (err: unknown) {
      setDownloadJob((prev) => prev ? { ...prev, status: 'error', errorMessage: 'Download failed' } : null);
    }
  };

  const handleTriggerRealBrowserFile = () => {
    if (downloadJob && selectedStream && activeMetadata) {
      haptics.lightImpact();
      const filename = `PrismShare_${activeMetadata.author.uniqueId}_${selectedStream.id}.${selectedStream.format}`;
      TikTokEngine.triggerBrowserDownload(selectedStream.streamUrl, filename);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-2 sm:p-6 lg:p-8">
      {/* Interactive Mode & Way Switcher Ribbon */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center rounded-xl bg-white/5 p-1 border border-white/10 backdrop-blur-md">
          <button
            onClick={() => {
              setViewMode('prismshare');
              haptics.lightImpact();
            }}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'prismshare'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>PrismShare App</span>
          </button>

          <button
            onClick={() => {
              setViewMode('tiktok_share_demo');
              haptics.lightImpact();
            }}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'tiktok_share_demo'
                ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/25'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>TikTok App (Way 2 Demo)</span>
          </button>
        </div>

        {/* Quick sample pickers */}
        <div className="hidden md:flex items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium mr-1">Quick Test:</span>
          {SAMPLE_TIKTOK_VIDEOS.map((vid, idx) => (
            <button
              key={vid.id}
              onClick={() => {
                setUrlInput(vid.sourceUrl);
                handleDirectUrlProcessing(vid.sourceUrl, 'Quick Sample');
              }}
              className="rounded-md bg-white/5 px-2.5 py-1 text-slate-300 border border-white/10 hover:bg-white/10 hover:border-cyan-500/40 transition-colors"
            >
              {idx === 0 ? 'Restricted Tech' : idx === 1 ? 'Viral Ramen' : 'Drone 4K'}
            </button>
          ))}
        </div>
      </div>

      {/* Device Frame Wrapper */}
      <div 
        className={`relative transition-all duration-300 ${
          deviceFrame === 'canvas'
            ? 'w-full max-w-xl min-h-[780px] rounded-[36px] bg-[#0c0f17] border border-white/15 p-4 shadow-2xl'
            : deviceFrame === 'pixel9'
            ? 'w-[390px] h-[810px] rounded-[48px] bg-[#0c0f17] border-[10px] border-[#22283a] shadow-2xl shadow-cyan-950/40 ring-1 ring-white/20'
            : 'w-[400px] h-[820px] rounded-[52px] bg-[#0c0f17] border-[12px] border-[#1d2232] shadow-2xl shadow-cyan-950/40 ring-1 ring-white/20'
        } overflow-hidden flex flex-col`}
      >
        {/* Device Hardware Bezels / Dynamic Island */}
        {deviceFrame !== 'canvas' && (
          <div className="relative z-40 w-full pt-3 px-7 flex items-center justify-between text-white select-none shrink-0">
            {/* Clock */}
            <span className="text-xs font-semibold tracking-tight">{currentTime}</span>

            {/* Dynamic Island / Punch Hole */}
            {deviceFrame === 'iphone16' ? (
              <div className="flex items-center justify-center h-7 w-28 rounded-full bg-black border border-white/10 shadow-inner">
                <div className="h-2.5 w-2.5 rounded-full bg-[#111] mr-3" />
                <div className="h-2 w-2 rounded-full bg-cyan-950 border border-cyan-800" />
              </div>
            ) : (
              <div className="h-4 w-4 rounded-full bg-black border border-white/10" />
            )}

            {/* Status Icons */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] font-bold">5G</span>
              <div className="h-2.5 w-5 rounded-sm border border-white/80 p-0.5 flex items-center">
                <div className="h-full w-full bg-white rounded-xs" />
              </div>
            </div>
          </div>
        )}

        {/* Ambient Liquid Glass Mesh Orbs in Background */}
        <div className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute top-1/3 -right-20 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        {/* MAIN SCREEN BODY */}
        <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
          {viewMode === 'tiktok_share_demo' ? (
            /* TIKTOK APP FEED SIMULATOR (WAY 2 DEMO) */
            <TikTokMockApp
              video={activeMetadata || SAMPLE_TIKTOK_VIDEOS[0]}
              onOpenShareSheet={() => setShowShareSheet(true)}
              onBackToPrismShare={() => setViewMode('prismshare')}
            />
          ) : (
            /* PRISMSHARE LIQUID GLASS INTERFACE */
            <div className="flex flex-col flex-1 p-4 pb-20 space-y-4">
              {/* Liquid Top App Bar */}
              <div className="flex items-center justify-between pt-1 pb-1">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 shadow-md shadow-cyan-500/30">
                    <Share2 className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white tracking-tight">PrismShare</h2>
                    <p className="text-[10px] text-cyan-400 font-medium">Bypass · Clean MP4</p>
                  </div>
                </div>

                {/* Sub Tab Switcher: Downloader vs Vault */}
                <div className="flex items-center rounded-xl bg-white/5 p-0.5 border border-white/10">
                  <button
                    onClick={() => {
                      setCurrentTab('extract');
                      haptics.lightImpact();
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      currentTab === 'extract' ? 'bg-white/15 text-white' : 'text-slate-400'
                    }`}
                  >
                    Extract
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab('vault');
                      haptics.lightImpact();
                    }}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      currentTab === 'vault' ? 'bg-white/15 text-white' : 'text-slate-400'
                    }`}
                  >
                    <FolderHeart className="h-3 w-3" />
                    <span>Vault ({savedVault.length})</span>
                  </button>
                </div>
              </div>

              {/* Way 1: Clipboard Auto-Detect Floating Pill (Liquid Glow) */}
              {clipboardDetectedUrl && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-violet-500/20 p-3 border border-cyan-400/40 backdrop-blur-xl shadow-lg shadow-cyan-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300">
                        <Clipboard className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-white">TikTok Link on Clipboard</p>
                        <p className="text-[10px] text-cyan-300 truncate max-w-[170px]">{clipboardDetectedUrl}</p>
                      </div>
                    </div>
                    <button
                      onClick={handlePasteFromClipboard}
                      className="rounded-lg bg-cyan-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-md shadow-cyan-500/30 hover:bg-cyan-400 transition-colors"
                    >
                      Extract
                    </button>
                  </div>
                </motion.div>
              )}

              {currentTab === 'extract' ? (
                <>
                  {/* Way 1: URL Input & Paste Glass Box */}
                  <div className="rounded-2xl liquid-glass p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] font-medium text-slate-400">Way 1: Paste Video URL</span>
                      <button
                        onClick={handlePasteFromClipboard}
                        className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                      >
                        <Clipboard className="h-3 w-3" />
                        <span>Paste Clipboard</span>
                      </button>
                    </div>

                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://www.tiktok.com/@user/video/..."
                        className="w-full rounded-xl bg-black/40 px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 border border-white/10 focus:border-cyan-400 focus:outline-none"
                      />
                      {urlInput && (
                        <button
                          onClick={() => setUrlInput('')}
                          className="absolute right-2.5 text-xs text-slate-400 hover:text-white"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <button
                      disabled={isAnalyzing}
                      onClick={() => handleDirectUrlProcessing(urlInput, 'Manual Input')}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Decrypting Watermark-Free Streams...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Analyze & Fetch Clean Streams</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Video Analysis Result Card (Liquid Glass Elevated) */}
                  {activeMetadata && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-3xl liquid-glass-elevated p-4 space-y-3.5"
                    >
                      {/* Creator Info & Restriction Bypass Badge */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={activeMetadata.author.avatar}
                            alt={activeMetadata.author.nickname}
                            className="h-10 w-10 rounded-full object-cover border border-cyan-400/30"
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <h3 className="text-xs font-bold text-white">{activeMetadata.author.nickname}</h3>
                              {activeMetadata.author.verified && (
                                <CheckCircle2 className="h-3 w-3 text-cyan-400" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400">@{activeMetadata.author.uniqueId}</p>
                          </div>
                        </div>

                        {/* Bypass Status Pill */}
                        <div className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          <span>Restriction Unlocked</span>
                        </div>
                      </div>

                      {/* Video Title & Metrics */}
                      <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                        {activeMetadata.title}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 border-y border-white/5 py-1.5">
                        <span>{activeMetadata.stats.diggCount} likes</span>
                        <span>·</span>
                        <span>{activeMetadata.stats.commentCount} comments</span>
                        <span>·</span>
                        <span>{activeMetadata.stats.shareCount} shares</span>
                      </div>

                      {/* Video Preview & Player Toggle */}
                      <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/60 border border-white/10 group">
                        {showPreviewPlayer ? (
                          <video
                            ref={videoPlayerRef}
                            src={selectedStream.streamUrl}
                            controls
                            autoPlay
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <>
                            <img
                              src={activeMetadata.coverUrl}
                              alt={activeMetadata.title}
                              className="h-full w-full object-cover opacity-80"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            
                            <button
                              onClick={() => {
                                setShowPreviewPlayer(true);
                                haptics.lightImpact();
                              }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/80 text-white backdrop-blur-md shadow-xl group-hover:scale-110 transition-transform">
                                <Play className="h-5 w-5 ml-0.5" />
                              </div>
                            </button>

                            <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                              <span className="flex items-center gap-1">
                                <Film className="h-3 w-3 text-cyan-400" />
                                Clean 1080p Stream
                              </span>
                              <span className="bg-black/60 px-2 py-0.5 rounded-md font-mono text-[10px]">
                                00:{activeMetadata.duration < 10 ? `0${activeMetadata.duration}` : activeMetadata.duration}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Multi-Quality Stream Selector */}
                      <div className="space-y-2 pt-1">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Select Stream Quality
                        </label>
                        <div className="grid grid-cols-1 gap-1.5">
                          {activeMetadata.streams.map((stream) => {
                            const isSelected = selectedStream.id === stream.id;
                            return (
                              <button
                                key={stream.id}
                                onClick={() => {
                                  setSelectedStream(stream);
                                  haptics.lightImpact();
                                }}
                                className={`flex items-center justify-between p-2.5 rounded-xl transition-all text-left ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/15 border border-cyan-400/50 shadow-md shadow-cyan-500/10'
                                    : 'bg-white/5 border border-white/5 hover:bg-white/10'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                                    isSelected ? 'bg-cyan-400 text-black' : 'bg-white/10 text-slate-400'
                                  }`}>
                                    {stream.format === 'mp4' ? (
                                      <Film className="h-3.5 w-3.5" />
                                    ) : stream.format === 'mp3' ? (
                                      <Music2 className="h-3.5 w-3.5" />
                                    ) : (
                                      <ImageIcon className="h-3.5 w-3.5" />
                                    )}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                                        {stream.label}
                                      </span>
                                      {stream.badge && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/30 text-cyan-300 font-bold">
                                          {stream.badge}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-slate-400">{stream.sublabel}</p>
                                  </div>
                                </div>
                                <span className="font-mono text-[11px] text-slate-300 font-medium">
                                  {stream.sizeEstimate}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Download Execution Button & Liquid Progress Bar */}
                      {downloadJob && downloadJob.status === 'downloading' ? (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                              <Download className="h-3.5 w-3.5 animate-bounce" />
                              Downloading Clean Stream...
                            </span>
                            <span className="font-mono text-white font-bold">{downloadJob.progress}%</span>
                          </div>

                          {/* Fluid Progress Bar */}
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
                        <div className="space-y-2.5 pt-2">
                          <div className="rounded-2xl bg-emerald-500/20 p-3 border border-emerald-500/40 text-emerald-200">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                              <div>
                                <p className="text-xs font-bold text-white">Saved to Device Camera Roll!</p>
                                <p className="text-[10px] text-emerald-300">
                                  Clean 1080p stream indexed into device gallery album "PrismShare".
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={handleTriggerRealBrowserFile}
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 p-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                            >
                              <HardDriveDownload className="h-3.5 w-3.5 text-cyan-400" />
                              <span>Save to File</span>
                            </button>
                            <button
                              onClick={() => {
                                setDownloadJob(null);
                                haptics.lightImpact();
                              }}
                              className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 p-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/30 transition-colors"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              <span>Download Another</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={handleStartDownload}
                          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 py-3 text-xs sm:text-sm font-bold text-white shadow-xl shadow-cyan-500/25 hover:from-cyan-300 hover:to-blue-500 active:scale-[0.98] transition-all"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download to Gallery ({selectedStream.sizeEstimate})</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </>
              ) : (
                /* VAULT / HISTORY TAB */
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <h3 className="text-xs font-bold text-white">Local Media Vault</h3>
                    <span className="text-[11px] text-slate-400">{savedVault.length} saved</span>
                  </div>

                  {savedVault.length === 0 ? (
                    <div className="rounded-2xl liquid-glass p-8 text-center space-y-2">
                      <FolderHeart className="h-10 w-10 text-slate-600 mx-auto" />
                      <p className="text-xs font-semibold text-slate-300">No media in vault yet</p>
                      <p className="text-[11px] text-slate-500">
                        Downloaded TikTok videos and audio tracks will appear here.
                      </p>
                      <button
                        onClick={() => {
                          setCurrentTab('extract');
                          handleStartDownload();
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-400"
                      >
                        <span>Download sample video now</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {savedVault.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-2xl liquid-glass p-3 border border-white/10"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.metadata.coverUrl}
                              alt={item.metadata.title}
                              className="h-12 w-12 rounded-xl object-cover"
                            />
                            <div>
                              <p className="text-xs font-bold text-white line-clamp-1">{item.metadata.title}</p>
                              <p className="text-[10px] text-slate-400">@{item.metadata.author.uniqueId} · {item.selectedStream.quality}</p>
                              <span className="text-[9px] text-emerald-400 font-semibold">Saved to Photos · {item.completedAt}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              haptics.lightImpact();
                              TikTokEngine.triggerBrowserDownload(
                                item.selectedStream.streamUrl,
                                `PrismShare_${item.metadata.author.uniqueId}.${item.selectedStream.format}`
                              );
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:text-white"
                          >
                            <HardDriveDownload className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Liquid Glass Bottom Nav Dock */}
        {viewMode === 'prismshare' && (
          <div className="relative z-30 shrink-0 border-t border-white/10 bg-[#0d101a]/90 backdrop-blur-xl px-6 py-2.5 flex items-center justify-around">
            <button
              onClick={() => {
                setCurrentTab('extract');
                haptics.lightImpact();
              }}
              className={`flex flex-col items-center gap-1 ${
                currentTab === 'extract' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Download className="h-4 w-4" />
              <span className="text-[10px]">Downloader</span>
            </button>

            <button
              onClick={() => {
                setViewMode('tiktok_share_demo');
                haptics.lightImpact();
              }}
              className="flex flex-col items-center gap-1 text-slate-400 hover:text-cyan-300"
            >
              <Share2 className="h-4 w-4" />
              <span className="text-[10px]">Share Demo</span>
            </button>

            <button
              onClick={() => {
                setCurrentTab('vault');
                haptics.lightImpact();
              }}
              className={`flex flex-col items-center gap-1 ${
                currentTab === 'vault' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FolderHeart className="h-4 w-4" />
              <span className="text-[10px]">Vault ({savedVault.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Share Sheet Modal (Way 2 simulation) */}
      <ShareSheetModal
        isOpen={showShareSheet}
        onClose={() => setShowShareSheet(false)}
        video={activeMetadata || SAMPLE_TIKTOK_VIDEOS[0]}
        onSelectPrismShare={(url) => {
          setShowShareSheet(false);
          setViewMode('prismshare');
          handleDirectUrlProcessing(url, 'Native Share Sheet Extension');
        }}
      />
    </div>
  );
};
