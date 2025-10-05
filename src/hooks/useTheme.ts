import { useState, useEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';

export function useTheme() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    
    // 从 localStorage 读取保存的主题
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark';
    
    // 立即应用到 document
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    return isDark;
  });
  
  const buttonRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const syncTheme = () =>
      setDarkMode(document.documentElement.classList.contains('dark'));

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(async (triggerElement?: HTMLElement) => {
    const toggled = !darkMode;
    
    // 使用传入的元素或保存的引用
    const element = triggerElement || buttonRef.current;
    
    // 检查浏览器是否支持 View Transition API
    if (!document.startViewTransition || !element) {
      // 不支持的浏览器直接切换
      flushSync(() => {
        setDarkMode(toggled);
        document.documentElement.classList.toggle('dark', toggled);
        localStorage.setItem('theme', toggled ? 'dark' : 'light');
      });
      return;
    }

    await document.startViewTransition(() => {
      flushSync(() => {
        setDarkMode(toggled);
        document.documentElement.classList.toggle('dark', toggled);
        localStorage.setItem('theme', toggled ? 'dark' : 'light');
      });
    }).ready;

    const { left, top, width, height } = element.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const maxDistance = Math.hypot(
      Math.max(centerX, window.innerWidth - centerX),
      Math.max(centerY, window.innerHeight - centerY)
    );

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${centerX}px ${centerY}px)`,
          `circle(${maxDistance}px at ${centerX}px ${centerY}px)`,
        ],
      },
      {
        duration: 700,
        easing: 'ease-in-out',
        pseudoElement: '::view-transition-new(root)',
      }
    );
  }, [darkMode]);

  return {
    darkMode,
    toggleTheme,
    buttonRef,
  };
}

