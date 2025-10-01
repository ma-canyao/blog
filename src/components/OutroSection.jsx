import React, { useState, useEffect } from 'react';
import { SpiralAnimation } from './ui/spiral-animation';

const OutroSection = () => {
  const [showButton, setShowButton] = useState(false);

  // 淡入按钮
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowButton(true);
    }, 2000);
    
    return () => clearTimeout(timer);
  }, []);

  const handleExplore = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="outro relative w-full overflow-hidden bg-black">
      {/* 螺旋动画全屏显示 */}
      <div className="relative w-full h-screen">
        <SpiralAnimation />
        
        {/* 优雅的文字按钮 */}
        <div 
          className={`
            absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10
            transition-all duration-1500 ease-out
            ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}
        >
          <button 
            onClick={handleExplore}
            className="
              text-white text-2xl tracking-[0.2em] uppercase font-extralight
              transition-all duration-700
              hover:tracking-[0.3em] hover:scale-110
              animate-pulse
            "
          >
            Explore
          </button>
        </div>
      </div>
    </section>
  );
};

export default OutroSection;
