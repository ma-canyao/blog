import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { HomeIcon, Search, FolderOpen, MessageSquare, Star, User, Sun, Moon } from 'lucide-react';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useTheme } from '@/hooks/useTheme';
import SuggestiveSearch from '@/components/ui/suggestive-search';
import { AnimatePresence, motion } from 'framer-motion';

function Home() {
  const navigate = useNavigate();
  const [showDock, setShowDock] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const { darkMode, toggleTheme } = useTheme();
  const themeButtonRef = useRef(null);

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

  // 博客文章数据
  const blogPosts = [
    {
      id: 1,
      title: '深入理解 React 18 的新特性',
      excerpt: '探索 React 18 带来的并发渲染、自动批处理和全新的 Hooks，了解如何在项目中应用这些强大的功能...',
      category: '技术',
      date: '2025-01-15',
      readTime: '8 分钟',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80'
    },
    {
      id: 2,
      title: '构建现代化的 3D Web 体验',
      excerpt: '使用 Three.js 和 React 创建令人惊叹的 3D 交互场景，让你的网站脱颖而出...',
      category: '设计',
      date: '2025-01-10',
      readTime: '12 分钟',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80'
    },
    {
      id: 3,
      title: 'TypeScript 最佳实践指南',
      excerpt: '从基础到进阶，掌握 TypeScript 在大型项目中的应用技巧和设计模式...',
      category: '技术',
      date: '2025-01-05',
      readTime: '10 分钟',
      image: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80'
    },
    {
      id: 4,
      title: '我的编程之路与思考',
      excerpt: '分享我从新手到专业开发者的成长历程，以及对技术学习的一些心得体会...',
      category: '生活',
      date: '2025-01-01',
      readTime: '6 分钟',
      image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&q=80'
    },
    {
      id: 5,
      title: '前端性能优化实战技巧',
      excerpt: '从加载速度到运行性能，全方位提升你的 Web 应用体验...',
      category: '技术',
      date: '2023-12-28',
      readTime: '15 分钟',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80'
    },
    {
      id: 6,
      title: 'UI/UX 设计趋势 2025',
      excerpt: '探索即将到来的设计趋势，从新拟态到玻璃态，再到动态设计...',
      category: '设计',
      date: '2023-12-20',
      readTime: '7 分钟',
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80'
    }
  ];

  const dockItems = [
    {
      title: '主页',
      icon: <HomeIcon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => navigate('/'),
    },
    {
      title: '搜索',
      icon: <Search className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => setShowSearch(!showSearch),
    },
    {
      title: '分类',
      icon: <FolderOpen className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
    },
    {
      title: '消息',
      icon: <MessageSquare className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
    },
    {
      title: '收藏',
      icon: <Star className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
    },
    {
      title: '个人',
      icon: <User className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
    },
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
      <div className="absolute top-6 z-10" style={{ left: '124px' }}>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-700 to-gray-900 dark:from-gray-200 dark:to-gray-400">
          Blog
        </h1>
      </div>

      {/* Dock 导航栏 - 页面顶部中间 */}
      <div 
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
          showDock ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8 pointer-events-none'
        }`}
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
      </div>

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
                  left: 'calc(50% - 275px - 15px)',
                  width: '550px', 
                  maxWidth: '90vw' 
                }}
              >
                <SuggestiveSearch
                  suggestions={[
                    "搜索你喜欢的文章...",
                    "搜索技术博客...",
                    "搜索设计相关...",
                    "搜索生活感悟...",
                  ]}
                  effect="typewriter"
                  className="bg-white dark:bg-gray-800 shadow-xl border-gray-300 dark:border-gray-600 w-full"
                  onChange={(val) => console.log('搜索:', val)}
                />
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
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">关于我</h3>
              <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-gray-200 dark:border-gray-700">
                <img 
                  src="/head_portrait.jpg" 
                  alt="头像" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-center">
                全栈开发者 · 设计爱好者
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">
                热爱技术，喜欢探索新事物，记录成长的点点滴滴。
              </p>
            </div>

            {/* 热门标签 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">热门标签</h3>
              <div className="flex flex-wrap gap-2">
                {['React', 'TypeScript', 'JavaScript', 'CSS', 'Node.js', 'UI/UX', 'Web3', '性能优化'].map(tag => (
                  <span
                    key={tag}
                    className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 语录 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">每日语录</h3>
              <div className="relative">
                <svg className="absolute top-0 left-0 w-8 h-8 text-gray-300 dark:text-gray-600 opacity-50" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/>
                </svg>
                <p className="text-gray-700 dark:text-gray-300 italic pl-10 leading-relaxed">
                  代码如诗，技术如画，用心书写每一行代码，记录每一次成长。
                </p>
              </div>
            </div>

            {/* 站点统计 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 transition-colors">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">站点信息</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">建站日期</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">2025-01-01</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">运行天数</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">
                    {Math.floor((new Date().getTime() - new Date('2025-01-01').getTime()) / (1000 * 60 * 60 * 24))} 天
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">文章数量</span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">{blogPosts.length} 篇</span>
                </div>
              </div>
            </div>
          </aside>

          {/* 主内容区 - 移到右边 */}
          <div className="flex-1">
            {/* 文章列表 */}
            <div className="space-y-6">
              {blogPosts.map(post => (
                <article
                  key={post.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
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
                        <span className="text-sm text-gray-500 dark:text-gray-400">{post.date}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">· {post.readTime}</span>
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
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 页脚 */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 dark:text-gray-500 py-12 mt-20 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm">© 2025 Blog. All rights reserved.</p>
            <p className="text-xs mt-2">用心记录，分享技术与生活</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;

