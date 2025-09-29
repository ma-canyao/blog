import React from 'react';
import CanvasAnimation from './CanvasAnimation';

const HeroSection = ({ currentFrame, onImagesLoaded }) => {
  return (
    <section className="hero">
      <CanvasAnimation currentFrame={currentFrame} onImagesLoaded={onImagesLoaded} />
      <div className="hero-content">
        <div className="header">
          <h1>0ne unified workspace to build, test, and ship AI faster</h1>
          <p>Trusted by</p>
          <div className="client-logos">
            <div className="client-logo">
              <img 
                src="https://ae-pic-a1.aliexpress-media.com/kf/Sb900db0ad7604a83b297a51d9222905bm/624x160.png"
                alt="Client 1" 
              />
            </div>
            <div className="client-logo">
              <img 
                src="https://kingkey.com.cn/img/logo.jpg" 
                alt="Client 2" 
              />
            </div>
            <div className="client-logo">
              <img 
                src="https://www.kaisagroup.com/touch/images/logo.png" 
                alt="Client 3" 
              />
            </div>
            <div className="client-logo">
              <img 
                src="https://p4.lefile.cn/fes/cms/2021/09/24/skz7mq0zavm0hd8xfaq0nrofxcwje3959207.png"
                alt="Client 4" 
              />
            </div>
          </div>
        </div>
      </div>
      <div className="hero-img-container">
        <div className="hero-img">
          <img src="/notion_calendar.png" alt="Hero" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
