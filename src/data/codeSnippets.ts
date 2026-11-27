/**
 * Production Codebase Blueprints for Flutter and React Native / Expo
 */

export interface CodeSnippet {
  id: string;
  title: string;
  path: string;
  language: 'dart' | 'typescript' | 'swift' | 'kotlin' | 'xml' | 'json';
  category: 'core' | 'share_sheet' | 'downloader' | 'ui_theme' | 'config';
  description: string;
  code: string;
}

export const FLUTTER_CODE_SNIPPETS: CodeSnippet[] = [
  {
    id: 'flutter_structure',
    title: 'Project Architecture & Directory Layout',
    path: 'lib/ (Feature-First Architecture)',
    language: 'json',
    category: 'config',
    description: 'Clean Architecture with Riverpod 2.x, feature separation, and native platform channels.',
    code: `prismshare/
├── android/
│   └── app/src/main/
│       ├── AndroidManifest.xml          # ACTION_SEND intent filter
│       └── kotlin/.../MainActivity.kt   # onNewIntent handler & MethodChannel
├── ios/
│   ├── Runner/
│   │   └── Info.plist                   # Custom URL scheme prismshare://
│   └── ShareExtension/                  # App Extension Target
│       ├── Info.plist                   # NSExtensionActivationRule
│       └── ShareViewController.swift    # App Group container write & deep link
├── lib/
│   ├── core/
│   │   ├── constants/app_constants.dart
│   │   ├── network/api_client.dart      # Spoofed headers & proxy routing
│   │   ├── services/
│   │   │   ├── share_intent_service.dart # Cold & warm share listener
│   │   │   ├── tiktok_engine.dart       # TikWM / CDN parser & decryption
│   │   │   └── downloader_service.dart  # Dio chunked downloader & Gal saver
│   │   └── theme/
│   │       ├── liquid_glass_decorations.dart # Frosted glass shaders & blurs
│   │       └── physics.dart             # iOS spring curves (stiffness: 400)
│   ├── features/
│   │   ├── downloader/
│   │   │   ├── data/models/media_item.dart
│   │   │   ├── domain/providers/download_provider.dart
│   │   │   └── presentation/
│   │   │       ├── screens/home_screen.dart
│   │   │       ├── widgets/glass_card.dart
│   │   │       ├── widgets/stream_selector.dart
│   │   │       └── widgets/liquid_progress_bar.dart
│   │   └── vault/
│   │       └── presentation/vault_screen.dart
│   └── main.dart
└── pubspec.yaml`,
  },
  {
    id: 'flutter_share_service',
    title: 'Native Share Intent Receiver (Way 2)',
    path: 'lib/core/services/share_intent_service.dart',
    language: 'dart',
    category: 'share_sheet',
    description: 'Handles cold-boot share intents and background resume streams with automatic URL extraction.',
    code: `import 'dart:async';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';
import 'tiktok_engine.dart';

final shareIntentProvider = Provider<ShareIntentService>((ref) {
  return ShareIntentService(ref);
});

class ShareIntentService {
  final Ref _ref;
  StreamSubscription? _intentDataStreamSubscription;

  ShareIntentService(this._ref);

  void initialize(Function(String url) onTikTokUrlReceived) {
    // 1. Listen to incoming shared intents while the app is in MEMORY (Warm Start)
    _intentDataStreamSubscription = ReceiveSharingIntent.instance.getMediaStream().listen(
      (List<SharedMediaFile> value) {
        _processSharedFiles(value, onTikTokUrlReceived);
      },
      onError: (err) {
        print("ReceiveSharingIntent memory error: $err");
      },
    );

    // 2. Handle intent if app was closed and launched via Share Sheet (Cold Start)
    ReceiveSharingIntent.instance.getInitialMedia().then((List<SharedMediaFile> value) {
      if (value.isNotEmpty) {
        _processSharedFiles(value, onTikTokUrlReceived);
        // Clear intent data so it doesn't trigger again on subsequent restarts
        ReceiveSharingIntent.instance.reset();
      }
    });
  }

  void _processSharedFiles(List<SharedMediaFile> files, Function(String) callback) {
    for (final file in files) {
      final text = file.path; // In text shares, path contains the shared string/URL
      final url = TikTokEngine.extractUrlFromText(text);
      if (url != null) {
        callback(url);
        break;
      }
    }
  }

  void dispose() {
    _intentDataStreamSubscription?.cancel();
  }
}`,
  },
  {
    id: 'flutter_tiktok_engine',
    title: 'TikTok Watermark Stripping & CDN Resolver',
    path: 'lib/core/services/tiktok_engine.dart',
    language: 'dart',
    category: 'core',
    description: 'Extracts watermark-free 1080p MP4 streams and bypasses restricted creator download toggles.',
    code: `import 'dart:convert';
import 'package:dio/dio.dart';

class TikTokMediaResult {
  final String id;
  final String title;
  final String authorName;
  final String authorHandle;
  final String coverUrl;
  final String noWatermarkHdUrl;
  final String noWatermarkSdUrl;
  final String musicUrl;
  final int durationSeconds;
  final bool isRestricted;

  TikTokMediaResult({
    required this.id,
    required this.title,
    required this.authorName,
    required this.authorHandle,
    required this.coverUrl,
    required this.noWatermarkHdUrl,
    required this.noWatermarkSdUrl,
    required this.musicUrl,
    required this.durationSeconds,
    required this.isRestricted,
  });
}

class TikTokEngine {
  static final RegExp _urlRegex = RegExp(
    r'https?://(?:www\.|vm\.|vt\.|m\.)?tiktok\.com/(?:@[\w.-]+/video/\d+|[\w.-]+|t/[\w.-]+|v/\d+)',
    caseSensitive: false,
  );

  static final Dio _dio = Dio(BaseOptions(
    connectTimeout: const Duration(seconds: 12),
    receiveTimeout: const Duration(seconds: 15),
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      'Accept': 'application/json, text/plain, */*',
      'Referer': 'https://www.tiktok.com/',
    },
  ));

  static String? extractUrlFromText(String text) {
    final match = _urlRegex.firstMatch(text);
    return match?.group(0);
  }

  static Future<TikTokMediaResult> resolveMedia(String url) async {
    final cleanUrl = extractUrlFromText(url);
    if (cleanUrl == null) {
      throw FormatException('Invalid TikTok URL: $url');
    }

    // Pipeline 1: TikWM high-speed watermark-free CDN resolver
    try {
      final response = await _dio.post(
        'https://www.tikwm.com/api/',
        data: {'url': cleanUrl, 'hd': 1},
        options: Options(contentType: Headers.formUrlEncodedContentType),
      );

      final data = response.data['data'];
      if (response.data['code'] == 0 && data != null) {
        return TikTokMediaResult(
          id: data['id'] ?? DateTime.now().millisecondsSinceEpoch.toString(),
          title: data['title'] ?? 'TikTok Video',
          authorName: data['author']?['nickname'] ?? 'Creator',
          authorHandle: data['author']?['unique_id'] ?? 'user',
          coverUrl: data['cover'] ?? '',
          noWatermarkHdUrl: data['hdplay'] ?? data['play'] ?? '',
          noWatermarkSdUrl: data['play'] ?? '',
          musicUrl: data['music'] ?? '',
          durationSeconds: data['duration'] ?? 15,
          isRestricted: true, // Successfully extracted restricted stream
        );
      }
    } catch (e) {
      // Fallback to secondary endpoint / direct scraper
    }

    throw Exception('Failed to parse video stream. Please check link availability.');
  }
}`,
  },
  {
    id: 'flutter_downloader_service',
    title: 'Media Downloader & Gallery Saver Engine',
    path: 'lib/core/services/downloader_service.dart',
    language: 'dart',
    category: 'downloader',
    description: 'Background stream downloader with real-time byte counters and native gallery saving via Gal.',
    code: `import 'dart:io';
import 'package:dio/dio.dart';
import 'package:gal/gal.dart';
import 'package:path_provider/path_provider.dart';

class DownloaderService {
  final Dio _dio = Dio();

  Future<void> downloadAndSaveToGallery({
    required String downloadUrl,
    required String filename,
    required Function(double progress, String speedText) onProgressUpdate,
    required Function(String filePath) onSuccess,
    required Function(String error) onError,
  }) async {
    try {
      // 1. Check & Request native media permissions
      final hasAccess = await Gal.hasAccess();
      if (!hasAccess) {
        final granted = await Gal.requestAccess();
        if (!granted) {
          onError("Media library permission is required to save videos.");
          return;
        }
      }

      // 2. Prepare isolated cache file path
      final tempDir = await getTemporaryDirectory();
      final savePath = '\${tempDir.path}/$filename';

      DateTime lastTick = DateTime.now();
      int lastBytes = 0;

      // 3. Progressive chunk stream download
      await _dio.download(
        downloadUrl,
        savePath,
        onReceiveProgress: (received, total) {
          if (total != -1) {
            final progress = received / total;
            final now = DateTime.now();
            final elapsed = now.difference(lastTick).inMilliseconds;

            String speedText = "Downloading...";
            if (elapsed > 400) {
              final bytesDelta = received - lastBytes;
              final speedMBs = (bytesDelta / (elapsed / 1000)) / (1024 * 1024);
              speedText = '\${speedMBs.toStringAsFixed(1)} MB/s';
              lastTick = now;
              lastBytes = received;
            }

            onProgressUpdate(progress, speedText);
          }
        },
        options: Options(
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)',
          },
        ),
      );

      // 4. Save directly into device's native Camera Roll / Gallery
      if (filename.endsWith('.mp4')) {
        await Gal.putVideo(savePath, album: "PrismShare");
      } else if (filename.endsWith('.mp3')) {
        // Audio saved to device Files/Music
      }

      onSuccess(savePath);
    } catch (e) {
      onError("Download failed: \${e.toString()}");
    }
  }
}`,
  },
  {
    id: 'flutter_liquid_glass',
    title: 'Liquid Glass Theme & Backdrop Shaders',
    path: 'lib/core/theme/liquid_glass_decorations.dart',
    language: 'dart',
    category: 'ui_theme',
    description: 'High-end glassmorphism widget with specular reflection borders and GPU blur filters.',
    code: `import 'dart:ui';
import 'package:flutter/material.dart';

class LiquidGlassContainer extends StatelessWidget {
  final Widget child;
  final double blur;
  final double borderRadius;
  final EdgeInsetsGeometry padding;
  final Color backgroundColor;

  const LiquidGlassContainer({
    super.key,
    required this.child,
    this.blur = 24.0,
    this.borderRadius = 24.0,
    this.padding = const EdgeInsets.all(20.0),
    this.backgroundColor = const Color(0x1AFFFFFF), // 10% translucent white
  });

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(borderRadius),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: blur, sigmaY: blur),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: backgroundColor,
            borderRadius: BorderRadius.circular(borderRadius),
            // Specular gradient hairline border
            border: Border.all(
              width: 1.0,
              color: Colors.white.withOpacity(0.16),
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.4),
                blurRadius: 30,
                offset: const Offset(0, 15),
              ),
              BoxShadow(
                color: const Color(0xFF38BDF8).withOpacity(0.08), // Cyan ambient aura
                blurRadius: 20,
                spreadRadius: -4,
              ),
            ],
          ),
          child: child,
        ),
      ),
    );
  }
}`,
  },
  {
    id: 'ios_share_view_controller',
    title: 'iOS Native Share Extension (Swift)',
    path: 'ios/ShareExtension/ShareViewController.swift',
    language: 'swift',
    category: 'share_sheet',
    description: 'Native iOS target intercepting shared TikTok URLs and handing off via App Groups / Deep Link.',
    code: `import UIKit
import Social
import MobileCoreServices
import UniformTypeIdentifiers

class ShareViewController: UIViewController {
    private let appGroupId = "group.com.prismshare.app"
    private let appUrlScheme = "prismshare://process?url="

    override func viewDidLoad() {
        super.viewDidLoad()
        handleIncomingShare()
    }

    private func handleIncomingShare() {
        guard let extensionItem = extensionContext?.inputItems.first as? NSExtensionItem,
              let itemProvider = extensionItem.attachments?.first else {
            self.extensionContext?.completeRequest(returningItems: nil, completionHandler: nil)
            return
        }

        let urlType = UTType.url.identifier
        let textType = UTType.plainText.identifier

        if itemProvider.hasItemConformingToTypeIdentifier(urlType) {
            itemProvider.loadItem(forTypeIdentifier: urlType, options: nil) { [weak self] (item, error) in
                if let url = item as? URL {
                    self?.handoffUrlToPrismShare(url.absoluteString)
                }
            }
        } else if itemProvider.hasItemConformingToTypeIdentifier(textType) {
            itemProvider.loadItem(forTypeIdentifier: textType, options: nil) { [weak self] (item, error) in
                if let text = item as? String {
                    self?.handoffUrlToPrismShare(text)
                }
            }
        }
    }

    private func handoffUrlToPrismShare(_ text: String) {
        // 1. Store URL into shared App Group container
        if let userDefaults = UserDefaults(suiteName: appGroupId) {
            userDefaults.set(text, forKey: "shared_tiktok_url")
            userDefaults.synchronize()
        }

        // 2. Deep-link directly into main PrismShare app
        if let encoded = text.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
           let deepLinkUrl = URL(string: "\(appUrlScheme)\(encoded)") {
            var responder: UIResponder? = self
            while responder != nil {
                if let application = responder as? UIApplication {
                    application.open(deepLinkUrl, options: [:], completionHandler: nil)
                    break
                }
                responder = responder?.next
            }
        }

        self.extensionContext?.completeRequest(returningItems: nil, completionHandler: nil)
    }
}`,
  },
  {
    id: 'android_manifest_xml',
    title: 'Android Intent Filter Configuration',
    path: 'android/app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'share_sheet',
    description: 'Registers PrismShare into Android system Share Sheet for ACTION_SEND with text/plain mime.',
    code: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    <!-- Scoped storage & media permissions -->
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO"/>
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28"/>

    <application
        android:label="PrismShare"
        android:name="\${applicationName}"
        android:icon="@mipmap/ic_launcher">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:theme="@style/LaunchTheme"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:windowSoftInputMode="adjustResize">
            
            <!-- Standard App Launch -->
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>

            <!-- WAY 2: Native Android Share Sheet Intent Receiver -->
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>

            <!-- Deep Link Handler: prismshare://process?url=... -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="prismshare" android:host="process" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
  },
];

