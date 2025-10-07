import React, { useState } from 'react';
import { Trash2, Reply, ChevronDown } from 'lucide-react';

// 相对时间格式化函数
function formatRelativeTime(date) {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);

  if (diffInSeconds < 60) {
    return '刚刚';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}分钟前`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}小时前`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}天前`;
  } else {
    return past.toLocaleDateString('zh-CN');
  }
}

// 获取被回复的用户名
function getReplyToUsername(comment, allComments) {
  if (!comment.parent_id) return null;
  const parentComment = findCommentById(allComments, comment.parent_id);
  return parentComment?.username;
}

// 递归查找评论
function findCommentById(comments, id) {
  for (const comment of comments) {
    if (comment.id === id) return comment;
    if (comment.replies && comment.replies.length > 0) {
      const found = findCommentById(comment.replies, id);
      if (found) return found;
    }
  }
  return null;
}

// 将树形结构扁平化为列表（深度优先遍历）
// 这样可以确保每个评论的回复都紧跟在该评论的后面
function flattenReplies(comment) {
  const result = [];
  
  function traverse(comm) {
    if (comm.replies && comm.replies.length > 0) {
      // 按照创建时间排序，确保最早的回复在前
      const sortedReplies = [...comm.replies].sort((a, b) => 
        new Date(a.created_at) - new Date(b.created_at)
      );
      
      // 深度优先遍历：先添加回复，再递归处理该回复的子回复
      sortedReplies.forEach(reply => {
        result.push(reply);
        traverse(reply); // 立即处理这个回复的子回复
      });
    }
  }
  
  traverse(comment);
  return result;
}

function CommentItem({ comment, currentUser, onDelete, onReply, depth = 0, allComments = [] }) {
  const canDelete = currentUser && (currentUser.id === comment.user_id || currentUser.role === 'admin');
  const isMainComment = depth === 0;
  const [showAllReplies, setShowAllReplies] = useState(false);
  
  const replyToUsername = getReplyToUsername(comment, allComments);
  
  // 扁平化所有回复
  const allReplies = isMainComment ? flattenReplies(comment) : [];
  const hasMoreReplies = allReplies.length > 5;
  const displayedReplies = showAllReplies ? allReplies : allReplies.slice(0, 5);
  const hiddenCount = allReplies.length - 5;

  // 如果是子评论（非主评论），只渲染单个评论，不渲染回复列表
  if (!isMainComment) {
    return (
      <div 
        id={`comment-${comment.id}`}
        className="ml-8 sm:ml-12 mt-3 transition-all duration-300"
      >
        <div className="flex items-start gap-3">
          {/* 头像 - 统一大小 */}
          <div className="flex-shrink-0">
            {comment.avatar ? (
              <img
                src={comment.avatar}
                alt={comment.username}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
                {comment.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* 评论内容 - 统一样式 */}
          <div className="flex-1">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {comment.username}
                  </span>
                  {comment.role === 'admin' && (
                    <span className="px-2 py-0.5 text-xs bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded font-medium">
                      管理员
                    </span>
                  )}
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatRelativeTime(comment.created_at)}
                  </span>
                </div>

                {/* 操作按钮 - 统一大小 */}
                <div className="flex items-center gap-2">
                  {currentUser && (
                    <button
                      onClick={() => onReply(comment)}
                      className="text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                      title="回复"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                  )}

                  {canDelete && (
                    <button
                      onClick={() => onDelete(comment.id)}
                      className="text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {replyToUsername && (
                  <span className="text-blue-600 dark:text-blue-400 font-medium mr-1">
                    @{replyToUsername}
                  </span>
                )}
                {comment.content}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 主评论渲染：显示评论 + 扁平化的回复列表
  return (
    <div 
      id={`comment-${comment.id}`}
      className="mb-6 transition-all duration-300"
    >
      <div className="flex items-start gap-3">
        {/* 头像 - 统一大小 */}
        <div className="flex-shrink-0">
          {comment.avatar ? (
            <img
              src={comment.avatar}
              alt={comment.username}
              className="w-9 h-9 rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
              {comment.username?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* 评论内容 - 统一样式 */}
        <div className="flex-1">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {comment.username}
                </span>
                {comment.role === 'admin' && (
                  <span className="px-2 py-0.5 text-xs bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded font-medium">
                    管理员
                  </span>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>

              {/* 操作按钮 - 统一大小 */}
              <div className="flex items-center gap-2">
                {currentUser && (
                  <button
                    onClick={() => onReply(comment)}
                    className="text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                    title="回复"
                  >
                    <Reply className="w-4 h-4" />
                  </button>
                )}

                {canDelete && (
                  <button
                    onClick={() => onDelete(comment.id)}
                    className="text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {comment.content}
            </p>
          </div>

          {/* 扁平化的回复列表 */}
          {allReplies.length > 0 && (
            <div className="mt-2">
              {displayedReplies.map(reply => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  currentUser={currentUser}
                  onDelete={onDelete}
                  onReply={onReply}
                  depth={1}
                  allComments={allComments}
                />
              ))}
              
              {/* 展开更多回复按钮 */}
              {hasMoreReplies && !showAllReplies && (
                <button
                  onClick={() => setShowAllReplies(true)}
                  className="ml-8 sm:ml-12 mt-2 flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                  <ChevronDown className="w-4 h-4" />
                  <span>展开其他 {hiddenCount} 条回复</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommentItem;

