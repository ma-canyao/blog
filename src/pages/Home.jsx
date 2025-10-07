import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { HomeIcon, Search, Link, Music, Images, User, Sun, Moon, RefreshCw, Settings } from 'lucide-react';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useTheme } from '@/hooks/useTheme';
import SuggestiveSearch from '@/components/ui/suggestive-search';
import SplitText from '@/components/ui/SplitText';
import { AnimatePresence, motion } from 'framer-motion';
import { quotesAPI, authAPI, blogAPI, friendLinksAPI } from '@/services/api';
import { gsap } from 'gsap';
import { useMusicPlayer } from '@/contexts/MusicPlayerContext.tsx';
import SyncedAudioPlayer from '@/components/SyncedAudioPlayer.tsx';
import ContactDialog from '@/components/ContactDialog';

function Home() {
  const navigate = useNavigate();
  const [showDock, setShowDock] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const { darkMode, toggleTheme } = useTheme();
  const themeButtonRef = useRef(null);
  
  
  // 语录状态
  const [quote, setQuote] = useState({ content: '加载中...', author: '' });
  const [quoteLoading, setQuoteLoading] = useState(false);

  // 博客文章状态
  const [blogPosts, setBlogPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  
  // 搜索状态
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filteredPosts, setFilteredPosts] = useState([]);

  // 站点信息状态
  const SITE_START_DATE = '2025-10-05';
  const calculateRunningDays = () => {
    // 使用本地日期，避免时区问题
    const now = new Date();
    const startDate = new Date(SITE_START_DATE + 'T00:00:00');
    
    // 将两个日期都转换为本地日期的零点
    const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startDateLocal = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    
    const diffTime = nowDate.getTime() - startDateLocal.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };
  const [runningDays, setRunningDays] = useState(calculateRunningDays());

  // 交互卡片效果 Hook
  const useInteractiveCard = () => {
    const cardRef = useRef(null);

    useEffect(() => {
      const element = cardRef.current;
      if (!element) return;

      const handleMouseMove = (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // 倾斜效果
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        gsap.to(element, {
          rotateX,
          rotateY,
          duration: 0.3,
          ease: 'power2.out',
          transformPerspective: 1000,
        });

        // 磁力吸附效果
        const magnetX = (x - centerX) * 0.03;
        const magnetY = (y - centerY) * 0.03;

        gsap.to(element, {
          x: magnetX,
          y: magnetY,
          duration: 0.3,
          ease: 'power2.out',
        });
      };

      const handleMouseLeave = () => {
        gsap.to(element, {
          rotateX: 0,
          rotateY: 0,
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        });
      };

      element.addEventListener('mousemove', handleMouseMove);
      element.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        element.removeEventListener('mousemove', handleMouseMove);
        element.removeEventListener('mouseleave', handleMouseLeave);
      };
    }, []);

    return cardRef;
  };

  const aboutMeRef = useInteractiveCard();
  const quoteRef = useInteractiveCard();
  const siteInfoRef = useInteractiveCard();

  // 页面是否已加载（控制入场动画只播放一次）
  const [hasLoaded, setHasLoaded] = useState(false);
  
  // 当前用户信息
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    setHasLoaded(true);
    // 获取当前用户
    const user = authAPI.getCurrentUser();
    setCurrentUser(user);
    // 加载文章
    loadPosts();
  }, []);

  // 监听用户状态变化
  useEffect(() => {
    const handleUserChange = () => {
      const user = authAPI.getCurrentUser();
      setCurrentUser(user);
      console.log('用户状态已更新:', user);
    };

    // 监听自定义 userChange 事件和 storage 事件
    window.addEventListener('userChange', handleUserChange);
    window.addEventListener('storage', handleUserChange);

    return () => {
      window.removeEventListener('userChange', handleUserChange);
      window.removeEventListener('storage', handleUserChange);
    };
  }, []);

  // 运行天数自动更新
  useEffect(() => {
    // 立即更新一次
    setRunningDays(calculateRunningDays());

    // 每小时更新一次（避免过于频繁）
    const interval = setInterval(() => {
      setRunningDays(calculateRunningDays());
    }, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // 获取文章列表
  const loadPosts = async () => {
    try {
      setPostsLoading(true);
      const response = await blogAPI.getAll({ page: 1, limit: 100 });
      const posts = response.data.data.posts || [];
      setBlogPosts(posts);
      setFilteredPosts(posts); // 初始化时显示所有文章
    } catch (error) {
      console.error('加载文章失败:', error);
      setBlogPosts([]);
      setFilteredPosts([]);
    } finally {
      setPostsLoading(false);
    }
  };

  // 搜索过滤函数
  const handleSearch = (keyword) => {
    setSearchKeyword(keyword);
    
    if (!keyword.trim()) {
      // 如果搜索关键词为空，显示所有文章
      setFilteredPosts(blogPosts);
      return;
    }
    
    const lowerKeyword = keyword.toLowerCase().trim();
    
    const filtered = blogPosts.filter(post => {
      // 搜索标题
      const titleMatch = post.title?.toLowerCase().includes(lowerKeyword);
      
      // 搜索标签/分类
      const categoryMatch = post.category?.toLowerCase().includes(lowerKeyword);
      
      // 搜索时间（支持多种格式：2025、2025-10、2025-10-06、10月、十月）
      let dateMatch = false;
      if (post.created_at) {
        const dateStr = new Date(post.created_at).toLocaleDateString('zh-CN');
        const yearStr = new Date(post.created_at).getFullYear().toString();
        const monthStr = (new Date(post.created_at).getMonth() + 1).toString();
        
        dateMatch = dateStr.includes(lowerKeyword) || 
                   yearStr.includes(lowerKeyword) ||
                   (lowerKeyword.includes('月') && dateStr.includes(lowerKeyword.replace('月', ''))) ||
                   monthStr.includes(lowerKeyword);
      }
      
      // 搜索摘要
      const excerptMatch = post.excerpt?.toLowerCase().includes(lowerKeyword);
      
      return titleMatch || categoryMatch || dateMatch || excerptMatch;
    });
    
    setFilteredPosts(filtered);
  };

  // 确认搜索（关闭搜索框）
  const handleSearchConfirm = () => {
    if (searchKeyword.trim()) {
      setShowSearch(false);
    }
  };

  // 处理友情链接点击
  const handleFriendLinksClick = async () => {
    try {
      console.log('🔍 [Home页面] 开始检查友情链接...');
      const response = await friendLinksAPI.check();
      console.log('📊 [Home页面] API响应:', response.data);
      
      if (response.data.data.hasLinks) {
        console.log('🚀 [Home页面] 检测到友情链接，准备跳转');
        navigate('/friend-links');
      } else {
        console.log('📭 [Home页面] 没有友情链接，显示联系对话框');
        setShowContactDialog(true);
      }
    } catch (error) {
      console.error('❌ [Home页面] 检查友情链接失败:', error);
      setShowContactDialog(true);
    }
  };
  
  // 当博客文章列表更新时，重新应用搜索过滤
  useEffect(() => {
    if (searchKeyword) {
      handleSearch(searchKeyword);
    } else {
      setFilteredPosts(blogPosts);
    }
  }, [blogPosts]);

  // 获取随机语录
  const fetchRandomQuote = async () => {
    setQuoteLoading(true);
    try {
      const response = await quotesAPI.getRandom();
      setQuote(response.data.data);
    } catch (error) {
      console.error('获取语录失败:', error);
      setQuote({ content: '代码如诗，技术如画，用心书写每一行代码，记录每一次成长。', author: '佚名' });
    } finally {
      setQuoteLoading(false);
    }
  };

  // 初始加载语录
  useEffect(() => {
    fetchRandomQuote();
  }, []);

  // 自动刷新语录（每分钟刷新一次）
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRandomQuote();
    }, 60 * 1000); // 1分钟

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < 10) {
        // 在顶部时始终显示
        setShowDock(true);
      } else if (currentScrollY < lastScrollY) {
        // 向上滚动时显示
        setShowDock(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 80) {
        // 向下滚动时隐藏
        setShowDock(false);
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
      onClick: () => setShowSearch(!showSearch),
    },
    {
      title: '友情链接',
      icon: <Link className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        console.log('🖱️ [Home页面] 友情链接按钮被点击！');
        handleFriendLinksClick();
      },
    },
    {
      title: '音乐',
      icon: <Music className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {
        setShowMusicPlayer(!showMusicPlayer);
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Blog 标题 - 页面左上角 */}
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
          Blog
        </h1>
      </motion.div>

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

      {/* 搜索栏 - 使用 Portal 渲染到 body */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showSearch && (
            <>
              {/* 背景虚化遮罩 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/20 dark:bg-black/40 backdrop-blur-sm z-[45]"
                onClick={() => setShowSearch(false)}
              />
              
              {/* 搜索框 */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="fixed top-[150px] z-[60]"
                style={{ 
                  left: 'calc(50% - 275px - 15px + 25px)',
                  width: '550px', 
                  maxWidth: '90vw' 
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchConfirm();
                  }
                }}
              >
                <div className="relative">
                  <SuggestiveSearch
                    suggestions={[
                      "搜索文章标题...",
                      "搜索技术标签...",
                      "搜索时间 如：2025-10...",
                      "搜索分类...",
                    ]}
                    effect="typewriter"
                    className="bg-white dark:bg-gray-800 shadow-xl border-gray-300 dark:border-gray-600 w-full"
                    onChange={handleSearch}
                    showLeading={false}
                  />
                  {/* 搜索按钮 - 放在输入框末尾 */}
                  <button
                    onClick={handleSearchConfirm}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors z-10"
                    title="确认搜索（Enter）"
                  >
                    <Search className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* 主要内容区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-28">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 侧边栏 - 移到左边 */}
          <aside className="lg:w-80 space-y-6">
            {/* 关于我 */}
            <motion.div 
              ref={aboutMeRef}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors"
              style={{ transformStyle: 'preserve-3d' }}
              initial={{ x: -300, y: -100, opacity: 0, rotate: -15, scale: 0.8 }}
              animate={hasLoaded ? { x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.4, ease: 'backOut' }}
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">关于我</h3>
              <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-gray-200 dark:border-gray-700">
                <img 
                  src="/head_portrait.jpg" 
                  alt="头像" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-center">
                爬虫开发者 · 全栈爱好者
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">
                --请用心听，不要说话--
              </p>
            </motion.div>

            {/* 语录 */}
            <motion.div 
              ref={quoteRef}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors relative"
              style={{ transformStyle: 'preserve-3d' }}
              initial={{ x: -350, opacity: 0, rotate: 10, scale: 0.7 }}
              animate={hasLoaded ? { x: 0, opacity: 1, rotate: 0, scale: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.5, ease: 'backOut' }}
            >
              <button
                onClick={fetchRandomQuote}
                disabled={quoteLoading}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
                title="换一条"
              >
                <RefreshCw 
                  className={`w-4 h-4 text-gray-600 dark:text-gray-400 ${quoteLoading ? 'animate-spin' : ''}`}
                />
              </button>
              <div className="relative pr-12">
                <svg className="absolute top-0 left-0 w-8 h-8 text-gray-300 dark:text-gray-600 opacity-50 pointer-events-none" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/>
                </svg>
                <SplitText
                  key={quote.content}
                  text={quote.content}
                  className="text-gray-700 dark:text-gray-300 italic pl-10 leading-relaxed"
                  delay={30}
                  duration={0.5}
                  ease="power2.out"
                  from={{ opacity: 0, y: 15 }}
                  to={{ opacity: 1, y: 0 }}
                  tag="p"
                />
                {quote.author && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-right mt-2">
                    — {quote.author}
                  </p>
                )}
              </div>
            </motion.div>

            {/* 站点统计 */}
            <motion.div 
              ref={siteInfoRef}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors"
              style={{ transformStyle: 'preserve-3d' }}
              initial={{ x: -300, y: 100, opacity: 0, rotate: 15, scale: 0.8 }}
              animate={hasLoaded ? { x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.6, ease: 'backOut' }}
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">站点信息</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">建站日期</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">{SITE_START_DATE}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">运行天数</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">
                    {runningDays} 天
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">文章数量</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">{blogPosts.length} 篇</span>
                </div>
              </div>
            </motion.div>
          </aside>

          {/* 主内容区 - 移到右边 */}
          <div className="flex-1">
            {/* 搜索结果提示 */}
            {searchKeyword && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl shadow-sm p-4 border border-orange-200 dark:border-orange-800"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Search className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        搜索 "{searchKeyword}"
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        找到 {filteredPosts.length} 篇相关文章
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSearchKeyword('');
                      setFilteredPosts(blogPosts);
                      setShowSearch(false);
                    }}
                    className="text-sm text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-medium transition-colors"
                  >
                    清除搜索
                  </button>
                </div>
              </motion.div>
            )}

            {/* 文章列表 */}
            <div className="space-y-6">
              {postsLoading ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                  <div className="text-gray-400 dark:text-gray-500">加载中...</div>
                </div>
              ) : blogPosts.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center">
                  <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    还没有文章
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {currentUser?.role === 'admin' ? '点击导航栏的"管理"按钮开始创作吧！' : '敬请期待更多精彩内容...'}
                  </p>
                </div>
              ) : filteredPosts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-12 text-center"
                >
                  <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <Search className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    未找到相关文章
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    没有找到与 "{searchKeyword}" 相关的文章
                  </p>
                  <button
                    onClick={() => {
                      setSearchKeyword('');
                      setFilteredPosts(blogPosts);
                    }}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
                  >
                    清除搜索
                  </button>
                </motion.div>
              ) : (
                filteredPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  onClick={() => window.open(`/blog/${encodeURIComponent(post.title)}`, '_blank')}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
                  initial={{ x: 300, opacity: 0, rotate: 5, scale: 0.9 }}
                  animate={hasLoaded ? { x: 0, opacity: 1, rotate: 0, scale: 1 } : {}}
                  transition={{ 
                    duration: 0.6,
                    delay: 0.3 + index * 0.1,
                    ease: [0.34, 1.56, 0.64, 1],
                    opacity: { duration: 0.4 }
                  }}
                >
                  <div className="md:flex">
                    <div className="md:w-1/3 h-48 md:h-auto overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 rounded-xl"
                      />
                    </div>
                    <div className="md:w-2/3 p-6">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full">
                          {post.category}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(post.created_at).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <div className="mt-4">
                        <span className="text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors inline-flex items-center">
                          阅读更多 →
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              )))}
            </div>
          </div>
        </div>
      </div>

      {/* 音乐播放器 - 固定在右下角 */}
      {showMusicPlayer && (
        <SyncedAudioPlayer onClose={() => setShowMusicPlayer(false)} position="bottom-right" />
      )}

      {/* 页脚 */}
      <motion.footer 
        className="bg-gray-900 dark:bg-gray-950 text-gray-400 dark:text-gray-500 py-12 mt-20 transition-colors"
        initial={{ y: 100, opacity: 0 }}
        animate={hasLoaded ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 1.2, ease: 'backOut' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm">© 2025 Blog. All rights reserved.</p>
            <p className="text-xs mt-2">用心记录，分享技术与生活</p>
          </div>
        </div>
      </motion.footer>

      {/* 联系作者弹框 */}
      <ContactDialog 
        isOpen={showContactDialog} 
        onClose={() => setShowContactDialog(false)} 
      />
    </div>
  );
}

export default Home;

