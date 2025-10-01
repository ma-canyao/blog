"use client";

import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const formatTime = (seconds: number = 0) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

const CustomSlider = ({
  value,
  onChange,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) => {
  return (
    <motion.div
      className={cn(
        "relative w-full h-1 bg-white/20 rounded-full cursor-pointer",
        className
      )}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = (x / rect.width) * 100;
        onChange(Math.min(Math.max(percentage, 0), 100));
      }}
    >
      <motion.div
        className="absolute top-0 left-0 h-full bg-white rounded-full"
        style={{ width: `${value}%` }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
    </motion.div>
  );
};

export type AudioPlayerProps = {
  src: string;
  cover?: string;
  title?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalTracks?: number;
  autoPlay?: boolean;
  onPlayStateChange?: (playing: boolean) => void;
};

const AudioPlayer = ({
  src,
  cover,
  title,
  onPrevious,
  onNext,
  currentIndex,
  totalTracks,
  autoPlay = false,
  onPlayStateChange,
}: AudioPlayerProps) => {
  // 使用独立的 Audio 对象，不依赖 DOM
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isInitialized = useRef(false);
  const onPlayStateChangeRef = useRef(onPlayStateChange);
  const prevSrcRef = useRef<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // 更新回调引用
  React.useEffect(() => {
    onPlayStateChangeRef.current = onPlayStateChange;
  }, [onPlayStateChange]);

  // 创建持久的音频对象，完全独立于组件渲染
  React.useEffect(() => {
    if (!audioRef.current) {
      console.log('创建独立的音频对象');
      const audio = new Audio();
      audio.preload = 'metadata';
      audioRef.current = audio;
      isInitialized.current = true;

      // 绑定事件监听器 - 使用箭头函数确保能访问最新状态
      const handleTimeUpdate = () => {
        if (audio && isFinite(audio.duration)) {
          const prog = (audio.currentTime / audio.duration) * 100;
          setProgress(isFinite(prog) ? prog : 0);
          setCurrentTime(audio.currentTime);
          setDuration(audio.duration);
        }
      };

      const handleLoadedMetadata = () => {
        if (audio && isFinite(audio.duration)) {
          console.log('音频元数据加载完成，时长:', audio.duration);
          setDuration(audio.duration);
        }
      };

      const handleLoadedData = () => {
        if (audio && isFinite(audio.duration)) {
          console.log('音频数据加载完成，时长:', audio.duration);
          setDuration(audio.duration);
        }
      };

      // 监听音频的播放和暂停事件，确保状态同步
      const handlePlay = () => {
        console.log('音频开始播放');
        setIsPlaying(true);
        onPlayStateChangeRef.current?.(true);
      };

      const handlePause = () => {
        console.log('音频已暂停');
        setIsPlaying(false);
        onPlayStateChangeRef.current?.(false);
      };

      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('loadeddata', handleLoadedData);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      
      console.log('音频对象创建完成');
    }

    // 清理函数
    return () => {
      // 不要在这里销毁 audio，保持它持久存在
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      // 暂停播放
      audio.pause();
      // 状态会由 'pause' 事件监听器自动更新
    } else {
      // 开始播放
      if (audio.readyState >= 2) {
        // 音频已加载，直接播放
        audio.play().catch(err => {
          console.error('播放失败:', err.message);
        });
        // 状态会由 'play' 事件监听器自动更新
      } else {
        // 音频还未加载，等待加载完成
        const handleCanPlay = () => {
          audio.play().catch(err => {
            console.error('播放失败:', err.message);
          });
          // 状态会由 'play' 事件监听器自动更新
        };
        audio.addEventListener('canplay', handleCanPlay, { once: true });
      }
    }
  };


  const handleSeek = (value: number) => {
    if (audioRef.current && audioRef.current.duration) {
      const time = (value / 100) * audioRef.current.duration;
      if (isFinite(time)) {
        audioRef.current.currentTime = time;
        setProgress(value);
      }
    }
  };

  const handleShuffle = () => {
    setIsShuffle(!isShuffle);
  };

  const handleRepeat = () => {
    setIsRepeat(!isRepeat);
  };

  const handlePrevious = () => {
    if (onPrevious) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setProgress(0);
      setCurrentTime(0);
      onPrevious();
    }
  };

  const handleNext = () => {
    if (onNext) {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setProgress(0);
      setCurrentTime(0);
      onNext();
    }
  };

  // Reset and auto-play when src changes
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    // 只有当 src 真正改变时才重新加载
    if (prevSrcRef.current === src) {
      // src 没变，直接返回，不做任何操作
      return;
    }

    // src 改变了，需要重新加载
    console.log('音频源改变，加载新音频:', src);
    prevSrcRef.current = src;
    
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);

    // 更新音频源
    audio.src = src;
    audio.load();
    
    // 如果设置了自动播放，等待音频可以播放时再播放
    if (autoPlay) {
      const handleCanPlay = () => {
        audio.play().catch(err => {
          console.log('自动播放失败:', err.message);
        });
        // 状态会由 'play' 事件监听器自动更新
      };

      audio.addEventListener('canplay', handleCanPlay, { once: true });
      
      return () => {
        audio.removeEventListener('canplay', handleCanPlay);
      };
    }
  }, [src, autoPlay]);

  // Handle audio ended - auto play next track
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
      } else if (onNext) {
        onNext();
      }
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [isRepeat, onNext]);

  if (!src) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="relative flex flex-col mx-auto rounded-3xl overflow-hidden bg-[#11111198] shadow-[0_0_20px_rgba(0,0,0,0.2)] backdrop-blur-sm p-3 w-[280px] h-auto"
        initial={{ opacity: 0, filter: "blur(10px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, filter: "blur(10px)" }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
          delay: 0.1,
          type: "spring",
        }}
        layout
      >
        {/* 音频对象在 useEffect 中创建，不需要 JSX 元素 */}

        <motion.div
          className="flex flex-col relative"
          layout
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* Cover  */}
          {cover && (
            <motion.div className="bg-white/20 overflow-hidden rounded-[16px] h-[180px] w-full relative">
              <img
                src={cover}
                alt="cover"
                className="!object-cover w-full my-0 p-0 !mt-0 border-none !h-full"
              />
            </motion.div>
          )}

          <motion.div className="flex flex-col w-full gap-y-2">
            {/* Title and Track Info */}
            <div className="flex flex-col items-center mt-1">
              {title && (
                <motion.h3 className="text-white font-bold text-base text-center">
                  {title}
                </motion.h3>
              )}
              {currentIndex !== undefined && totalTracks !== undefined && (
                <motion.p className="text-white/60 text-xs text-center mt-0.5">
                  {currentIndex + 1} / {totalTracks}
                </motion.p>
              )}
            </div>

            {/* Slider */}
            <motion.div className="flex flex-col gap-y-1">
              <CustomSlider
                value={progress}
                onChange={handleSeek}
                className="w-full"
              />
              <div className="flex items-center justify-between">
                <span className="text-white text-sm">
                  {formatTime(currentTime)}
                </span>
                <span className="text-white text-sm">
                  {formatTime(duration)}
                </span>
              </div>
            </motion.div>

            {/* Controls */}
            <motion.div className="flex items-center justify-center w-full">
              <div className="flex items-center gap-2 w-fit bg-[#11111198] rounded-[16px] p-2">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShuffle();
                    }}
                    className={cn(
                      "text-white hover:bg-[#111111d1] hover:text-white h-8 w-8 rounded-full",
                      isShuffle && "bg-[#111111d1] text-white"
                    )}
                  >
                    <Shuffle className="h-5 w-5" />
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevious();
                    }}
                    className="text-white hover:bg-[#111111d1] hover:text-white h-8 w-8 rounded-full"
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlay();
                    }}
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-[#111111d1] hover:text-white h-8 w-8 rounded-full"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                  </Button>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNext();
                    }}
                    className="text-white hover:bg-[#111111d1] hover:text-white h-8 w-8 rounded-full"
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRepeat();
                    }}
                    className={cn(
                      "text-white hover:bg-[#111111d1] hover:text-white h-8 w-8 rounded-full",
                      isRepeat && "bg-[#111111d1] text-white"
                    )}
                  >
                    <Repeat className="h-5 w-5" />
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AudioPlayer;
