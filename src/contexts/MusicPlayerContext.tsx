import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { musicAPI } from '../services/api';

export interface MusicTrack {
  id: number;
  title: string;
  artist: string;
  cover: string;
  audio: string;
}

interface MusicPlayerContextType {
  // 播放状态
  isPlaying: boolean;
  currentTrackIndex: number;
  currentTime: number;
  duration: number;
  volume: number;
  
  // 播放器引用
  audioRef: React.RefObject<HTMLAudioElement>;
  
  // 控制方法
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setTrack: (index: number) => void;
  
  // 当前曲目信息
  currentTrack: MusicTrack;
  
  // 音乐列表
  tracks: MusicTrack[];
  totalTracks: number;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [tracks, setTracks] = useState<MusicTrack[]>([]); // 从数据库加载的音乐列表
  const [loading, setLoading] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentTrackIndex];

  // 从数据库加载音乐列表
  useEffect(() => {
    const fetchMusic = async () => {
      try {
        const response = await musicAPI.getAll();
        const dbTracks = response.data.data.map((track: any) => ({
          id: track.id,
          title: track.title,
          artist: track.artist || 'Unknown Artist',
          cover: track.cover?.startsWith('http') ? track.cover : `http://localhost:5000${track.cover}`,
          audio: track.audio_url?.startsWith('http') ? track.audio_url : `http://localhost:5000${track.audio_url}`,
        }));
        
        setTracks(dbTracks);
      } catch (error) {
        console.error('加载音乐列表失败:', error);
        setTracks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMusic();
  }, []);

  // 更新播放时间和状态
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      // 自动播放下一首
      setCurrentTrackIndex((prev) => 
        prev === tracks.length - 1 ? 0 : prev + 1
      );
    };

    const handlePlay = () => {
      console.log('🎵 音频开始播放');
      setIsPlaying(true);
    };

    const handlePause = () => {
      console.log('⏸️ 音频已暂停');
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, []);

  // 当曲目变化时，更新 audio src
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    console.log('🎵 设置音频源:', currentTrack.audio);
    console.log('🎵 当前曲目:', currentTrack.title);
    
    audio.src = currentTrack.audio;
    audio.load();

    // 如果之前在播放，切换曲目后继续播放
    if (isPlaying) {
      audio.play().catch((error) => {
        console.error('❌ 播放失败:', error);
        console.error('音频源:', currentTrack.audio);
      });
    }
  }, [currentTrackIndex, tracks]);

  const play = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.play().catch(console.error);
      // 不直接设置状态，让 'play' 事件监听器来更新
    }
  };

  const pause = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      // 不直接设置状态，让 'pause' 事件监听器来更新
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const next = () => {
    setCurrentTrackIndex((prev) => 
      prev === tracks.length - 1 ? 0 : prev + 1
    );
  };

  const previous = () => {
    setCurrentTrackIndex((prev) => 
      prev === 0 ? tracks.length - 1 : prev - 1
    );
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = time;
      setCurrentTime(time);
    }
  };

  const setVolume = (vol: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = vol;
      setVolumeState(vol);
    }
  };

  const setTrack = (index: number) => {
    if (index >= 0 && index < tracks.length) {
      setCurrentTrackIndex(index);
    }
  };

  const value: MusicPlayerContextType = {
    isPlaying,
    currentTrackIndex,
    currentTime,
    duration,
    volume,
    audioRef,
    play,
    pause,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    setTrack,
    currentTrack,
    tracks,
    totalTracks: tracks.length,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {/* 全局音频元素 */}
      <audio ref={audioRef} />
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
};

