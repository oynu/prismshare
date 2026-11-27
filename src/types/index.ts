/**
 * PrismShare Core Domain & Phone App Types
 */

export interface AuthorInfo {
  id: string;
  uniqueId: string;
  nickname: string;
  avatar: string;
  verified: boolean;
  followerCount: string;
}

export interface VideoStats {
  playCount: string;
  diggCount: string;
  commentCount: string;
  shareCount: string;
}

export interface MusicInfo {
  id: string;
  title: string;
  author: string;
  cover: string;
  duration: number;
  playUrl: string;
}

export interface DownloadStream {
  id: 'hd_nowm' | 'sd_nowm' | 'original_wm' | 'audio_mp3' | 'cover_hq' | string;
  label: string;
  sublabel: string;
  format: 'mp4' | 'mp3' | 'jpg';
  quality: string;
  sizeEstimate: string;
  badge?: string;
  streamUrl: string;
  directUrl?: string;
  downloadProxyUrl?: string;
}

export interface TikTokMetadata {
  id: string;
  sourceUrl: string;
  title: string;
  description: string;
  coverUrl: string;
  duration: number;
  author: AuthorInfo;
  stats: VideoStats;
  music: MusicInfo;
  streams: DownloadStream[];
  isRestricted: boolean;
  parsedAt: string;
}

export interface DownloadJob {
  id: string;
  metadata: TikTokMetadata;
  selectedStream: DownloadStream;
  progress: number;
  downloadSpeed: string;
  downloadedBytes: string;
  totalBytes: string;
  status: 'idle' | 'preparing' | 'downloading' | 'saving_gallery' | 'completed' | 'error';
  errorMessage?: string;
  blobUrl?: string;
  blob?: Blob;
  savedToGallery: boolean;
  completedAt?: string;
}

export type DeviceFrameType = 'iphone16' | 'pixel9' | 'canvas';
export type AppViewMode = 'prismshare' | 'tiktok_share_demo';
export type MainTabType = 'simulator' | 'blueprint' | 'codebase' | 'design_tokens';
export type CodebaseLanguage = 'flutter' | 'react_native';

// Mobile Phone App Tab System
export type MobileTab = 'downloader' | 'vault' | 'tiktok_feed' | 'blueprint' | 'codebase';
