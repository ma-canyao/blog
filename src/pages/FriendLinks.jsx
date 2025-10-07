import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Link as LinkIcon } from 'lucide-react';
import { friendLinksAPI } from '@/services/api';
import { motion } from 'framer-motion';
import BlogNavigation from '@/components/BlogNavigation';
import SyncedAudioPlayer from '@/components/SyncedAudioPlayer';
import ContactDialog from '@/components/ContactDialog';

function FriendLinks() {
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await friendLinksAPI.getAll();
      setLinks(response.data.data);
    } catch (error) {
      console.error('获取友情链接失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* 悬浮导航栏 */}
      <BlogNavigation
        title="友情链接"
        showTitle={false}
        onMusicToggle={() => setShowMusicPlayer(!showMusicPlayer)}
      />

      {/* 音乐播放器 */}
      {showMusicPlayer && (
        <SyncedAudioPlayer
          onClose={() => setShowMusicPlayer(false)}
          position="bottom-right"
        />
      )}

      {/* 联系对话框 */}
      <ContactDialog
        isOpen={showContactDialog}
        onClose={() => setShowContactDialog(false)}
      />

      {/* 主内容 */}
      <div className="max-w-7xl mx-auto px-6 pt-[98px] pb-12">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">加载中...</p>
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
            <LinkIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">暂无友情链接</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {links.map((link, index) => (
                    <motion.a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden transform hover:-translate-y-1"
                    >
                      <div className="p-6">
                        {/* Logo 和名称 */}
                        <div className="flex items-center gap-4 mb-4">
                          {link.logo ? (
                            <img
                              src={link.logo.startsWith('http') ? link.logo : `http://localhost:5000${link.logo}`}
                              alt={link.name}
                              className="w-16 h-16 rounded-lg object-cover border-2 border-purple-200 dark:border-purple-800 group-hover:border-purple-400 transition-colors"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center text-white font-bold text-xl group-hover:from-purple-500 group-hover:to-blue-500 transition-all">
                              {link.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                {link.name}
                              </h3>
                              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors" />
                            </div>
                          </div>
                        </div>

                        {/* 描述 */}
                        {link.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                            {link.description}
                          </p>
                        )}

                        {/* URL */}
                        <p className="mt-3 text-xs text-gray-400 dark:text-gray-500 truncate">
                          {link.url}
                        </p>
                      </div>
                    </motion.a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FriendLinks;

