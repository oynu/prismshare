# PrismShare - Native TikTok Mobile App

PrismShare is a cross-platform mobile phone app and media engine designed for iOS, Android, and mobile web. It bypasses TikTok "Save Video" creator restrictions and downloads clean, watermark-free 1080p MP4 videos and extracted MP3 audio directly to your device camera roll and local vault.

---

## 📱 Mobile Architecture & Conversion Features

### 1. Edge-to-Edge Native Phone App
- **Full Viewport (`100dvh`)**: Borderless, full-screen mobile app layout on any phone or PWA standalone instance with zero fake bezels or desktop web headers/footers.
- **Safe Area Insets**: Native notch/Dynamic Island & home indicator accommodation (`env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`).
- **Haptic Feedback**: Tactile click synthesis & device vibrations on interactive actions.
- **Native Bottom Dock Navigation**: Quick thumb access to Downloader, Vault, TikTok Share Test, Architecture Specs, and Codebase.

### 2. Dual-Ingestion Pipelines
- **Way 1: Background Clipboard Monitor**: Auto-detects copied TikTok links when switching back to the app (`visibilitychange` and `focus` events) with a floating liquid glow prompt.
- **Way 2: Native OS Share Sheet Extension**: Full Web Share Target API integration (`manifest.webmanifest`) and interactive TikTok feed simulation demonstrating zero-friction sharing directly into PrismShare.

### 3. PWA (Progressive Web App) Ready
- **1-Tap Home Screen Install**: `beforeinstallprompt` support for Android/Chrome and guided modal for iOS Safari ("Add to Home Screen").
- **Offline Shell**: Service Worker (`sw.js`) with cache-first and stale-while-revalidate asset caching.
- **Web Share API**: Native device share integration (`navigator.share`) directly opening iOS AirDrop, Messages, WhatsApp, or Android system share sheets.

### 4. Native iOS & Android Binary Builds (Capacitor)
Configured with [Capacitor](https://capacitorjs.com/) for 1-command native compilation into Xcode (`.ipa`) and Android Studio (`.apk`):
```bash
# 1. Build web distribution
npm run build

# 2. Add native platform targets
npm run cap:add:android
npm run cap:add:ios

# 3. Open in native IDE
npm run cap:open:android   # Android Studio
npm run cap:open:ios       # Xcode
```

---

## 🚀 Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start mobile development server
npm run dev
```

Visit `http://localhost:3000` on your desktop (renders mobile phone shell with iPhone/Pixel/Fluid frame toggles) or open directly in your phone browser to experience the 100% full-screen mobile app!
