import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, UserPlus, Shield, Images } from 'lucide-react';
import { albumsAPI, authAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

function AdminPermissions() {
  const navigate = useNavigate();
  const { confirm, ConfirmDialog } = useConfirm();

  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/blog');
    } else {
      fetchAlbums();
      fetchUsers();
    }
  }, [navigate]);

  const fetchAlbums = async () => {
    try {
      const response = await albumsAPI.getAll();
      setAlbums(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedAlbum(response.data.data[0]);
        fetchPermissions(response.data.data[0].id);
      }
    } catch (error) {
      console.error('获取相册列表失败:', error);
      toast.error('获取相册列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      // 获取所有用户（需要后端支持，这里暂时使用占位）
      // const response = await axios.get('http://localhost:5000/api/users');
      // setUsers(response.data.data);
      
      // 临时：假设有一些用户
      setUsers([]);
    } catch (error) {
      console.error('获取用户列表失败:', error);
    }
  };

  const fetchPermissions = async (albumId) => {
    try {
      const response = await albumsAPI.getPermissions(albumId);
      setPermissions(response.data.data);
    } catch (error) {
      console.error('获取权限列表失败:', error);
      toast.error('获取权限列表失败');
    }
  };

  const handleAlbumChange = (album) => {
    setSelectedAlbum(album);
    fetchPermissions(album.id);
  };

  const handleGrantPermission = async () => {
    if (!selectedUser) {
      toast.error('请选择用户');
      return;
    }

    try {
      await albumsAPI.grantPermission(selectedAlbum.id, {
        user_id: parseInt(selectedUser),
        can_add_photos: true,
      });
      toast.success('权限授予成功');
      setShowDialog(false);
      setSelectedUser('');
      fetchPermissions(selectedAlbum.id);
    } catch (error) {
      console.error('授予权限失败:', error);
      toast.error(error.response?.data?.message || '授予权限失败');
    }
  };

  const handleRevokePermission = async (permission) => {
    const confirmed = await confirm({
      title: '确认撤销',
      message: `确定要撤销 ${permission.username} 对此相册的权限吗？`,
      confirmText: '撤销',
      cancelText: '取消',
    });

    if (confirmed) {
      try {
        await albumsAPI.revokePermission(selectedAlbum.id, permission.user_id);
        toast.success('权限撤销成功');
        fetchPermissions(selectedAlbum.id);
      } catch (error) {
        console.error('撤销权限失败:', error);
        toast.error('撤销权限失败');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ToastContainer />
      <ConfirmDialog />

      {/* 顶部导航 */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  权限管理
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  分配用户对相册的上传权限
                </p>
              </div>
            </div>
            {selectedAlbum && (
              <button
                onClick={() => setShowDialog(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
                授予权限
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 左侧：相册列表 */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                选择相册
              </h2>
              <div className="space-y-3">
                {albums.map((album) => (
                  <button
                    key={album.id}
                    onClick={() => handleAlbumChange(album)}
                    className={`w-full p-4 rounded-xl text-left transition-all ${
                      selectedAlbum?.id === album.id
                        ? 'bg-blue-600 text-white shadow-lg scale-105'
                        : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Images className={`w-5 h-5 ${
                        selectedAlbum?.id === album.id ? 'text-white' : 'text-gray-400'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium truncate ${
                          selectedAlbum?.id === album.id ? 'text-white' : 'text-gray-900 dark:text-white'
                        }`}>
                          {album.title}
                        </h3>
                        <p className={`text-sm truncate ${
                          selectedAlbum?.id === album.id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                        }`}>
                          {album.photo_count || 0} 张图片
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 右侧：权限列表 */}
            <div className="lg:col-span-2">
              {selectedAlbum ? (
                <>
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-6 text-white">
                    <h2 className="text-2xl font-bold mb-2">{selectedAlbum.title}</h2>
                    <p className="text-blue-100">
                      已授权 {permissions.length} 个用户可以向此相册添加图片
                    </p>
                  </div>

                  {permissions.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
                      <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">
                        暂无用户被授权，点击"授予权限"开始
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {permissions.map((permission, index) => (
                        <motion.div
                          key={permission.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow hover:shadow-lg transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              {permission.avatar && permission.avatar !== 'null' && permission.avatar !== '' ? (
                                <img
                                  src={
                                    permission.avatar.startsWith('data:') || permission.avatar.startsWith('http')
                                      ? permission.avatar
                                      : `http://localhost:5000${permission.avatar}`
                                  }
                                  alt={permission.username}
                                  className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-lg"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = `<div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">${permission.username.charAt(0).toUpperCase()}</div>`;
                                  }}
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                  {permission.username.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <h3 className="font-medium text-gray-900 dark:text-white">
                                  {permission.username}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {permission.email}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                  授权时间: {new Date(permission.granted_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-sm font-medium">
                                可添加图片
                              </span>
                              <button
                                onClick={() => handleRevokePermission(permission)}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
                  <Images className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    请先选择一个相册
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 授予权限对话框 */}
      <AnimatePresence>
        {showDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                授予权限
              </h2>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  选择用户
                </label>
                <input
                  type="number"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  placeholder="输入用户 ID"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  提示：可以在用户列表中查看用户 ID。授予权限后，该用户可以向"{selectedAlbum?.title}"相册添加图片。
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleGrantPermission}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  确认授予
                </button>
                <button
                  onClick={() => setShowDialog(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white py-3 rounded-lg font-medium transition-colors"
                >
                  取消
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminPermissions;
