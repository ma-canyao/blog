import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Music, Images, Users, Settings, X, UserPlus, Link } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI, blogAPI, musicAPI, albumsAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import axios from 'axios';

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalMusic: 0,
    totalAlbums: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [showAddAdminDialog, setShowAddAdminDialog] = useState(false);
  const [adminForm, setAdminForm] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // 确保只有管理员可以访问
  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/blog');
    } else {
      fetchStats();
      checkSuperAdmin();
    }
  }, [navigate]);

  const checkSuperAdmin = async () => {
    try {
      const response = await authAPI.checkSuperAdmin();
      setIsSuperAdmin(response.data.data.isSuperAdmin);
    } catch (error) {
      console.error('检查超级管理员失败:', error);
      setIsSuperAdmin(false);
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // 并行获取所有统计数据
      const [postsRes, musicRes, albumsRes, usersRes] = await Promise.all([
        blogAPI.getAll({ limit: 1 }).catch(() => ({ data: { data: { pagination: { total: 0 } } } })),
        musicAPI.getAllAdmin().catch(() => ({ data: { data: [] } })),
        albumsAPI.getAll().catch(() => ({ data: { data: [] } })),
        axios.get('http://localhost:5000/api/auth/users/count', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }).catch(() => ({ data: { data: { count: 0 } } }))
      ]);

      setStats({
        totalPosts: postsRes.data.data?.pagination?.total || 0,
        totalMusic: musicRes.data.data?.length || 0,
        totalAlbums: albumsRes.data.data?.length || 0,
        totalUsers: usersRes.data.data?.count || 0,
      });
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    
    if (!adminForm.username || !adminForm.email || !adminForm.password) {
      toast.error('请填写所有字段');
      return;
    }

    try {
      setSubmitting(true);
      await authAPI.addAdmin(adminForm);
      toast.success('管理员添加成功！');
      setShowAddAdminDialog(false);
      setAdminForm({
        username: '',
        email: '',
        password: '',
      });
      fetchStats(); // 刷新统计数据
    } catch (error) {
      console.error('添加管理员失败:', error);
      toast.error(error.response?.data?.message || '添加管理员失败');
    } finally {
      setSubmitting(false);
    }
  };

  const cards = [
    {
      title: '文章管理',
      description: '创建、编辑、删除文章',
      icon: FileText,
      color: 'from-blue-500 to-blue-600',
      path: '/blog/admin/posts',
    },
    {
      title: '音乐管理',
      description: '添加、删除、排序音乐',
      icon: Music,
      color: 'from-purple-500 to-purple-600',
      path: '/admin/music',
    },
    {
      title: '相册管理',
      description: '管理相册和图片',
      icon: Images,
      color: 'from-pink-500 to-pink-600',
      path: '/admin/albums',
    },
    {
      title: '权限管理',
      description: '分配用户权限',
      icon: Users,
      color: 'from-green-500 to-green-600',
      path: '/admin/permissions',
    },
    {
      title: '友情链接',
      description: '管理友情链接',
      icon: Link,
      color: 'from-yellow-500 to-orange-600',
      path: '/admin/friend-links',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* 顶部导航 */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/blog')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  管理员控制台
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  欢迎，{authAPI.getCurrentUser()?.username}
                </p>
              </div>
            </div>
            {isSuperAdmin && (
              <button
                onClick={() => setShowAddAdminDialog(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all shadow-lg hover:shadow-xl"
                title="添加管理员"
              >
                <Settings className="w-5 h-5" />
                <span>设置</span>
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Toast 通知 */}
      <ToastContainer />

      {/* 主要内容 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6"
        >
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(card.path)}
                className="cursor-pointer group"
              >
                <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                  {/* 渐变背景 */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
                  
                  {/* 图标 */}
                  <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${card.color} mb-4`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>

                  {/* 内容 */}
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {card.description}
                  </p>

                  {/* 箭头 */}
                  <div className="mt-6 flex items-center text-blue-600 dark:text-blue-400 font-medium group-hover:translate-x-2 transition-transform">
                    进入管理
                    <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* 统计信息 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          <div 
            onClick={() => navigate('/blog/admin/posts')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all cursor-pointer group"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">总文章数</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {loading ? '...' : stats.totalPosts}
            </p>
          </div>
          <div 
            onClick={() => navigate('/admin/music')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all cursor-pointer group"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">总音乐数</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {loading ? '...' : stats.totalMusic}
            </p>
          </div>
          <div 
            onClick={() => navigate('/admin/albums')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all cursor-pointer group"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">总相册数</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
              {loading ? '...' : stats.totalAlbums}
            </p>
          </div>
          <div 
            onClick={() => navigate('/admin/users')}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all cursor-pointer group"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">注册用户</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
              {loading ? '...' : stats.totalUsers}
            </p>
          </div>
        </motion.div>
      </div>

      {/* 添加管理员对话框 */}
      <AnimatePresence>
        {showAddAdminDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddAdminDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <UserPlus className="w-6 h-6" />
                  添加管理员
                </h2>
                <button
                  onClick={() => setShowAddAdminDialog(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddAdmin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    用户名 *
                  </label>
                  <input
                    type="text"
                    value={adminForm.username}
                    onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="输入管理员用户名"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    邮箱 *
                  </label>
                  <input
                    type="email"
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="输入管理员邮箱"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    密码 *
                  </label>
                  <input
                    type="password"
                    value={adminForm.password}
                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="输入管理员密码（至少6位）"
                    required
                    minLength={6}
                  />
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>注意：</strong>新添加的管理员将拥有大部分管理权限，但无法添加其他管理员。
                  </p>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-lg font-medium transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? '添加中...' : '确认添加'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddAdminDialog(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    取消
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminDashboard;