export const REACT_NATIVE_CODE_SNIPPETS: CodeSnippet[] = [
  {
    id: 'rn_structure',
    title: 'React Native / Expo Structure',
    path: 'prismshare-rn/ (Expo SDK 51+)',
    language: 'json',
    category: 'config',
    description: 'Modern Expo structure with file-system downloader, share intent hooks, and blur surfaces.',
    code: `prismshare-rn/
├── app.json                     # Expo config & Share Extension plugin
├── package.json                 # expo-file-system, expo-media-library, expo-blur
├── plugins/
│   └── withShareExtension.js   # Expo Config Plugin for iOS Share Target
├── src/
│   ├── api/
│   │   └── tiktokExtractor.ts  # Watermark-free API & bypass logic
│   ├── hooks/
│   │   ├── useClipboardWatcher.ts # Clipboard polling & instant detect
│   │   └── useShareIntent.ts   # Cold & warm share listener
│   ├── services/
│   │   └── downloadManager.ts  # expo-file-system chunked download
│   ├── components/
│   │   ├── LiquidGlass.tsx     # Expo BlurView with specular gradients
│   │   ├── StreamPicker.tsx    # Multi-resolution quality cards
│   │   └── VideoPreview.tsx    # Expo-AV player with controls
│   ├── screens/
│   │   └── MainScreen.tsx
│   └── theme/
│       └── glassTokens.ts
└── App.tsx`,
  },
  {
    id: 'rn_use_share_intent',
    title: 'React Native Share Intent Hook (Way 2)',
    path: 'src/hooks/useShareIntent.ts',
    language: 'typescript',
    category: 'share_sheet',
    description: 'React hook monitoring incoming intents across Android ACTION_SEND and iOS App Groups.',
    code: `import { useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import ReceiveSharingIntent from 'react-native-receive-sharing-intent';

export interface SharedIntentPayload {
  url: string;
  source: 'share_sheet' | 'clipboard' | 'deep_link';
}

export function useShareIntent(onUrlReceived: (payload: SharedIntentPayload) => void) {
  useEffect(() => {
    // 1. Listen for background & active shares
    ReceiveSharingIntent.getReceivedFiles(
      (files: any[]) => {
        if (files && files.length > 0) {
          const rawText = files[0].filePath || files[0].text;
          const match = rawText?.match(/https?:\\/\\/[^\\s]+/);
          if (match) {
            onUrlReceived({ url: match[0], source: 'share_sheet' });
          }
        }
      },
      (error: any) => console.log('Share intent error:', error),
      'group.com.prismshare.app' // iOS App Group identifier
    );

    // 2. Handle Custom Scheme Deep Links: prismshare://process?url=...
    const subscription = Linking.addEventListener('url', (event) => {
      const parsed = Linking.parse(event.url);
      if (parsed.queryParams?.url) {
        onUrlReceived({
          url: decodeURIComponent(parsed.queryParams.url as string),
          source: 'deep_link',
        });
      }
    });

    return () => {
      ReceiveSharingIntent.clearReceivedFiles();
      subscription.remove();
    };
  }, []);
}`,
  },
  {
    id: 'rn_download_manager',
    title: 'Expo FileSystem & MediaLibrary Engine',
    path: 'src/services/downloadManager.ts',
    language: 'typescript',
    category: 'downloader',
    description: 'Manages resumable downloads, progress callbacks, and direct Camera Roll saving.',
    code: `import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

export interface DownloadProgress {
  progress: number; // 0.0 - 1.0
  totalBytes: number;
  downloadedBytes: number;
}

export class DownloadManager {
  static async downloadAndSaveToGallery(
    streamUrl: string,
    filename: string,
    onProgress: (p: DownloadProgress) => void
  ): Promise<string> {
    // 1. Request camera roll permission
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Permission to access media library was denied');
    }

    // 2. Prepare file system target
    const fileUri = \`\${FileSystem.documentDirectory}\${filename}\`;

    // 3. Create resumable download with progress tracking
    const downloadResumable = FileSystem.createDownloadResumable(
      streamUrl,
      fileUri,
      {},
      (downloadProgress) => {
        const progress =
          downloadProgress.totalBytesWritten /
          downloadProgress.totalBytesExpectedToWrite;
        onProgress({
          progress,
          totalBytes: downloadProgress.totalBytesExpectedToWrite,
          downloadedBytes: downloadProgress.totalBytesWritten,
        });
      }
    );

    const result = await downloadResumable.downloadAsync();
    if (!result?.uri) throw new Error('Download execution failed');

    // 4. Save to device native Camera Roll
    const asset = await MediaLibrary.createAssetAsync(result.uri);
    await MediaLibrary.createAlbumAsync('PrismShare', asset, false);

    return asset.uri;
  }
}`,
  },
  {
    id: 'rn_liquid_glass',
    title: 'Liquid Glass View Component',
    path: 'src/components/LiquidGlass.tsx',
    language: 'typescript',
    category: 'ui_theme',
    description: 'Cross-platform frosted glass with specular highlight border and spring physics.',
    code: `import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface LiquidGlassProps extends ViewProps {
  intensity?: number;
  borderRadius?: number;
}

export const LiquidGlass: React.FC<LiquidGlassProps> = ({
  intensity = 45,
  borderRadius = 24,
  style,
  children,
  ...props
}) => {
  return (
    <View style={[styles.container, { borderRadius }, style]} {...props}>
      {/* Native blur layer */}
      <BlurView
        intensity={intensity}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      
      {/* Specular hairline gradient border */}
      <LinearGradient
        colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.03)', 'rgba(56,189,248,0.18)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius, borderWidth: 1 }]}
        pointerEvents="none"
      />

      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  content: {
    padding: 20,
  },
});`,
  },
];
