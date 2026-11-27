import React, { useState, useRef } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Bookmark, 
  Share2, 
  Music2, 
  Play, 
  Pause, 
  AlertCircle,
  Volume2,
  VolumeX,
  ChevronLeft
} from 'lucide-react';
import { TikTokMetadata } from '../types';
import { haptics } from '../services/haptics';

interface TikTokMockAppProps {
  video: TikTokMetadata;
  onOpenShareSheet: () => void;
  onBackToPrismShare: () => void;
}

export const TikTokMockApp: React.FC<TikTokMockAppProps> = ({
  video,
  onOpenShareSheet,
  onBackToPrismShare,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    haptics.lightImpact();
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    haptics.lightImpact();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    haptics.mediumImpact();
    onOpenShareSheet();
  };

  return (
    <div className="relative h-full w-full bg-black select-none overflow-hidden flex flex-col justify-between">
      {/* Background Video Stream */}
      <video
        ref={videoRef}
        src={video.streams[0]?.streamUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'}
        poster={video.coverUrl}
        playsInline
        loop
        autoPlay
        muted={isMuted}
        className="absolute inset-0 h-full w-full object-cover"
        onClick={togglePlay}
      />

      {/* Dimmed gradient scrims for contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

      {/* TikTok Top Nav Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-safe pb-2">
        <button
          onClick={onBackToPrismShare}
          className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md border border-white/20 hover:bg-black/80 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Exit to PrismShare</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-bold text-white/70">
          <span className="hover:text-white cursor-pointer">Following</span>
          <span className="text-white border-b-2 border-white pb-0.5">For You</span>
        </div>

        <button
          onClick={toggleMute}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-cyan-400" />}
        </button>
      </div>

      {/* Play/Pause Center Indicator */}
      {!isPlaying && (
        <div 
          onClick={togglePlay}
          className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 cursor-pointer"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md shadow-xl">
            <Play className="h-8 w-8 ml-1" />
          </div>
        </div>
      )}

      {/* Restricted Video Status Badge (Notice for the User) */}
      {video.isRestricted && (
        <div className="relative z-10 mx-4 mt-2 rounded-xl bg-amber-500/20 backdrop-blur-md border border-amber-500/30 px-3 py-2 text-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
            <p className="text-[11px] leading-tight font-medium">
              Creator restricted: Direct "Save Video" is blocked. Tap <span className="font-bold underline text-white">Share</span> below to test Way 2 handoff!
            </p>
          </div>
        </div>
      )}

      {/* TikTok Right Actions Sidebar (Vertical Stack) */}
      <div className="relative z-10 self-end mr-3 flex flex-col items-center gap-4 mb-20">
        {/* Creator Avatar with follow plus */}
        <div className="relative mb-2">
          <img
            src={video.author.avatar}
            alt={video.author.nickname}
            className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-md"
          />
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
            +
          </div>
        </div>

        {/* Like */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            haptics.lightImpact();
            setLiked(!liked);
          }}
          className="flex flex-col items-center gap-1 text-white hover:scale-110 active:scale-95 transition-transform"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm">
            <Heart className={`h-6 w-6 ${liked ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
          </div>
          <span className="text-[11px] font-semibold text-white drop-shadow">{video.stats.diggCount}</span>
        </button>

        {/* Comments */}
        <div className="flex flex-col items-center gap-1 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <span className="text-[11px] font-semibold text-white drop-shadow">{video.stats.commentCount}</span>
        </div>

        {/* Bookmark */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            haptics.lightImpact();
            setBookmarked(!bookmarked);
          }}
          className="flex flex-col items-center gap-1 text-white hover:scale-110 active:scale-95 transition-transform"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm">
            <Bookmark className={`h-6 w-6 ${bookmarked ? 'fill-amber-400 text-amber-400' : 'text-white'}`} />
          </div>
          <span className="text-[11px] font-semibold text-white drop-shadow">Save</span>
        </button>

        {/* Way 2 Trigger: SHARE BUTTON */}
        <button
          onClick={handleShareClick}
          className="group relative flex flex-col items-center gap-1 text-white hover:scale-110 active:scale-95 transition-transform"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg shadow-cyan-500/50 animate-pulse">
            <Share2 className="h-6 w-6" />
          </div>
          <span className="text-[11px] font-bold text-cyan-300 drop-shadow">Share</span>
          <span className="text-[9px] font-medium text-emerald-400">Way 2</span>
        </button>
      </div>

      {/* Bottom Info Bar: Creator Handle, Caption, Sound */}
      <div className="relative z-10 px-4 pb-6 max-w-[80%]">
        <h4 className="text-sm font-bold text-white drop-shadow">@{video.author.uniqueId}</h4>
        <p className="text-xs text-white/90 line-clamp-2 mt-1 drop-shadow">
          {video.title}
        </p>

        {/* Music Sound Disk */}
        <div className="mt-2.5 flex items-center gap-2 text-white/80">
          <Music2 className="h-3.5 w-3.5 text-cyan-400 animate-spin" />
          <span className="text-[11px] font-medium truncate max-w-[200px]">
            {video.music.title} · {video.music.author}
          </span>
        </div>
      </div>
    </div>
  );
};
