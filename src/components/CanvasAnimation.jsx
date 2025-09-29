import React, { useRef, useEffect, useCallback } from 'react';

const CanvasAnimation = ({ currentFrame, onImagesLoaded }) => {
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const frameCountRef = useRef(198);
  const loadedImagesRef = useRef(0);

  const setCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    const pixelRatio = window.devicePixelRatio || 1;
    
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    context.scale(pixelRatio, pixelRatio);
  }, []);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    context.clearRect(0, 0, canvasWidth, canvasHeight);

    const img = imagesRef.current[currentFrame];
    if (img && img.complete && img.naturalWidth > 0) {
      const imageAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = canvasWidth / canvasHeight;

      let drawWidth, drawHeight, drawX, drawY;

      if (imageAspect > canvasAspect) {
        drawHeight = canvasHeight;
        drawWidth = drawHeight * imageAspect;
        drawX = (canvasWidth - drawWidth) / 2;
        drawY = 0;
      } else {
        drawWidth = canvasWidth;
        drawHeight = drawWidth / imageAspect;
        drawX = 0;
        drawY = (canvasHeight - drawHeight) / 2;
      }
      context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    }
  }, [currentFrame]);

  useEffect(() => {
    setCanvasSize();
  }, [setCanvasSize]);

  useEffect(() => {
    render();
  }, [render]);

  useEffect(() => {
    const frameCount = frameCountRef.current;
    const currentFrame = (index) => `/frames/Image${index + 1}.jpg`;

    const onLoad = () => {
      loadedImagesRef.current++;
      if (loadedImagesRef.current === frameCount) {
        render();
        onImagesLoaded();
      }
    };

    // 预加载所有图片
    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.onload = onLoad;
      img.onerror = onLoad; // 错误时也要调用，避免卡住
      img.src = currentFrame(i);
      imagesRef.current.push(img);
    }

    const handleResize = () => {
      setCanvasSize();
      render();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [onImagesLoaded, render, setCanvasSize]);

  return <canvas ref={canvasRef} />;
};

export default CanvasAnimation;
