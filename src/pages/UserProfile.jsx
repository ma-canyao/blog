import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MagicBento from '@/components/ui/MagicBento';
import ProfileEditDialog from '@/components/ProfileEditDialog';
import AccountSettingsDialog from '@/components/AccountSettingsDialog';
import { authAPI } from '@/services/api';

function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);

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
          console.log('用户信息更新成功');
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
        console.error('错误详情:', error.response?.data || error.message);
        // 即使获取失败也使用本地用户信息
      }
    };

    loadUserInfo();
  }, [navigate]);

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
        alert('文章管理功能开发中...');
      }
    },
    {
      color: '#060010',
      title: '我的收藏',
      description: '查看你收藏的所有文章',
      label: '收藏',
      onClick: () => {
        alert('收藏列表功能开发中...');
      }
    },
    {
      color: '#060010',
      title: '消息中心',
      description: '查看评论、点赞和系统通知',
      label: '通知',
      onClick: () => {
        alert('消息中心功能开发中...');
      }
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

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-width: 1200px mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/blog')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              返回
            </button>
            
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
        </div>
      </nav>

      {/* MagicBento 卡片网格 */}
      <div className="max-width: 1200px mx-auto px-6 py-16">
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
    </div>
  );
}

export default UserProfile;

