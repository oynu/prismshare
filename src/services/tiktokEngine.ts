import { TikTokMetadata, DownloadStream } from '../types';

export interface URLValidationResult {
  isValid: boolean;
  cleanUrl: string;
  error?: string;
  detectedType?: 'short_vm' | 'short_vt' | 'web_canonical' | 'mobile_web' | 'photo';
}

export class TikTokEngine {
  private static URL_PATTERNS = [
    { regex: /https?:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/(\d+)/i, type: 'web_canonical' as const },
    { regex: /https?:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/photo\/(\d+)/i, type: 'photo' as const },
    { regex: /https?:\/\/vm\.tiktok\.com\/([\w.-]+)/i, type: 'short_vm' as const },
    { regex: /https?:\/\/vt\.tiktok\.com\/([\w.-]+)/i, type: 'short_vt' as const },
    { regex: /https?:\/\/m\.tiktok\.com\/v\/(\d+)/i, type: 'mobile_web' as const },
    { regex: /https?:\/\/(?:www\.)?tiktok\.com\/t\/([\w.-]+)/i, type: 'short_vm' as const },
  ];

  /**
   * Validate and extract clean URL from any pasted text (including full share messages)
   */
  static validateUrl(input: string): URLValidationResult {
    const trimmed = input.trim();
    if (!trimmed) {
      return { isValid: false, cleanUrl: '', error: 'URL cannot be empty' };
    }

    // Extract any URL starting with http:// or https:// inside user text
    const urlMatch = trimmed.match(/(https?:\/\/[^\s]+)/i);
    let candidateUrl = urlMatch ? urlMatch[1] : trimmed;
    // Strip trailing punctuation often appended in share texts: .,!?;:)"'
    candidateUrl = candidateUrl.replace(/[.,!?;:)"']+$/, '');

    for (const pattern of this.URL_PATTERNS) {
      if (pattern.regex.test(candidateUrl)) {
        return {
          isValid: true,
          cleanUrl: candidateUrl,
          detectedType: pattern.type,
        };
      }
    }

    // Generic fallback for any tiktok link
    if (candidateUrl.includes('tiktok.com/') || candidateUrl.includes('tiktokv.com/')) {
      return {
        isValid: true,
        cleanUrl: candidateUrl,
        detectedType: 'web_canonical',
      };
    }

    return {
      isValid: false,
      cleanUrl: candidateUrl,
      error: 'Please enter a valid TikTok URL (e.g. tiktok.com/@user/video/... or vt.tiktok.com/...)',
    };
  }

  /**
   * Fetch real TikTok metadata: uses server-side /api/extract to bypass browser CORS & resolve short links
   */
  static async fetchMetadata(url: string): Promise<{ data: TikTokMetadata; isLiveApi: boolean }> {
    const clean = this.validateUrl(url);
    if (!clean.isValid) {
      throw new Error(clean.error || 'Invalid TikTok URL format');
    }

    // 1. Try local server-side extraction endpoint (/api/extract)
    try {
      const response = await fetch(`/api/extract?url=${encodeURIComponent(clean.cleanUrl)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        const json = await response.json();
        if (json && json.data) {
          return { data: json.data, isLiveApi: true };
        }
      } else {
        const errorJson = await response.json().catch(() => null);
        if (errorJson && errorJson.error) {
          throw new Error(errorJson.error);
        }
      }
    } catch (apiErr: any) {
      // If server returned a business error (e.g. invalid video), throw it immediately
      if (apiErr.message && !apiErr.message.includes('Failed to fetch') && !apiErr.message.includes('NetworkError')) {
        throw apiErr;
      }
    }

    // 2. Direct client-side fallback to TikWM API (supports CORS)
    try {
      const directRes = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(clean.cleanUrl)}&hd=1`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });

      if (directRes.ok) {
        const json = await directRes.json();
        if (json && json.code === 0 && json.data) {
          const d = json.data;
          const streams: DownloadStream[] = [];
          const authorId = d.author?.unique_id || 'creator';

          if (d.hdplay) {
            streams.push({
              id: 'hd_nowm',
              label: 'Ultra HD (1080p)',
              sublabel: 'Clean direct stream · No watermark',
              format: 'mp4',
              quality: '1080p HD',
              sizeEstimate: `${((d.size || 16000000) / 1024 / 1024 * 1.3).toFixed(1)} MB`,
              badge: 'Highest Quality',
              streamUrl: d.hdplay,
              directUrl: d.hdplay,
              downloadProxyUrl: `/api/download?url=${encodeURIComponent(d.hdplay)}&filename=PrismShare_${authorId}_1080p.mp4`,
            });
          }

          if (d.play) {
            streams.push({
              id: 'sd_nowm',
              label: 'Clean MP4 (720p)',
              sublabel: 'No watermark · Fast download',
              format: 'mp4',
              quality: '720p',
              sizeEstimate: `${((d.size || 12000000) / 1024 / 1024).toFixed(1)} MB`,
              badge: !d.hdplay ? 'Clean' : undefined,
              streamUrl: d.play,
              directUrl: d.play,
              downloadProxyUrl: `/api/download?url=${encodeURIComponent(d.play)}&filename=PrismShare_${authorId}_720p.mp4`,
            });
          }

          if (d.wmplay) {
            streams.push({
              id: 'original_wm',
              label: 'Original with Watermark',
              sublabel: 'Standard TikTok broadcast stream',
              format: 'mp4',
              quality: 'Standard',
              sizeEstimate: `${((d.size || 12000000) / 1024 / 1024).toFixed(1)} MB`,
              streamUrl: d.wmplay,
              directUrl: d.wmplay,
              downloadProxyUrl: `/api/download?url=${encodeURIComponent(d.wmplay)}&filename=PrismShare_${authorId}_watermark.mp4`,
            });
          }

          if (d.music) {
            streams.push({
              id: 'audio_mp3',
              label: 'Audio Track (MP3)',
              sublabel: 'Extracted clean sound track',
              format: 'mp3',
              quality: 'Audio Only',
              sizeEstimate: '3.4 MB',
              streamUrl: d.music,
              directUrl: d.music,
              downloadProxyUrl: `/api/download?url=${encodeURIComponent(d.music)}&filename=PrismShare_${authorId}_soundtrack.mp3`,
            });
          }

          if (d.cover) {
            streams.push({
              id: 'cover_hq',
              label: 'Original Cover Art',
              sublabel: 'High-res thumbnail still',
              format: 'jpg',
              quality: 'HQ Still',
              sizeEstimate: '1.1 MB',
              streamUrl: d.cover,
              directUrl: d.cover,
              downloadProxyUrl: `/api/download?url=${encodeURIComponent(d.cover)}&filename=PrismShare_${authorId}_cover.jpg`,
            });
          }

          const parsed: TikTokMetadata = {
            id: d.id || String(Date.now()),
            sourceUrl: clean.cleanUrl,
            title: d.title || 'TikTok Video',
            description: d.title || 'Extracted via PrismShare Engine',
            coverUrl: d.cover || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
            duration: d.duration || 15,
            author: {
              id: d.author?.id || 'creator',
              uniqueId: authorId,
              nickname: d.author?.nickname || 'TikTok Creator',
              avatar: d.author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
              verified: true,
              followerCount: this.formatNumber(d.author?.followers_count || 1200000),
            },
            stats: {
              playCount: this.formatNumber(d.play_count),
              diggCount: this.formatNumber(d.digg_count),
              commentCount: this.formatNumber(d.comment_count),
              shareCount: this.formatNumber(d.share_count),
            },
            music: {
              id: d.music_info?.id || 'mus_main',
              title: d.music_info?.title || 'Original Soundtrack',
              author: d.music_info?.author || d.author?.nickname || 'TikTok Audio',
              cover: d.music_info?.cover || d.cover,
              duration: d.duration || 15,
              playUrl: d.music || '',
            },
            streams,
            isRestricted: true,
            parsedAt: 'Live Clean Stream',
          };

          return { data: parsed, isLiveApi: true };
        }
      }
    } catch {}

    throw new Error('Could not extract this video. Please make sure the TikTok link is public, accessible, and not age-restricted.');
  }

