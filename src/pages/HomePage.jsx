import React from 'react';
import Navigation from '../components/Navigation';
import HeroSection from '../components/HeroSection';
import OutroSection from '../components/OutroSection';
import useScrollAnimation from '../hooks/useScrollAnimation';

function HomePage() {
  const { currentFrame, onImagesLoaded } = useScrollAnimation();

  return (
    <div className="App">
      <Navigation />
      <HeroSection 
        currentFrame={currentFrame} 
        onImagesLoaded={onImagesLoaded} 
      />
      <OutroSection />
    </div>
  );
}

export default HomePage;

