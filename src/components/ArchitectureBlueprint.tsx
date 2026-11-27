import React from 'react';
import { 
  Layers, 
  Share2, 
  Clipboard, 
  Cpu, 
  HardDrive, 
  ShieldCheck, 
  ArrowRight, 
  Check, 
  Smartphone,
  Lock,
  Unlock,
  FolderSync
} from 'lucide-react';

export const ArchitectureBlueprint: React.FC = () => {
  return (
    <div className="space-y-6 py-2 pb-6">
      {/* Title & Overview Banner */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 border border-cyan-500/20">
          <Layers className="h-3.5 w-3.5" />
          <span>System Architecture & Production Blueprint</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          PrismShare Mobile Architecture
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          High-performance cross-platform blueprint for Android and iOS. Built with dual-ingestion pipelines (Clipboard Auto-Detect & Native OS Share Sheet Extension), client-side CDN manifest parsing, and hardware-accelerated gallery persistence.
        </p>
      </div>

      {/* End-to-End Ingestion Flow Diagram (Interactive) */}
      <div className="rounded-3xl liquid-glass-elevated p-6 sm:p-8 space-y-6">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <Cpu className="h-5 w-5 text-cyan-400" />
          <span>Dual-Ingestion & Extraction Flow</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: Ingestion Sources */}
          <div className="rounded-2xl bg-white/5 p-4 border border-white/10 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">01. Dual Ingestion</span>
            
            <div className="rounded-xl bg-black/40 p-3 border border-cyan-500/20 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Clipboard className="h-4 w-4 text-cyan-400" />
                <span>Way 1: Clipboard Monitor</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Polls system pasteboard on app resume / foreground. Validates against TikTok regex patterns.
              </p>
            </div>

            <div className="rounded-xl bg-black/40 p-3 border border-violet-500/20 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Share2 className="h-4 w-4 text-violet-400" />
                <span>Way 2: Native Share Sheet</span>
              </div>
              <p className="text-[11px] text-slate-400">
                iOS Share Extension + App Groups or Android ACTION_SEND Intent. Zero-click handoff directly into extraction queue.
              </p>
            </div>
          </div>

          {/* Column 2: Watermark Extraction Engine */}
          <div className="rounded-2xl bg-white/5 p-4 border border-white/10 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">02. Media Engine</span>
            
            <div className="rounded-xl bg-black/40 p-3 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">TikWM / Direct Scraper</span>
                <span className="text-[10px] text-emerald-400 font-semibold">1080p Stream</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Resolves shortlinks (<code className="text-cyan-300">vm.tiktok.com</code>) to canonical web video IDs.
              </p>
              <div className="rounded-lg bg-emerald-500/10 p-2 border border-emerald-500/20 flex items-start gap-1.5">
                <Unlock className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-emerald-300">
                  <span className="font-bold">Restriction Bypass:</span> Bypasses disabled "Save Video" by pulling the raw CDN MP4 buffer directly from stream manifests.
                </p>
              </div>
            </div>
          </div>

          {/* Column 3: Persistence & Gallery Engine */}
          <div className="rounded-2xl bg-white/5 p-4 border border-white/10 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">03. Native Storage</span>
            
            <div className="rounded-xl bg-black/40 p-3 border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <HardDrive className="h-4 w-4 text-emerald-400" />
                <span>Camera Roll Persistence</span>
              </div>
              <p className="text-[11px] text-slate-400">
                iOS: <code className="text-slate-300">PHPhotoLibrary</code> asset insertion. Android: <code className="text-slate-300">MediaStore.Video</code> with Scoped Storage.
              </p>
            </div>

            <div className="rounded-xl bg-black/40 p-3 border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <FolderSync className="h-4 w-4 text-sky-400" />
                <span>Background Resumable Tasks</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Chunked streaming with Dio (Flutter) / Expo-FileSystem, progress percentage, and MB/s telemetry.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Deep-Dive Grid: Native iOS & Android Mechanics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* iOS Native Architecture */}
        <div className="rounded-3xl liquid-glass p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-white border border-white/10">
              <Smartphone className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">iOS Native Architecture</h3>
              <p className="text-xs text-slate-400">Share Extension · App Groups · URL Schemes</p>
            </div>
          </div>

          <ul className="space-y-3 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 font-bold">1.</span>
              <span>
                <strong className="text-white">Target Isolation:</strong> iOS runs the Share Sheet inside a separate sandbox process (<code className="text-cyan-300">ShareExtension.appex</code>). Memory is strictly limited to 120MB.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 font-bold">2.</span>
              <span>
                <strong className="text-white">App Group Storage:</strong> Both the extension and main app join <code className="text-cyan-300">group.com.prismshare.app</code>. The extension writes the captured URL into shared <code className="text-slate-200">UserDefaults</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 font-bold">3.</span>
              <span>
                <strong className="text-white">Deep-Link Handoff:</strong> The extension invokes <code className="text-cyan-300">prismshare://process?url=...</code> to instantly bring the main application to the foreground.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 font-bold">4.</span>
              <span>
                <strong className="text-white">Photos Library Permission:</strong> Requires <code className="text-slate-200">NSPhotoLibraryAddUsageDescription</code> in <code className="text-slate-200">Info.plist</code> for camera roll writing.
              </span>
            </li>
          </ul>
        </div>

        {/* Android Native Architecture */}
        <div className="rounded-3xl liquid-glass p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-white border border-white/10">
              <Smartphone className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Android Native Architecture</h3>
              <p className="text-xs text-slate-400">Intents · Scoped Storage · MediaStore</p>
            </div>
          </div>

          <ul className="space-y-3 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">1.</span>
              <span>
                <strong className="text-white">ACTION_SEND Intent Filter:</strong> Registered in <code className="text-emerald-300">AndroidManifest.xml</code> with mimeType <code className="text-slate-200">text/plain</code> to appear in TikTok's share tray.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">2.</span>
              <span>
                <strong className="text-white">SingleTask Launch Mode:</strong> Configured as <code className="text-emerald-300">android:launchMode="singleTask"</code> to route shares to the existing activity via <code className="text-slate-200">onNewIntent()</code> without restarting.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">3.</span>
              <span>
                <strong className="text-white">Scoped Storage (Android 10-14+):</strong> Uses <code className="text-emerald-300">MediaStore.Video.Media.EXTERNAL_CONTENT_URI</code> with <code className="text-slate-200">IS_PENDING = 1</code> during chunk writing.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">4.</span>
              <span>
                <strong className="text-white">Zero Legacy Storage:</strong> Compliant with Google Play Store policies by using MediaStore APIs rather than deprecated broad storage permissions.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* How Restriction Bypassing Works */}
      <div className="rounded-3xl liquid-glass-elevated p-6 sm:p-8 space-y-4 border border-amber-500/20">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Mechanics: How Restricted / Non-Downloadable Videos are Unlocked
            </h3>
            <p className="text-xs text-slate-400">Technical breakdown of client UI vs stream availability</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300 pt-2">
          <div className="rounded-2xl bg-black/40 p-4 border border-white/10 space-y-2">
            <h4 className="font-semibold text-rose-300">Why Official TikTok Blocks Downloads:</h4>
            <p className="leading-relaxed text-slate-400">
              When a creator toggles "Allow video downloads" to OFF in their account settings, TikTok's mobile client simply hides or disables the "Save video" button in the share tray.
            </p>
            <p className="leading-relaxed text-slate-400">
              However, for the video to play on the viewer's screen, TikTok's video delivery network (ByteDance CDN) MUST deliver the video frames to the device via HTTP live streams.
            </p>
          </div>

          <div className="rounded-2xl bg-black/40 p-4 border border-emerald-500/20 space-y-2">
            <h4 className="font-semibold text-emerald-300">How PrismShare Extracts Clean Streams:</h4>
            <p className="leading-relaxed text-slate-400">
              PrismShare queries the raw video item manifest using mobile user-agent spoofing. The manifest contains the direct CDN URL (<code className="text-emerald-300">play_addr</code>) without watermarks.
            </p>
            <p className="leading-relaxed text-slate-400">
              Because this stream is un-watermarked at the origin before client overlay burning, PrismShare downloads the raw high-bitrate MP4 stream and saves it directly to the camera roll.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
