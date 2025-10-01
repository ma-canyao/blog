import { useState, useRef } from 'react';
import AudioPlayer from './ui/audio-player';
import { musicList } from '../data/musicList';

const Navigation = () => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [shouldAutoPlay, setShouldAutoPlay] = useState(false);
  const [isUserPlaying, setIsUserPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentTrack = musicList[currentTrackIndex];

  const handleMouseEnter = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowPlayer(true);
    
    // 首次打开时自动播放
    if (!hasStarted) {
      setShouldAutoPlay(true);
      setHasStarted(true);
    }
  };

  const handleMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowPlayer(false);
    }, 200);
  };

  const handlePrevious = () => {
    setCurrentTrackIndex((prev) => 
      prev === 0 ? musicList.length - 1 : prev - 1
    );
    // 切换歌曲后继续播放（如果之前在播放或刚开始）
    if (isUserPlaying || hasStarted) {
      setShouldAutoPlay(true);
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => 
      prev === musicList.length - 1 ? 0 : prev + 1
    );
    // 切换歌曲后继续播放（如果之前在播放或刚开始）
    if (isUserPlaying || hasStarted) {
      setShouldAutoPlay(true);
    }
  };

  const handlePlayStateChange = (playing: boolean) => {
    setIsUserPlaying(playing);
  };

  return (
    <nav>
      <div className="nav-links">
        <a href="#">概述</a>
        <a href="#">项目</a>
        <div 
          className="music-link-container"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <a href="#" onClick={(e) => e.preventDefault()}>
            音乐 {isUserPlaying ? '♪' : '♫'}
          </a>
          <div 
            className="audio-player-dropdown"
            style={{ display: showPlayer ? 'block' : 'none' }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <AudioPlayer
              src={currentTrack.src}
              cover={currentTrack.cover}
              title={currentTrack.title}
              onPrevious={handlePrevious}
              onNext={handleNext}
              currentIndex={currentTrackIndex}
              totalTracks={musicList.length}
              autoPlay={shouldAutoPlay}
              onPlayStateChange={handlePlayStateChange}
            />
          </div>
        </div>
      </div>
      <div className="logo">
        <a href="#">
          <img src="https://www.gologo.com.cn/statics/assets-web/images/gologo.svg" alt="Logo" />
          Byewind
        </a>
      </div>
      <div className="nav-spacer"></div>
    </nav>
  );
};

export default Navigation;
