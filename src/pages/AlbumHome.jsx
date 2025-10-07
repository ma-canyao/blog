import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { FocusCards } from '@/components/ui/focus-cards';
import BlogNavigation from '@/components/BlogNavigation';
import SyncedAudioPlayer from '@/components/SyncedAudioPlayer.tsx';
import { albumsAPI } from '@/services/api';

function AlbumHome() {
  const navigate = useNavigate();
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  // 从数据库加载相册
  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const response = await albumsAPI.getAll();
        const dbAlbums = response.data.data;
        setAlbums(dbAlbums || []);
      } catch (error) {
        console.error('加载相册列表失败:', error);
        setAlbums([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  // 将相册数据转换为 FocusCards 需要的格式
  const cards = albums.map((album) => ({
    title: album.title,
    src: album.cover?.startsWith('http') ? album.cover : `http://localhost:5000${album.cover || ''}`,
    album: album, // 保留完整的相册数据
  }));

  // 点击相册卡片时跳转到相册详情
  const handleCardClick = (card) => {
    navigate(`/album/${card.album.slug}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* 导航栏 */}
      <BlogNavigation 
        title="" 
        showTitle={false}
        onMusicToggle={() => setShowMusicPlayer(!showMusicPlayer)}
      />

      {/* 返回按钮 - 左上角 */}
      <motion.button
        onClick={() => navigate('/blog')}
        className="fixed top-6 left-6 z-40 text-gray-700 dark:text-gray-300 hover:opacity-70 transition-opacity"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <ArrowLeft className="w-6 h-6" />
      </motion.button>

      {/* 音乐播放器 */}
      {showMusicPlayer && (
        <SyncedAudioPlayer onClose={() => setShowMusicPlayer(false)} position="bottom-right" />
      )}

      {/* 主内容区域 */}
      <div className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          ) : (
            /* 相册卡片网格 */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <FocusCards cards={cards} onCardClick={handleCardClick} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AlbumHome;

