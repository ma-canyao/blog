import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit2, X } from 'lucide-react';
import { albumsAPI, authAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import ImageUploader from '@/components/ImageUploader';
import { motion, AnimatePresence } from 'framer-motion';

function AdminAlbumPhotos() {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const { confirm, ConfirmDialog } = useConfirm();

  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    img: '',
    tag: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/blog');
    } else {
      fetchAlbumData();
    }
  }, [albumId, navigate]);

  const fetchAlbumData = async () => {
    try {
      setLoading(true);
      const response = await albumsAPI.getAll();
      const albumData = response.data.data.find(a => a.id === parseInt(albumId));
      
      if (!albumData) {
        toast.error('相册不存在');
        navigate('/admin/albums');
        return;
      }

      setAlbum(albumData);
      
      // 获取相册详情（包含图片）
      const detailResponse = await albumsAPI.getBySlug(albumData.slug);
      setPhotos(detailResponse.data.data.photos || []);
    } catch (error) {
      console.error('获取相册数据失败:', error);
      toast.error('获取相册数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.img) {
      toast.error('名称和图片不能为空');
      return;
    }

    try {
      if (editingPhoto) {
        // 注意：当前后端不支持更新图片，需要先删除再添加
        await albumsAPI.deletePhoto(albumId, editingPhoto.id);
        await albumsAPI.addPhoto(albumId, formData);
        toast.success('图片更新成功');
      } else {
        await albumsAPI.addPhoto(albumId, formData);
        toast.success('图片添加成功');
      }

      setShowDialog(false);
      setEditingPhoto(null);
      setFormData({
        name: '',
        img: '',
        tag: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      fetchAlbumData();
    } catch (error) {
      console.error('操作失败:', error);
      toast.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (photo) => {
    const confirmed = await confirm({
      title: '确认删除',
      message: `确定要删除图片"${photo.name}"吗？`,
      confirmText: '删除',
      cancelText: '取消',
    });

    if (confirmed) {
      try {
        await albumsAPI.deletePhoto(albumId, photo.id);
        toast.success('图片删除成功');
        fetchAlbumData();
      } catch (error) {
        console.error('删除失败:', error);
        toast.error('删除失败');
      }
    }
  };

  const handleEdit = (photo) => {
    setEditingPhoto(photo);
    setFormData({
      name: photo.name,
      img: photo.img,
      tag: photo.tag || '',
      description: photo.description || '',
      date: photo.date || new Date().toISOString().split('T')[0],
    });
    setShowDialog(true);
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
                onClick={() => navigate('/admin/albums')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {album?.title || '相册'}
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  共 {photos.length} 张图片
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingPhoto(null);
                setFormData({
                  name: '',
                  img: '',
                  tag: '',
                  description: '',
                  date: new Date().toISOString().split('T')[0],
                });
                setShowDialog(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加图片
            </button>
          </div>
        </div>
      </div>

      {/* 图片网格 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">暂无图片，点击"添加图片"开始</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {photos.map((photo, index) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group relative aspect-square rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700 shadow-lg hover:shadow-2xl transition-all"
              >
                <img
                  src={photo.img.startsWith('http') ? photo.img : `http://localhost:5000${photo.img}`}
                  alt={photo.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />

                {/* 常驻上传者标签 */}
                {photo.uploader_name && (
                  <div className="absolute top-2 left-2 z-10">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-purple-500/90 backdrop-blur-sm text-white text-xs rounded-full shadow-lg">
                      {photo.uploader_avatar && photo.uploader_avatar !== 'null' && photo.uploader_avatar !== '' ? (
                        <img
                          src={
                            photo.uploader_avatar.startsWith('data:') || photo.uploader_avatar.startsWith('http')
                              ? photo.uploader_avatar
                              : `http://localhost:5000${photo.uploader_avatar}`
                          }
                          alt={photo.uploader_name}
                          className="w-4 h-4 rounded-full object-cover border border-white/50"
                        />
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-[8px] font-bold border border-white/50">
                          {photo.uploader_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {photo.uploader_name}
                    </span>
                  </div>
                )}

                {/* 悬浮信息 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h4 className="text-white font-medium mb-1 truncate">{photo.name}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      {photo.tag && (
                        <span className="inline-block px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                          {photo.tag}
                        </span>
                      )}
                      {photo.uploader_name && (
                        <span className="inline-block px-2 py-1 bg-purple-500 text-white text-xs rounded-full">
                          上传者: {photo.uploader_name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(photo)}
                    className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDelete(photo)}
                    className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* 添加/编辑对话框 */}
      <AnimatePresence>
        {showDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowDialog(false);
              setEditingPhoto(null);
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
                    {editingPhoto ? '编辑图片' : '添加图片'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowDialog(false);
                      setEditingPhoto(null);
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      图片名称 *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入图片名称"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      标签
                    </label>
                    <input
                      type="text"
                      value={formData.tag}
                      onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="如：风景、人物等"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      描述
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入图片描述"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      日期
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      图片 *
                    </label>
                    {formData.img && (
                      <div className="mb-4">
                        <img
                          src={formData.img.startsWith('http') ? formData.img : `http://localhost:5000${formData.img}`}
                          alt="预览"
                          className="w-full h-64 object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <ImageUploader
                      onUploadSuccess={(url) => setFormData({ ...formData, img: url })}
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                    >
                      {editingPhoto ? '保存更改' : '添加图片'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDialog(false);
                        setEditingPhoto(null);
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

export default AdminAlbumPhotos;
