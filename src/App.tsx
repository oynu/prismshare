import React, { useState, useEffect } from 'react';
import { PhoneHeader } from './components/PhoneHeader';
import { BottomNavBar } from './components/BottomNavBar';
import { DownloaderTab } from './components/DownloaderTab';
import { VaultTab } from './components/VaultTab';
import { TikTokMockApp } from './components/TikTokMockApp';
import { ShareSheetModal } from './components/ShareSheetModal';
import { InstallAppModal } from './components/InstallAppModal';
import { ArchitectureBlueprint } from './components/ArchitectureBlueprint';
import { CodebaseHub } from './components/CodebaseHub';
import { 
  TikTokMetadata, 
  DownloadStream, 
  DownloadJob, 
  DeviceFrameType, 
  MobileTab 
} from './types';
import { TikTokEngine } from './services/tiktokEngine';
import { SAMPLE_TIKTOK_VIDEOS } from './data/mockVideos';
import { haptics } from './services/haptics';
import { 
  Smartphone, 
  Share2, 
  Download
} from 'lucide-react';

export default function App() {
  // Navigation & Frame Modes
  const [activeTab, setActiveTab] = useState<MobileTab>('downloader');
  const [deviceFrame, setDeviceFrame] = useState<DeviceFrameType>('iphone16');
  const [isDesktop, setIsDesktop] = useState(false);

  // Core Media Extraction States
  const [urlInput, setUrlInput] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [activeMetadata, setActiveMetadata] = useState<TikTokMetadata | null>(null);
  const [selectedStream, setSelectedStream] = useState<DownloadStream | null>(null);

  // Download & Vault States
  const [downloadJob, setDownloadJob] = useState<DownloadJob | null>(null);
  const [savedVault, setSavedVault] = useState<DownloadJob[]>([]);
  const [clipboardDetectedUrl, setClipboardDetectedUrl] = useState<string | null>(null);

  // Modals
  const [showShareSheet, setShowShareSheet] = useState<boolean>(false);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);

  // PWA & Standalone Detection
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);

  // 1. Detect Desktop viewport and Standalone display mode
  useEffect(() => {
    const checkViewport = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    const standalone = window.matchMedia('(display-mode: standalone)').matches || 
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);

    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // 2. Handle PWA BeforeInstallPrompt Event
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPwa(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  // 3. Web Share Target & Query Parameters Ingestion
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('url') || params.get('text');
    const tabParam = params.get('tab') as MobileTab | null;

    if (tabParam && ['downloader', 'vault', 'tiktok_feed', 'blueprint', 'codebase'].includes(tabParam)) {
      setActiveTab(tabParam);
    }

    if (sharedUrl) {
      const validation = TikTokEngine.validateUrl(sharedUrl);
      if (validation.isValid) {
        setUrlInput(validation.cleanUrl);
        handleDirectUrlProcessing(validation.cleanUrl, 'Native OS Share Target');
        setActiveTab('downloader');
        // Clean URL to avoid duplicate triggers on reload
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch {}
      }
    }
  }, []);

  // 4. Background Clipboard Monitoring on Focus / Resume (Way 1)
  useEffect(() => {
    const checkClipboardOnFocus = async () => {
      if (document.visibilityState === 'visible') {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
            const text = await navigator.clipboard.readText();
            const validation = TikTokEngine.validateUrl(text);
            if (validation.isValid && validation.cleanUrl !== urlInput) {
              setClipboardDetectedUrl(validation.cleanUrl);
              haptics.lightImpact();
            }
          }
        } catch {}
      }
    };

    document.addEventListener('visibilitychange', checkClipboardOnFocus);
    window.addEventListener('focus', checkClipboardOnFocus);
    return () => {
      document.removeEventListener('visibilitychange', checkClipboardOnFocus);
      window.removeEventListener('focus', checkClipboardOnFocus);
    };
  }, [urlInput]);

  // URL Processing Engine
  const handleDirectUrlProcessing = async (targetUrl: string, sourceLabel: string) => {
    setIsAnalyzing(true);
    setExtractionError(null);
    setActiveTab('downloader');
    haptics.mediumImpact();

    try {
      const { data } = await TikTokEngine.fetchMetadata(targetUrl);
      setActiveMetadata(data);
      if (data.streams && data.streams.length > 0) {
        setSelectedStream(data.streams[0]);
      }
      setIsAnalyzing(false);
      setExtractionError(null);
      haptics.successNotification();
    } catch (err: any) {
      setIsAnalyzing(false);
      setExtractionError(err?.message || 'Could not extract video. Please ensure the TikTok link is public.');
      haptics.heavyImpact();
      console.error('Extraction error:', err);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          const trimmed = text.trim();
          const urlMatch = trimmed.match(/(https?:\/\/[^\s]+)/i);
          let cleanUrl = urlMatch ? urlMatch[1] : trimmed;
          cleanUrl = cleanUrl.replace(/[.,!?;:)"']+$/, '');

          setUrlInput(cleanUrl);
          setExtractionError(null);
          haptics.lightImpact();

          handleDirectUrlProcessing(cleanUrl, 'Clipboard Paste');
          setClipboardDetectedUrl(null);
          return;
        }
      }
    } catch (err) {
      console.warn('Clipboard read error:', err);
    }

    if (clipboardDetectedUrl) {
      setUrlInput(clipboardDetectedUrl);
      handleDirectUrlProcessing(clipboardDetectedUrl, 'Clipboard Auto-Detect');
      setClipboardDetectedUrl(null);
      return;
    }

    setExtractionError('Please tap the text box and press Paste to insert your copied link.');
  };

  // Download Execution & Gallery Persistence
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

      haptics.successNotification();
      const completedJob: DownloadJob = {
        ...initialJob,
        progress: 100,
        downloadSpeed: 'Complete',
        status: 'completed',
        savedToGallery: true,
        blobUrl: result.blobUrl,
        blob: result.blob,
        completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setDownloadJob(completedJob);
      setSavedVault((prev) => [completedJob, ...prev]);

      // Automatically trigger real binary file download to phone storage
      TikTokEngine.triggerBrowserDownload(result.blobUrl, result.filename);
    } catch (err: any) {
      setDownloadJob((prev) => prev ? { ...prev, status: 'error', errorMessage: err?.message || 'Download failed' } : null);
    }
  };

  const handleTriggerRealBrowserFile = () => {
    if (selectedStream && activeMetadata) {
      haptics.lightImpact();
      const filename = `PrismShare_${activeMetadata.author.uniqueId}_${selectedStream.id}.${selectedStream.format}`;
      const targetUrl = downloadJob?.blobUrl || selectedStream.downloadProxyUrl || selectedStream.streamUrl;
      TikTokEngine.triggerBrowserDownload(targetUrl, filename);
    }
  };

  const handleRemoveVaultItem = (id: string) => {
    setSavedVault((prev) => prev.filter((item) => item.id !== id));
  };

  // --- THE CORE PHONE APP INTERFACE ---
  const PhoneAppContent = (
    <div className="relative flex flex-col h-full w-full bg-[#050609] text-slate-100 overflow-hidden select-none">
      {/* Ambient liquid mesh glow orbs in background */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/12 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-72 w-72 rounded-full bg-violet-600/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-emerald-500/8 blur-3xl" />

      {/* When in TikTok Feed Demo (Way 2 simulation), fill screen edge-to-edge */}
      {activeTab === 'tiktok_feed' ? (
        <div className="relative flex-1 h-full w-full">
          <TikTokMockApp
            video={activeMetadata || SAMPLE_TIKTOK_VIDEOS[0]}
            onOpenShareSheet={() => setShowShareSheet(true)}
            onBackToPrismShare={() => {
              haptics.lightImpact();
              setActiveTab('downloader');
            }}
          />
        </div>
      ) : (
        /* Regular Phone App Navigation Shell */
        <>
          {/* Top Phone App Bar */}
          <PhoneHeader
            onSelectSample={(sampleUrl) => {
              setUrlInput(sampleUrl);
              handleDirectUrlProcessing(sampleUrl, 'Demo Preset');
            }}
            onOpenInstallModal={() => setShowInstallModal(true)}
            onTriggerShareDemo={() => setActiveTab('tiktok_feed')}
            canInstallPwa={canInstallPwa}
            isStandalone={isStandalone}
          />

          {/* Main Scrollable Viewport with Mobile Momentum Scrolling */}
          <main className="relative z-10 flex-1 overflow-y-auto mobile-scroll px-3.5 sm:px-4 pt-3 pb-24">
            {activeTab === 'downloader' && (
              <DownloaderTab
                urlInput={urlInput}
                setUrlInput={(newUrl) => {
                  setUrlInput(newUrl);
                  if (extractionError) setExtractionError(null);
                }}
                isAnalyzing={isAnalyzing}
                errorMessage={extractionError}
                activeMetadata={activeMetadata}
                selectedStream={selectedStream}
                setSelectedStream={setSelectedStream}
                downloadJob={downloadJob}
                setDownloadJob={setDownloadJob}
                onStartDownload={handleStartDownload}
                onTriggerRealBrowserFile={handleTriggerRealBrowserFile}
                onProcessUrl={handleDirectUrlProcessing}
                clipboardDetectedUrl={clipboardDetectedUrl}
                onPasteFromClipboard={handlePasteFromClipboard}
                onOpenShareDemo={() => setActiveTab('tiktok_feed')}
              />
            )}

            {activeTab === 'vault' && (
              <VaultTab
                savedVault={savedVault}
                onRemoveItem={handleRemoveVaultItem}
                onGoToDownloader={() => setActiveTab('downloader')}
              />
            )}

            {activeTab === 'blueprint' && <ArchitectureBlueprint />}

            {activeTab === 'codebase' && <CodebaseHub />}
          </main>

          {/* Bottom Dock Navigation Bar */}
          <BottomNavBar
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            vaultCount={savedVault.length}
          />
        </>
      )}

      {/* Way 2 Native OS Share Sheet Modal */}
      <ShareSheetModal
        isOpen={showShareSheet}
        onClose={() => setShowShareSheet(false)}
        video={activeMetadata || SAMPLE_TIKTOK_VIDEOS[0]}
        onSelectPrismShare={(url) => {
          setShowShareSheet(false);
          setActiveTab('downloader');
          handleDirectUrlProcessing(url, 'Native Share Sheet Extension');
        }}
      />

      {/* PWA & Capacitor Install Modal */}
      <InstallAppModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        deferredPrompt={deferredPrompt}
        onInstallAccepted={() => {
          setCanInstallPwa(false);
          setIsStandalone(true);
        }}
      />
    </div>
  );

  // If user is on a mobile phone (or running installed standalone PWA), render full-bleed phone app
  if (!isDesktop || isStandalone) {
    return (
      <div className="h-[100dvh] w-full overflow-hidden bg-[#050609]">
        {PhoneAppContent}
      </div>
    );
  }

  // If user is on a desktop screen, present the phone app with companion desktop controls
  return (
    <div className="min-h-screen w-full bg-[#030407] text-slate-100 flex flex-col items-center justify-center p-3 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Desktop Ambient Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />

      {/* Desktop Companion Controls Pill */}
      <div className="mb-4 z-20 flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2 rounded-2xl bg-white/5 p-1.5 border border-white/10 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-2 px-3 py-1 text-xs font-bold text-white border-r border-white/10">
            <Smartphone className="h-4 w-4 text-cyan-400" />
            <span>PrismShare Mobile App</span>
          </div>

          {/* Device Frame Switcher */}
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => {
                haptics.lightImpact();
                setDeviceFrame('iphone16');
              }}
              className={`rounded-xl px-2.5 py-1 font-semibold transition-all ${
                deviceFrame === 'iphone16' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              iPhone 16
            </button>
            <button
              onClick={() => {
                haptics.lightImpact();
                setDeviceFrame('pixel9');
              }}
              className={`rounded-xl px-2.5 py-1 font-semibold transition-all ${
                deviceFrame === 'pixel9' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Pixel 9
            </button>
            <button
              onClick={() => {
                haptics.lightImpact();
                setDeviceFrame('canvas');
              }}
              className={`rounded-xl px-2.5 py-1 font-semibold transition-all ${
                deviceFrame === 'canvas' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Fluid Full
            </button>
          </div>
        </div>

        {/* Quick Test Links */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tiktok_feed')}
            className="flex items-center gap-1.5 rounded-2xl bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5 text-pink-400" />
            <span>Test Share Intent</span>
          </button>
          <button
            onClick={() => setShowInstallModal(true)}
            className="flex items-center gap-1.5 rounded-2xl bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PWA & Native Guide</span>
          </button>
        </div>
      </div>

      {/* Desktop Phone Container */}
      <div
        className={`relative z-10 transition-all duration-300 ${
          deviceFrame === 'canvas'
            ? 'w-full max-w-lg h-[92vh] max-h-[880px] rounded-[36px] border border-white/15 shadow-2xl'
            : deviceFrame === 'pixel9'
            ? 'w-[400px] h-[850px] max-h-[92vh] rounded-[48px] border-[10px] border-[#22283a] shadow-2xl shadow-cyan-950/40 ring-1 ring-white/15'
            : 'w-[410px] h-[860px] max-h-[92vh] rounded-[52px] border-[12px] border-[#1d2232] shadow-2xl shadow-cyan-950/40 ring-1 ring-white/15'
        } overflow-hidden`}
      >
        {PhoneAppContent}
      </div>

      <div className="mt-3 text-center text-[11px] text-slate-500 font-medium">
        On mobile devices, PrismShare automatically loads 100% full-screen as a native borderless app.
      </div>
    </div>
  );
}
