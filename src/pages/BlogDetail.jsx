import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Calendar, Send, X, HomeIcon, Search, Link, Music, Images, User, Sun, Moon, Settings } from 'lucide-react';
import { blogAPI, commentsAPI, favoritesAPI, authAPI, friendLinksAPI } from '@/services/api';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { toast, ToastContainer } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';
import CommentItem from '@/components/CommentItem';
import { motion } from 'framer-motion';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/ui/dock';
import { useTheme } from '@/hooks/useTheme';
import SyncedAudioPlayer from '@/components/SyncedAudioPlayer.tsx';
import ContactDialog from '@/components/ContactDialog';
import '@/styles/markdown.css';

function BlogDetail() {
  const { title } = useParams(); // 从URL获取标题
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState(null); // { id, username } or null
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [currentUser, setCurrentUser] = useState(authAPI.getCurrentUser());
  const { confirm, ConfirmDialog } = useConfirm();
  const commentInputRef = React.useRef(null);
  const [showMusicPlayer, setShowMusicPlayer] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const { darkMode, toggleTheme } = useTheme();
  const themeButtonRef = useRef(null);

  // 递归计算评论总数（包含所有回复）
  const getTotalCommentCount = (comments) => {
    let count = 0;
    comments.forEach(comment => {
      count += 1; // 当前评论
      if (comment.replies && comment.replies.length > 0) {
        count += getTotalCommentCount(comment.replies); // 递归计算回复
      }
    });
    return count;
  };

  // 处理回复
  const handleReply = (comment) => {
    // 确保 id 是整数
    setReplyTo({ id: parseInt(comment.id, 10), username: comment.username });
    // 滚动到评论输入框并聚焦
    setTimeout(() => {
      commentInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      commentInputRef.current?.focus();
    }, 100);
  };

  // 监听用户登录状态变化
  useEffect(() => {
    const handleStorageChange = () => {
      const user = authAPI.getCurrentUser();
      setCurrentUser(user);
    };

    // 监听 storage 事件（跨标签页）
    window.addEventListener('storage', handleStorageChange);
    
    // 自定义事件监听（同一标签页内的登录/退出）
    window.addEventListener('userChange', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userChange', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    if (title) {
      loadPostDetail();
    }
  }, [title]);

  // 滚动到指定评论
  useEffect(() => {
    const hash = window.location.hash;
    console.log('🔍 检测到 hash:', hash);
    console.log('📝 评论数量:', comments.length);
    
    if (hash && hash.startsWith('#comment-') && comments.length > 0) {
      // 使用重试机制，确保评论已经渲染
      let attempts = 0;
      const maxAttempts = 15;
      
      const tryScroll = () => {
        attempts++;
        let element = document.querySelector(hash);
        
        console.log(`🔄 第${attempts}次尝试查找评论元素:`, hash, element ? '✅ 找到' : '❌ 未找到');
        
        if (!element && attempts === 2) {
          // 第2次尝试时，点击所有"展开更多回复"按钮
          console.log('🔓 尝试展开所有折叠的回复...');
          const expandButtons = document.querySelectorAll('button');
          expandButtons.forEach(btn => {
            if (btn.textContent.includes('展开其他') || btn.textContent.includes('条回复')) {
              console.log('👆 点击展开按钮:', btn.textContent);
              btn.click();
            }
          });
          // 展开后再次查找
          setTimeout(() => {
            element = document.querySelector(hash);
            if (element) {
              console.log('✅ 展开后找到评论元素');
              performScroll(element);
            } else {
              // 继续重试
              setTimeout(tryScroll, 100);
            }
          }, 150);
          return;
        }
        
        if (element) {
          // 找到元素，执行滚动
          performScroll(element);
        } else if (attempts < maxAttempts) {
          // 还没找到，继续重试
          setTimeout(tryScroll, 100);
        } else {
          console.warn('❌ 无法找到评论元素:', hash);
          console.log('📋 当前页面所有带ID的元素:', 
            Array.from(document.querySelectorAll('[id^="comment-"]')).map(el => el.id)
          );
        }
      };
      
      const performScroll = (element) => {
        console.log('✅ 找到评论元素，开始滚动');
        // 瞬间跳转，无滚动动画
        element.scrollIntoView({ behavior: 'auto', block: 'center' });
        // 添加高亮效果
        element.classList.add('highlight-comment');
        setTimeout(() => {
          element.classList.remove('highlight-comment');
        }, 3000);
      };
      
      // 初次尝试延迟300ms，更快响应
      setTimeout(tryScroll, 300);
    }
  }, [comments]); // 当评论加载完成后执行

  useEffect(() => {
    if (post && post.id) {
      loadComments();
      
      // 根据用户登录状态检查收藏
      if (currentUser) {
        checkFavoriteStatus();
      } else {
        // 用户未登录，重置收藏状态
        setIsFavorited(false);
      }
    }
  }, [post, currentUser]);

  const loadPostDetail = async () => {
    try {
      setLoading(true);
      // 使用标题查询文章
      const response = await blogAPI.getById(title);
      const postData = response.data.data;
      setPost(postData);
      // 从数据库读取收藏计数
      setFavoriteCount(postData.favorite_count || 0);
      console.log('文章收藏数:', postData.favorite_count);
    } catch (error) {
      console.error('加载文章失败:', error);
      const errorMessage = error?.response?.data?.message || '文章不存在或已被删除';
      toast.error(errorMessage);
      navigate('/blog');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    if (!post || !post.id) return;
    
    try {
      const response = await commentsAPI.getByPostId(post.id);
      console.log('评论数据:', response.data);
      // 修正：后端返回的是 { comments, pagination } 结构
      const commentsData = response.data.data?.comments || response.data.data || [];
      setComments(commentsData);
    } catch (error) {
      console.error('加载评论失败:', error);
      console.error('错误详情:', error);
    }
  };

  const checkFavoriteStatus = async () => {
    if (!post || !post.id) return;
    
    try {
      const response = await favoritesAPI.getUserFavorites();
      console.log('收藏列表数据:', response.data);
      // 修正：后端返回的是 { favorites, pagination } 结构
      const favoritesData = response.data.data?.favorites || response.data.data || [];
      console.log('解析后的收藏列表:', favoritesData);
      // 注意：收藏列表中文章ID字段是 id（来自blog_posts表），不是 post_id
      const isFav = favoritesData.some(fav => fav.id === post.id);
      console.log('是否已收藏:', isFav);
      setIsFavorited(isFav);
    } catch (error) {
      console.error('检查收藏状态失败:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      toast.warning('请先登录');
      setTimeout(() => navigate('/login'), 1000);
      return;
    }

    if (!post || !post.id) return;

    // 保存当前状态，用于错误回滚
    const previousState = isFavorited;
    const previousCount = favoriteCount;

    try {
      // 乐观更新UI（先更新界面，提升用户体验）
      setIsFavorited(!isFavorited);
      setFavoriteCount(isFavorited ? favoriteCount - 1 : favoriteCount + 1);

      // 执行后端操作（使用文章ID）
      if (previousState) {
        await favoritesAPI.remove(post.id);
        toast.success('已取消收藏');
      } else {
        await favoritesAPI.add(post.id);
        toast.success('收藏成功');
      }
      
      // 重新加载文章数据以获取最新的收藏计数（确保数据一致性）
      const response = await blogAPI.getById(title);
      setFavoriteCount(response.data.data.favorite_count || 0);
      
      console.log('收藏操作成功，当前状态:', !previousState);
    } catch (error) {
      console.error('收藏操作失败:', error);
      
      // 操作失败，回滚状态
      setIsFavorited(previousState);
      setFavoriteCount(previousCount);
      
      const errorMessage = error?.response?.data?.message || '操作失败，请重试';
      toast.error(errorMessage);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.warning('请先登录');
      setTimeout(() => navigate('/login'), 1000);
      return;
    }

    if (!post || !post.id) return;

    if (!newComment.trim()) {
      toast.warning('请输入评论内容');
      return;
    }

    try {
      setSubmittingComment(true);
      // 确保 parentId 是整数或 null
      const parentId = replyTo?.id ? parseInt(replyTo.id, 10) : null;
      await commentsAPI.create(post.id, newComment, parentId);
      
      // 重新加载评论以保持树形结构正确
      await loadComments();
      
      setNewComment('');
      setReplyTo(null); // 清除回复状态
      toast.success(parentId ? '回复发表成功' : '评论发表成功');
    } catch (error) {
      console.error('发表评论失败:', error);
      const errorMessage = error?.response?.data?.message || '发表评论失败，请重试';
      toast.error(errorMessage);
    } finally {
      setSubmittingComment(false);
    }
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

  const handleDeleteComment = async (commentId) => {
    const confirmed = await confirm({
      title: '删除评论',
      message: '确定要删除这条评论吗？此操作无法撤销。删除评论将同时删除其所有回复。',
      confirmText: '删除',
      cancelText: '取消',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await commentsAPI.delete(commentId);
      // 重新加载评论以保持树形结构正确
      await loadComments();
      toast.success('评论已删除');
    } catch (error) {
      console.error('删除评论失败:', error);
      const errorMessage = error?.response?.data?.message || '删除评论失败，请重试';
      toast.error(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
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
      onClick: () => {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
        } else {
          navigate('/blog/user');
        }
      },
    },
    ...(currentUser?.role === 'admin' ? [{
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 音乐播放器 */}
      {showMusicPlayer && (
        <SyncedAudioPlayer onClose={() => setShowMusicPlayer(false)} position="bottom-right" />
      )}

      {/* 联系作者弹框 */}
      <ContactDialog 
        isOpen={showContactDialog} 
        onClose={() => setShowContactDialog(false)} 
      />

      {/* 顶部导航 */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            {/* 左侧：返回按钮 */}
            <button
              onClick={() => navigate('/blog')}
              className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回</span>
            </button>

            {/* 中间：Dock 导航栏 */}
            <div className="flex-shrink-0">
              <Dock className='items-center bg-transparent' magnification={50} distance={100} panelHeight={56}>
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

            {/* 右侧：收藏按钮 */}
            <button
              onClick={handleToggleFavorite}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                isFavorited
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                  : 'bg-gray-100/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isFavorited ? '已收藏' : '收藏'}</span>
              <span className="text-sm">({favoriteCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 文章内容 */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 文章头部 */}
        <motion.header 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <motion.div 
            className="flex items-center gap-3 mb-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <span className="px-3 py-1 text-sm font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full">
              {post.category}
            </span>
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Calendar className="w-4 h-4" />
              <span>{new Date(post.created_at).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </motion.div>
          
          <motion.h1 
            className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {post.title}
          </motion.h1>
          
          {post.excerpt && (
            <motion.p 
              className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {post.excerpt}
            </motion.p>
          )}
        </motion.header>

        {/* 封面图片 */}
        {post.image && (
          <motion.div 
            className="mb-8 rounded-xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-auto"
            />
          </motion.div>
        )}

        {/* Markdown 内容 */}
        <motion.div 
          className="prose prose-lg dark:prose-invert max-w-none mb-12 bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <ReactMarkdown
            components={{
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={atomDark}
                    language={match[1]}
                    PreTag="div"
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                ) : (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </motion.div>

        {/* 评论区域 */}
        <motion.div 
          className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <motion.div 
            className="flex items-center gap-2 mb-6"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <MessageCircle className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              评论 ({getTotalCommentCount(comments)})
            </h2>
          </motion.div>

          {/* 发表评论 */}
          {currentUser ? (
            <form onSubmit={handleSubmitComment} className="mb-8">
              {/* 回复提示 - 简洁版 */}
              {replyTo && (
                <div className="mb-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <span>回复 <span className="font-semibold text-blue-600 dark:text-blue-400">@{replyTo.username}</span></span>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                    title="取消回复"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              
              <textarea
                ref={commentInputRef}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={replyTo ? `回复 @${replyTo.username}...` : "写下你的评论..."}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none"
                rows="4"
              />
              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  disabled={submittingComment || !newComment.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                  <span>{submittingComment ? '发送中...' : (replyTo ? '发表回复' : '发表评论')}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-3">
                登录后才能发表评论
              </p>
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all"
              >
                立即登录
              </button>
            </div>
          )}

          {/* 评论列表 */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {comments.length === 0 ? (
              <motion.div 
                className="text-center py-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <MessageCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">暂无评论，快来发表第一条评论吧！</p>
              </motion.div>
            ) : (
              comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <CommentItem
                    comment={comment}
                    currentUser={currentUser}
                    onDelete={handleDeleteComment}
                    onReply={handleReply}
                    allComments={comments}
                  />
                </motion.div>
              ))
            )}
          </motion.div>
        </motion.div>
      </article>
      
      {/* Toast通知 */}
      <ToastContainer />
      
      {/* 确认对话框 */}
      <ConfirmDialog />
    </div>
  );
}

export default BlogDetail;

