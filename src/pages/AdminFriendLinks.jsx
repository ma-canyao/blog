import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Link as LinkIcon, Trash2, Edit2, X, ExternalLink } from 'lucide-react';
import { friendLinksAPI, authAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import ImageUploader from '@/components/ImageUploader';
import { motion, AnimatePresence } from 'framer-motion';

function AdminFriendLinks() {
  const navigate = useNavigate();
  const { confirm, ConfirmDialog } = useConfirm();

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    logo: '',
    description: '',
    category: 'default',
  });

  // 确保只有管理员可以访问
  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/admin');
    } else {
      fetchLinks();
    }
  }, [navigate]);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await friendLinksAPI.getAllAdmin();
      setLinks(response.data.data);
    } catch (error) {
      console.error('获取友情链接列表失败:', error);
      toast.error('获取友情链接列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.url) {
      toast.error('网站名称和链接不能为空');
      return;
    }

    try {
      if (editingLink) {
        await friendLinksAPI.update(editingLink.id, formData);
        toast.success('友情链接更新成功');
      } else {
        await friendLinksAPI.create(formData);
        toast.success('友情链接添加成功');
      }

      setShowAddDialog(false);
      setEditingLink(null);
      setFormData({ name: '', url: '', logo: '', description: '', category: 'default' });
      fetchLinks();
    } catch (error) {
      console.error('操作失败:', error);
      toast.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (link) => {
    const confirmed = await confirm({
      title: '确认删除',
      message: `确定要删除友情链接"${link.name}"吗？`,
      confirmText: '删除',
      cancelText: '取消',
    });

    if (confirmed) {
      try {
        await friendLinksAPI.delete(link.id);
        toast.success('友情链接删除成功');
        fetchLinks();
      } catch (error) {
        console.error('删除失败:', error);
        toast.error('删除失败');
      }
    }
  };

  const handleEdit = (link) => {
    setEditingLink(link);
    setFormData({
      name: link.name,
      url: link.url,
      logo: link.logo || '',
      description: link.description || '',
      category: link.category || 'default',
    });
    setShowAddDialog(true);
  };

  const handleToggleActive = async (link) => {
    try {
      await friendLinksAPI.update(link.id, { is_active: !link.is_active });
      toast.success(link.is_active ? '已禁用' : '已启用');
      fetchLinks();
    } catch (error) {
      console.error('更新失败:', error);
      toast.error('更新失败');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <ToastContainer />
      <ConfirmDialog />

      {/* 顶部导航 */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回</span>
            </button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              友情链接管理
            </h1>
          </div>
          <button
            onClick={() => {
              setEditingLink(null);
              setFormData({ name: '', url: '', logo: '', description: '', category: 'default' });
              setShowAddDialog(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            <span>添加友情链接</span>
          </button>
        </div>
      </div>

      {/* 友情链接列表 */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
            <LinkIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">还没有添加友情链接</p>
            <button
              onClick={() => setShowAddDialog(true)}
              className="mt-4 text-purple-600 dark:text-purple-400 hover:underline"
            >
              立即添加
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {links.map((link) => (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
              >
                <div className="p-6">
                  {/* Logo 和名称 */}
                  <div className="flex items-center gap-4 mb-4">
                    {link.logo ? (
                      <img
                        src={link.logo.startsWith('http') ? link.logo : `http://localhost:5000${link.logo}`}
                        alt={link.name}
                        className="w-16 h-16 rounded-lg object-cover border-2 border-purple-200 dark:border-purple-800"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white font-bold text-xl">
                        {link.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">{link.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{link.category}</p>
                    </div>
                  </div>

                  {/* URL */}
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline text-sm mb-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="truncate">{link.url}</span>
                  </a>

                  {/* 描述 */}
                  {link.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {link.description}
                    </p>
                  )}

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => handleToggleActive(link)}
                      className={`px-3 py-1 rounded text-sm ${
                        link.is_active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                      }`}
                    >
                      {link.is_active ? '已启用' : '已禁用'}
                    </button>
                    <div className="flex-1"></div>
                    <button
                      onClick={() => handleEdit(link)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    >
                      <Edit2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(link)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* 添加/编辑对话框 */}
      <AnimatePresence>
        {showAddDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowAddDialog(false);
              setEditingLink(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {editingLink ? '编辑友情链接' : '添加友情链接'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddDialog(false);
                      setEditingLink(null);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      网站名称 *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入网站名称"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      网站链接 *
                    </label>
                    <input
                      type="url"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="https://example.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      网站 Logo
                    </label>
                    {formData.logo && (
                      <div className="mb-4">
                        <img
                          src={formData.logo.startsWith('http') ? formData.logo : `http://localhost:5000${formData.logo}`}
                          alt="Logo 预览"
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <input
                      type="text"
                      value={formData.logo}
                      onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入图片 URL 或上传图片"
                    />
                    <div className="mt-2">
                      <ImageUploader
                        onUploadSuccess={(url) => setFormData({ ...formData, logo: url })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      分类
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="default">默认</option>
                      <option value="friend">朋友</option>
                      <option value="tech">技术</option>
                      <option value="resource">资源</option>
                      <option value="other">其他</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      网站描述
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入网站描述"
                      rows="3"
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                    >
                      {editingLink ? '保存更改' : '添加友情链接'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddDialog(false);
                        setEditingLink(null);
                      }}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white py-3 rounded-lg font-medium transition-colors"
                    >
                      取消
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminFriendLinks;

