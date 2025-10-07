import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HomeIcon, Search, Link, Music, Images, User, Sun, Moon, Settings } from 'lucide-react';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useTheme } from '@/hooks/useTheme';
import { motion } from 'framer-motion';
import { authAPI, friendLinksAPI } from '@/services/api';
import ContactDialog from './ContactDialog';

/**
 * BlogNavigation - 博客通用导航栏组件
 * @param {Object} props
 * @param {string} props.title - 页面标题（可选）
 * @param {boolean} props.showTitle - 是否显示标题（默认 true）
 * @param {function} props.onSearchToggle - 搜索按钮点击回调（可选）
 * @param {function} props.onMusicToggle - 音乐按钮点击回调（可选）
 */
function BlogNavigation({ 
  title = 'Blog', 
  showTitle = true, 
  onSearchToggle = null,
  onMusicToggle = null 
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDock, setShowDock] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const { darkMode, toggleTheme } = useTheme();
  const themeButtonRef = useRef(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);

  // 组件加载日志
  console.log('🎨 BlogNavigation 组件已加载 - 版本 2.0 with FriendLinks');

  useEffect(() => {
    setHasLoaded(true);
    // 获取当前用户
    const user = authAPI.getCurrentUser();
    setCurrentUser(user);
  }, []);

  // 处理友情链接点击
  const handleFriendLinksClick = async () => {
    try {
      console.log('🔍 开始检查友情链接...');
      const response = await friendLinksAPI.check();
      console.log('📊 API响应:', response.data);
      console.log('✅ hasLinks:', response.data.data.hasLinks);
      console.log('📈 count:', response.data.data.count);
      
      if (response.data.data.hasLinks) {
        // 有友情链接，跳转到友情链接页面
        console.log('🚀 检测到友情链接，准备跳转到 /friend-links');
        navigate('/friend-links');
      } else {
        // 没有友情链接，显示联系对话框
        console.log('📭 没有友情链接，显示联系对话框');
        setShowContactDialog(true);
      }
    } catch (error) {
      console.error('❌ 检查友情链接失败:', error);
      // 出错时显示联系对话框
      setShowContactDialog(true);
    }
  };

  // 监听用户变化
  useEffect(() => {
    const handleUserChange = () => {
      const user = authAPI.getCurrentUser();
      setCurrentUser(user);
    };

    window.addEventListener('userChange', handleUserChange);
    window.addEventListener('storage', handleUserChange);

    return () => {
      window.removeEventListener('userChange', handleUserChange);
      window.removeEventListener('storage', handleUserChange);
    };
  }, []);

  // 滚动显隐逻辑
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowDock(false);
      } else {
        setShowDock(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const dockItems = [
    {
      title: '主页',
      icon: <HomeIcon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => navigate('/blog'),
    },
    {
      title: '搜索',
      icon: <Search className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        if (onSearchToggle) {
          onSearchToggle();
        } else if (location.pathname !== '/blog') {
          navigate('/blog');
        }
      },
    },
    {
      title: '友情链接',
      icon: <Link className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        console.log('🖱️ 友情链接按钮被点击！');
        handleFriendLinksClick();
      },
    },
    {
      title: '音乐',
      icon: <Music className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        if (onMusicToggle) {
          onMusicToggle();
        }
      },
    },
    {
      title: '相册',
      icon: <Images className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        navigate('/album');
      },
    },
    {
      title: '个人',
      icon: <User className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        // 检查是否登录
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
        } else {
          // 跳转到用户管理页面
          navigate('/blog/user');
        }
      },
    },
    // 管理员专用按钮
    ...(currentUser?.role === 'admin' ? [{
      title: '管理',
      icon: <Settings className='h-full w-full text-orange-600 dark:text-orange-400' />,
      onClick: () => navigate('/admin'),
    }] : []),
    {
      title: darkMode ? '日间模式' : '夜间模式',
      icon: darkMode ?
        <Sun className='h-full w-full text-neutral-600 dark:text-neutral-300' /> :
        <Moon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
      ref: themeButtonRef,
    },
  ];

  return (
    <>
      {/* 页面标题 - 页面左上角 */}
      {showTitle && (
        <motion.div 
          className="fixed top-6 z-10" 
          style={{ left: '124px' }}
          initial={{ x: -200, opacity: 0, rotate: -20 }}
          animate={{ 
            x: showDock ? 0 : -200,
            opacity: showDock ? 1 : 0,
            rotate: hasLoaded ? 0 : -20
          }}
          transition={{ 
            duration: hasLoaded ? 0.3 : 0.8,
            delay: hasLoaded ? 0 : 0,
            ease: hasLoaded ? 'easeOut' : 'backOut'
          }}
        >
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-200 dark:to-gray-400">
            {title}
          </h1>
        </motion.div>
      )}

      {/* Dock 导航栏 - 页面顶部偏左 */}
      <motion.div 
        className="fixed -translate-x-1/2 z-50"
        style={{ left: 'calc(50% - 200px)', pointerEvents: showDock ? 'auto' : 'none' }}
        initial={{ y: -100, opacity: 0, scale: 0.8 }}
        animate={{ 
          y: showDock ? 16 : -100,
          opacity: showDock ? 1 : 0,
          scale: hasLoaded ? 1 : 0.8
        }}
        transition={{ 
          duration: hasLoaded ? 0.3 : 0.8,
          delay: hasLoaded ? 0 : 0.2,
          ease: hasLoaded ? 'easeOut' : 'backOut'
        }}
      >
        <Dock className='items-center bg-gray-50 dark:bg-gray-800' magnification={50} distance={100} panelHeight={56}>
          {dockItems.map((item, idx) => (
            <DockItem
              key={idx}
              className='aspect-square rounded-full bg-white dark:bg-gray-700 shadow-lg cursor-pointer transition-colors'
              onClick={(e) => {
                if (item.ref) {
                  // 主题切换按钮
                  toggleTheme(e.currentTarget);
                } else {
                  item.onClick();
                }
              }}
            >
              <DockLabel>{item.title}</DockLabel>
              <DockIcon>{item.icon}</DockIcon>
            </DockItem>
          ))}
        </Dock>
      </motion.div>

      {/* 联系作者弹框 */}
      <ContactDialog 
        isOpen={showContactDialog} 
        onClose={() => setShowContactDialog(false)} 
      />
    </>
  );
}

export default BlogNavigation;

