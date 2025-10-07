import { useState, useRef } from 'react';
import SyncedMusicDropdown from './SyncedMusicDropdown';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';

const Navigation = () => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 使用全局音乐播放器上下文
  const { 
    isPlaying, 
    play, 
  } = useMusicPlayer();

  const handleMouseEnter = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setShowPlayer(true);
    
    // 首次打开时自动播放
    if (!hasStarted && !isPlaying) {
      play();
      setHasStarted(true);
    }
  };

  const handleMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      setShowPlayer(false);
    }, 200);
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
            音乐 {isPlaying ? '♪' : '♫'}
          </a>
          <div 
            className="audio-player-dropdown"
            style={{ display: showPlayer ? 'block' : 'none' }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <SyncedMusicDropdown />
          </div>
        </div>
      </div>
      <div className="logo">
        <a href="#">
          <img src="https://www.gologo.com.cn/statics/assets-web/images/gologo.svg" alt="Logo" />
          Brewing
        </a>
      </div>
      <div className="nav-spacer"></div>
    </nav>
  );
};

export default Navigation;
