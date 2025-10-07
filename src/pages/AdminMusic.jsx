import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Music, Trash2, GripVertical, Play, Pause, Edit2, Save, X, Link, Upload } from 'lucide-react';
import { musicAPI, uploadAPI, authAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import ImageUploader from '@/components/ImageUploader';
import AudioUploader from '@/components/AudioUploader';
import { motion, AnimatePresence } from 'framer-motion';

function AdminMusic() {
  const navigate = useNavigate();
  const { confirm, ConfirmDialog } = useConfirm();

  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingTrack, setEditingTrack] = useState(null);
  const [audioInputMode, setAudioInputMode] = useState('url'); // 'url' 或 'upload'
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    cover: '',
    audio_url: '',
  });

  // 确保只有管理员可以访问
  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/blog');
    } else {
      fetchTracks();
    }
  }, [navigate]);

  const fetchTracks = async () => {
    try {
      setLoading(true);
      const response = await musicAPI.getAllAdmin();
      setTracks(response.data.data);
    } catch (error) {
      console.error('获取音乐列表失败:', error);
      toast.error('获取音乐列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.audio_url) {
      toast.error('标题和音频文件不能为空');
      return;
    }

    try {
      if (editingTrack) {
        await musicAPI.update(editingTrack.id, formData);
        toast.success('音乐更新成功');
      } else {
        await musicAPI.create(formData);
        toast.success('音乐添加成功');
      }

      setShowAddDialog(false);
      setEditingTrack(null);
      setFormData({ title: '', artist: '', cover: '', audio_url: '' });
      setAudioInputMode('url');
      fetchTracks();
    } catch (error) {
      console.error('操作失败:', error);
      toast.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (track) => {
    const confirmed = await confirm({
      title: '确认删除',
      message: `确定要删除音乐"${track.title}"吗？`,
      confirmText: '删除',
      cancelText: '取消',
    });

    if (confirmed) {
      try {
        await musicAPI.delete(track.id);
        toast.success('音乐删除成功');
        fetchTracks();
      } catch (error) {
        console.error('删除失败:', error);
        toast.error('删除失败');
      }
    }
  };

  const handleEdit = (track) => {
    setEditingTrack(track);
    setFormData({
      title: track.title,
      artist: track.artist || '',
      cover: track.cover || '',
      audio_url: track.audio_url,
    });
    // 自动检测音频来源类型
    if (track.audio_url.startsWith('/uploads/') || track.audio_url.startsWith('http://localhost:5000/uploads/')) {
      setAudioInputMode('upload');
    } else {
      setAudioInputMode('url');
    }
    setShowAddDialog(true);
  };

  const handleToggleActive = async (track) => {
    try {
      await musicAPI.update(track.id, { is_active: !track.is_active });
      toast.success(track.is_active ? '已禁用' : '已启用');
      fetchTracks();
    } catch (error) {
      console.error('操作失败:', error);
      toast.error('操作失败');
    }
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const newTracks = [...tracks];
    [newTracks[index], newTracks[index - 1]] = [newTracks[index - 1], newTracks[index]];
    await updateOrder(newTracks);
  };

  const handleMoveDown = async (index) => {
    if (index === tracks.length - 1) return;
    const newTracks = [...tracks];
    [newTracks[index], newTracks[index + 1]] = [newTracks[index + 1], newTracks[index]];
    await updateOrder(newTracks);
  };

  const updateOrder = async (newTracks) => {
    try {
      const reorderedTracks = newTracks.map((track, index) => ({
        id: track.id,
        order_index: index,
      }));
      await musicAPI.reorder(reorderedTracks);
      setTracks(newTracks);
      toast.success('顺序更新成功');
    } catch (error) {
      console.error('更新顺序失败:', error);
      toast.error('更新顺序失败');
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
                  音乐管理
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  共 {tracks.length} 首音乐
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditingTrack(null);
                setFormData({ title: '', artist: '', cover: '', audio_url: '' });
                setShowAddDialog(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加音乐
            </button>
          </div>
        </div>
      </div>

      {/* 音乐列表 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
          </div>
        ) : tracks.length === 0 ? (
          <div className="text-center py-12">
            <Music className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">暂无音乐</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tracks.map((track, index) => (
              <motion.div
                key={track.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow hover:shadow-lg transition-all"
              >
                <div className="flex items-center gap-4">
                  {/* 拖拽手柄 */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded disabled:opacity-30"
                    >
                      <GripVertical className="w-4 h-4 rotate-180" />
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === tracks.length - 1}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded disabled:opacity-30"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 封面 */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                    {track.cover ? (
                      <img
                        src={track.cover.startsWith('http') ? track.cover : `http://localhost:5000${track.cover}`}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Music className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* 信息 */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">
                      {track.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {track.artist || '未知艺术家'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      排序: {track.order_index} • {track.is_active ? '已启用' : '已禁用'}
                    </p>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleActive(track)}
                      className={`px-3 py-1 rounded text-sm ${
                        track.is_active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                      }`}
                    >
                      {track.is_active ? '已启用' : '已禁用'}
                    </button>
                    <button
                      onClick={() => handleEdit(track)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    >
                      <Edit2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(track)}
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
              setEditingTrack(null);
              setAudioInputMode('url');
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
                    {editingTrack ? '编辑音乐' : '添加音乐'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowAddDialog(false);
                      setEditingTrack(null);
                      setAudioInputMode('url');
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      音乐标题 *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入音乐标题"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      艺术家
                    </label>
                    <input
                      type="text"
                      value={formData.artist}
                      onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入艺术家名称"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      封面图片
                    </label>
                    {formData.cover && (
                      <div className="mb-4">
                        <img
                          src={formData.cover.startsWith('http') ? formData.cover : `http://localhost:5000${formData.cover}`}
                          alt="封面预览"
                          className="w-32 h-32 object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <input
                      type="text"
                      value={formData.cover}
                      onChange={(e) => setFormData({ ...formData, cover: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="输入图片 URL 或上传图片"
                    />
                    <div className="mt-2">
                      <ImageUploader
                        onUploadSuccess={(url) => setFormData({ ...formData, cover: url })}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        音频文件 *
                      </label>
                      
                      {/* 切换按钮 */}
                      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setAudioInputMode('url')}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                            audioInputMode === 'url'
                              ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          <Link className="w-3.5 h-3.5" />
                          URL 链接
                        </button>
                        <button
                          type="button"
                          onClick={() => setAudioInputMode('upload')}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                            audioInputMode === 'upload'
                              ? 'bg-white dark:bg-gray-600 text-purple-600 dark:text-purple-400 shadow-sm'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          上传文件
                        </button>
                      </div>
                    </div>

                    {audioInputMode === 'url' ? (
                      /* URL 输入模式 */
                      <div>
                        <input
                          type="text"
                          value={formData.audio_url}
                          onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="输入音频文件 URL"
                          required
                        />
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          支持 MP3、WAV、OGG 格式的在线链接
                        </p>
                      </div>
                    ) : (
                      /* 文件上传模式 */
                      <AudioUploader
                        currentAudio={formData.audio_url}
                        onUploadSuccess={(url) => setFormData({ ...formData, audio_url: url })}
                      />
                    )}
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                    >
                      {editingTrack ? '保存更改' : '添加音乐'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddDialog(false);
                        setEditingTrack(null);
                        setAudioInputMode('url');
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

export default AdminMusic;