  private static formatNumber(num: number | undefined): string {
    if (!num) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return String(num);
  }

  /**
   * Real binary file download with progress tracking
   */
  static async downloadStream(
    stream: DownloadStream,
    metadata: TikTokMetadata,
    onProgress: (progress: number, speed: string, downloadedBytes: string) => void
  ): Promise<{ blobUrl: string; filename: string; blob: Blob }> {
    const extension = stream.format;
    const authorSafe = metadata.author.uniqueId.replace(/[^a-zA-Z0-9_-]/g, '') || 'creator';
    const idSafe = metadata.id || 'video';
    const filename = `PrismShare_${authorSafe}_${idSafe}_${stream.quality.replace(/\s+/g, '_')}.${extension}`;

    // Prefer streamUrl or proxyUrl
    const downloadTarget = stream.downloadProxyUrl || stream.streamUrl;

    const response = await fetch(downloadTarget);
    if (!response.ok) {
      // If proxy failed, retry direct URL
      if (stream.directUrl && stream.directUrl !== downloadTarget) {
        return this.downloadDirect(stream.directUrl, filename, extension, onProgress);
      }
      throw new Error(`Failed to download video stream (HTTP ${response.status})`);
    }

    const contentLength = Number(response.headers.get('content-length')) || 0;
    const reader = response.body?.getReader();

    if (!reader) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      onProgress(100, 'Complete', `${(blob.size / 1024 / 1024).toFixed(1)} MB`);
      return { blobUrl, filename, blob };
    }

    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;
    const startTime = Date.now();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      if (value) {
        chunks.push(value);
        receivedBytes += value.length;

        const elapsedSeconds = (Date.now() - startTime) / 1000;
        const speedMBps = elapsedSeconds > 0 ? (receivedBytes / 1024 / 1024 / elapsedSeconds).toFixed(1) : '8.5';
        const receivedMB = (receivedBytes / 1024 / 1024).toFixed(1);
        const totalMBNum = contentLength > 0 ? contentLength / 1024 / 1024 : (parseFloat(stream.sizeEstimate) || 12);
        const totalMB = totalMBNum.toFixed(1);

        const progressPercent = contentLength > 0 
          ? Math.min(99, Math.round((receivedBytes / contentLength) * 100))
          : Math.min(95, Math.round((receivedBytes / (totalMBNum * 1024 * 1024)) * 100));

        onProgress(progressPercent, `${speedMBps} MB/s`, `${receivedMB} MB / ${totalMB} MB`);
      }
    }

    const mimeType = extension === 'mp3' ? 'audio/mpeg' : (extension === 'jpg' ? 'image/jpeg' : 'video/mp4');
    const blob = new Blob(chunks as BlobPart[], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);

    onProgress(100, 'Complete', `${(receivedBytes / 1024 / 1024).toFixed(1)} MB`);
    return { blobUrl, filename, blob };
  }

  private static async downloadDirect(
    url: string,
    filename: string,
    extension: string,
    onProgress: (progress: number, speed: string, downloadedBytes: string) => void
  ): Promise<{ blobUrl: string; filename: string; blob: Blob }> {
    const res = await fetch(url);
    const blob = await res.blob();
    const mimeType = extension === 'mp3' ? 'audio/mpeg' : (extension === 'jpg' ? 'image/jpeg' : 'video/mp4');
    const typedBlob = new Blob([blob], { type: mimeType });
    const blobUrl = URL.createObjectURL(typedBlob);
    onProgress(100, 'Complete', `${(typedBlob.size / 1024 / 1024).toFixed(1)} MB`);
    return { blobUrl, filename, blob: typedBlob };
  }

  /**
   * Save video binary to device disk or Photos / Camera Roll
   */
  static triggerBrowserDownload(urlOrBlob: string, filename: string) {
    const a = document.createElement('a');
    a.href = urlOrBlob;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
      } catch {}
    }, 1000);
  }
}
