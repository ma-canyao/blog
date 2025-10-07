import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Calendar, Loader, Bell, ArrowLeft, HomeIcon, Search, Link, Music, Images, User, Sun, Moon, Settings } from 'lucide-react';
import MagicBento from '@/components/ui/MagicBento';
import ProfileEditDialog from '@/components/ProfileEditDialog';
import AccountSettingsDialog from '@/components/AccountSettingsDialog';
import { authAPI, favoritesAPI, notificationsAPI, friendLinksAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import { motion } from 'framer-motion';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useTheme } from '@/hooks/useTheme';
import SyncedAudioPlayer from '@/components/SyncedAudioPlayer.tsx';
import ContactDialog from '@/components/ContactDialog';

function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const { darkMode, toggleTheme } = useTheme();
  const themeButtonRef = useRef(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // 获取当前用户信息
    const loadUserInfo = async () => {
      console.log('开始加载用户信息...');
      
      // 检查是否有 token
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      
      if (!token || token === 'undefined' || token === 'null') {
        console.log('没有有效的 token，清理并跳转到登录页');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }
      
      const currentUser = authAPI.getCurrentUser();
      console.log('LocalStorage 中的用户信息:', currentUser);
      
      if (!currentUser) {
        console.log('没有有效的用户信息，清理并跳转到登录页');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }
      
      // 先设置当前用户，避免一直显示加载中
      console.log('设置初始用户状态:', currentUser);
      setUser(currentUser);
      
      // 从后端获取最新的用户信息
      try {
        console.log('正在从后端获取用户信息...');
        const response = await authAPI.getMe();
        console.log('后端响应:', response);
        
        const latestUser = response.data?.data || response.data;
        console.log('解析后的用户信息:', latestUser);
        
        if (latestUser && latestUser.id) {
          setUser(latestUser);
          localStorage.setItem('user', JSON.stringify(latestUser));
          // 触发 userChange 事件通知其他组件
          window.dispatchEvent(new Event('userChange'));
          console.log('用户信息更新成功');
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
        console.error('错误详情:', error.response?.data || error.message);
        // 即使获取失败也使用本地用户信息
      }
    };

    loadUserInfo();
    loadFavorites();
    loadNotifications();
  }, [navigate]);

  // 监听用户状态变化
  useEffect(() => {
    const handleUserChange = () => {
      const updatedUser = authAPI.getCurrentUser();
      if (updatedUser) {
        setUser(updatedUser);
        console.log('用户状态已同步:', updatedUser);
      }
    };

    // 监听 userChange 事件和 storage 事件
    window.addEventListener('userChange', handleUserChange);
    window.addEventListener('storage', handleUserChange);

    return () => {
      window.removeEventListener('userChange', handleUserChange);
      window.removeEventListener('storage', handleUserChange);
    };
  }, []);

  const loadFavorites = async () => {
    try {
      setFavoritesLoading(true);
      const response = await favoritesAPI.getUserFavorites();
      console.log('收藏列表数据:', response.data);
      const favoritesData = response.data.data?.favorites || response.data.data || [];
      setFavorites(favoritesData);
    } catch (error) {
      console.error('加载收藏列表失败:', error);
      setFavorites([]);
    } finally {
      setFavoritesLoading(false);
    }
  };

  const loadNotifications = async () => {
    try {
      setNotificationsLoading(true);
      const response = await notificationsAPI.getAll({ limit: 10 });
      console.log('通知列表数据:', response.data);
      const notificationsData = response.data.data?.notifications || [];
      const unreadCountData = response.data.data?.unread_count || 0;
      setNotifications(notificationsData);
      setUnreadCount(unreadCountData);
    } catch (error) {
      console.error('加载通知列表失败:', error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleUpdateUser = (updatedUser) => {
    console.log('Updating user state:', updatedUser);
    if (updatedUser && updatedUser.id) {
      // 创建一个新对象以确保 React 检测到变化
      const newUser = { ...updatedUser };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      console.log('User state updated successfully');
    } else {
      console.error('Invalid user data received:', updatedUser);
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    navigate('/blog');
  };

  // 处理友情链接点击
  const handleFriendLinksClick = async () => {
    try {
      const response = await friendLinksAPI.check();
      if (response.data.data.hasLinks) {
        navigate('/friend-links');
      } else {
        setShowContactDialog(true);
      }
    } catch (error) {
      console.error('检查友情链接失败:', error);
      setShowContactDialog(true);
    }
  };

  // 渲染收藏卡片的自定义内容
  const renderFavoritesCard = () => {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <Heart className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-bold text-white">我的收藏</h3>
          {!favoritesLoading && (
            <span className="text-xs text-gray-400">({favorites.length})</span>
          )}
        </div>
        
        {favoritesLoading ? (
          <div className="flex items-center justify-center flex-1">
            <Loader className="w-6 h-6 text-orange-500 animate-spin" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <Heart className="w-8 h-8 text-gray-600 mb-2" />
            <p className="text-sm text-gray-400">还没有收藏</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2 max-h-48">
            {favorites.slice(0, 5).map((article) => (
              <div
                key={article.id}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/blog/${encodeURIComponent(article.title)}`);
                }}
                className="bg-white/5 hover:bg-white/10 rounded-lg p-2 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white line-clamp-1 mb-1">
                  {article.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {article.category && (
                    <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded">
                      {article.category}
                    </span>
                  )}
                  {article.created_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(article.created_at).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // 处理点击通知
  const handleNotificationClick = async (notification) => {
    console.log('📬 点击通知:', notification);
    console.log('🔗 通知链接:', notification.link);
    
    try {
      // 如果通知未读，标记为已读
      if (!notification.is_read) {
        await notificationsAPI.markAsRead(notification.id);
        
        // 立即更新本地状态
        setNotifications(prev => 
          prev.map(n => 
            n.id === notification.id 
              ? { ...n, is_read: true } 
              : n
          )
        );
        
        // 更新未读数量
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      // 跳转到通知链接
      if (notification.link) {
        console.log('🚀 准备跳转到:', notification.link);
        navigate(notification.link);
        console.log('✅ navigate 调用完成');
      }
    } catch (error) {
      console.error('标记通知已读失败:', error);
      // 即使失败也跳转
      if (notification.link) {
        navigate(notification.link);
      }
    }
  };

  // 渲染通知卡片的自定义内容
  const renderNotificationsCard = () => {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-bold text-white">消息中心</h3>
          {!notificationsLoading && unreadCount > 0 && (
            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        
        {notificationsLoading ? (
          <div className="flex items-center justify-center flex-1">
            <Loader className="w-6 h-6 text-orange-500 animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <Bell className="w-8 h-8 text-gray-600 mb-2" />
            <p className="text-sm text-gray-400">暂无通知</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {notifications.slice(0, 10).map((notification) => (
              <div
                key={notification.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNotificationClick(notification);
                }}
                className={`${
                  notification.is_read ? 'bg-white/5' : 'bg-orange-500/10'
                } hover:bg-white/10 rounded-lg p-2.5 cursor-pointer transition-colors`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-white line-clamp-1 mb-0.5">
                      {notification.title}
                    </h4>
                    <p className="text-xs text-gray-400 line-clamp-1 mb-0.5">
                      {notification.content}
                    </p>
                    <span className="text-[10px] text-gray-500 block">
                      {new Date(notification.created_at).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {!notification.is_read && (
                    <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-1"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const cardData = [
    {
      color: '#060010',
      title: '个人资料',
      description: '查看和编辑你的个人信息',
      label: '账户',
      onClick: () => setShowProfileEdit(true)
    },
    {
      color: '#060010',
      title: '我的文章',
      description: `已发布 0 篇文章`,
      label: '内容',
      onClick: () => {
        toast.info('文章管理功能开发中，敬请期待...');
      }
    },
    {
      color: '#060010',
      title: '我的收藏',
      description: '',
      label: '收藏',
      customContent: renderFavoritesCard(),
      onClick: () => {}
    },
    {
      color: '#060010',
      title: '消息中心',
      description: '',
      label: '通知',
      customContent: renderNotificationsCard(),
      onClick: () => {}
    },
    {
      color: '#060010',
      title: '账户设置',
      description: '管理密码、邮箱和隐私设置',
      label: '设置',
      onClick: () => setShowAccountSettings(true)
    },
    {
      color: '#060010',
      title: '退出登录',
      description: '安全退出当前账户',
      label: '登出',
      onClick: handleLogout
    }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">加载中...</div>
      </div>
    );
  }

  // 导航栏按钮配置
  const dockItems = [
    {
      title: '主页',
      icon: <HomeIcon className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => navigate('/blog'),
    },
    {
      title: '搜索',
      icon: <Search className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => navigate('/blog'),
    },
    {
      title: '友情链接',
      icon: <Link className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: handleFriendLinksClick,
    },
    {
      title: '音乐',
      icon: <Music className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => setShowMusicPlayer(!showMusicPlayer),
    },
    {
      title: '相册',
      icon: <Images className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => navigate('/album'),
    },
    {
      title: '个人',
      icon: <User className='h-full w-full text-neutral-600 dark:text-neutral-300' />,
      onClick: () => {},
    },
    // 管理员专用按钮
    ...(user?.role === 'admin' ? [{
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
      {/* 顶部导航栏 - 水平布局 */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4">
        {/* 返回按钮 - 左侧 */}
        <button
          onClick={() => navigate('/blog')}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:opacity-70 transition-opacity"
        >
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>

        {/* Dock 导航栏 - 中间 */}
        <div className="flex-shrink-0">
          <Dock className='items-center bg-gray-50 dark:bg-gray-800' magnification={50} distance={100} panelHeight={56}>
            {dockItems.map((item, idx) => (
              <DockItem
                key={idx}
                className='aspect-square rounded-full bg-white dark:bg-gray-700 shadow-lg cursor-pointer transition-colors'
                onClick={(e) => {
                  if (item.ref) {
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

        {/* 用户信息 - 右侧 */}
        <div className="flex items-center gap-3">
          {user.avatar ? (
            <img
              key={user.avatar?.substring(0, 100)}
              src={user.avatar}
              alt={user.username}
              className="w-10 h-10 rounded-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm"
            style={{ display: user.avatar ? 'none' : 'flex' }}
          >
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {user.username}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {user.email}
            </div>
          </div>
        </div>
      </div>

      {/* 音乐播放器 */}
      {showMusicPlayer && (
        <SyncedAudioPlayer onClose={() => setShowMusicPlayer(false)} position="bottom-right" />
      )}

      {/* MagicBento 卡片网格 */}
      <div className="max-w-7xl mx-auto px-6 pt-[114px] pb-12">
        <div className="flex justify-center items-center">
          <MagicBento
            cardData={cardData}
            textAutoHide={true}
            enableStars={true}
            enableSpotlight={true}
            enableBorderGlow={true}
            enableTilt={true}
            enableMagnetism={true}
            clickEffect={true}
            spotlightRadius={300}
            particleCount={12}
            glowColor="255, 140, 0"
          />
        </div>
      </div>

      {/* 对话框 */}
      <ProfileEditDialog
        isOpen={showProfileEdit}
        onClose={() => setShowProfileEdit(false)}
        user={user}
        onUpdate={handleUpdateUser}
      />
      
      <AccountSettingsDialog
        isOpen={showAccountSettings}
        onClose={() => setShowAccountSettings(false)}
      />

      {/* 联系作者弹框 */}
      <ContactDialog 
        isOpen={showContactDialog} 
        onClose={() => setShowContactDialog(false)} 
      />
      
      {/* Toast通知 */}
      <ToastContainer />
    </div>
  );
}

export default UserProfile;

