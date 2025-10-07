import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Eye, EyeOff, Image as ImageIcon, Upload } from 'lucide-react';
import { blogAPI, authAPI, uploadAPI } from '@/services/api';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import '@/styles/markdown.css';

function AdminEditor() {
  const navigate = useNavigate();
  const { id } = useParams(); // 如果有 id 表示编辑，否则是新建
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const contentTextareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: '',
    image: ''
  });

  useEffect(() => {
    checkAuth();
    if (id) {
      loadPost();
    }
  }, [id]);

  const checkAuth = () => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser) {
      alert('请先登录');
      navigate('/login');
      return;
    }
    if (currentUser.role !== 'admin') {
      alert('权限不足，需要管理员权限');
      navigate('/blog');
      return;
    }
  };

  const loadPost = async () => {
    try {
      setLoading(true);
      const response = await blogAPI.getById(id);
      const post = response.data.data;
      setFormData({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt || '',
        category: post.category,
        image: post.image || ''
      });
    } catch (error) {
      console.error('加载文章失败:', error);
      alert('加载文章失败');
      navigate('/blog/admin/posts');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('请输入文章标题');
      return;
    }

    if (!formData.content.trim()) {
      alert('请输入文章内容');
      return;
    }

    setLoading(true);

    try {
      if (id) {
        // 编辑文章
        await blogAPI.update(id, formData);
        alert('文章更新成功！');
      } else {
        // 新建文章
        await blogAPI.create(formData);
        alert('文章发布成功！');
      }
      navigate('/blog/admin/posts');
    } catch (error) {
      console.error('保存失败:', error);
      alert(error || '保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理图片上传
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    // 验证文件大小（10MB）
    if (file.size > 10 * 1024 * 1024) {
      alert('图片大小不能超过 10MB');
      return;
    }

    setUploading(true);

    try {
      const response = await uploadAPI.single(file);
      const imageUrl = `http://localhost:5000${response.data.data.url}`;
      
      // 插入 Markdown 格式的图片到内容中
      const textarea = contentTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = formData.content;
        const before = text.substring(0, start);
        const after = text.substring(end);
        const imageMarkdown = `\n![图片描述](${imageUrl})\n`;
        
        const newContent = before + imageMarkdown + after;
        setFormData(prev => ({ ...prev, content: newContent }));
        
        // 设置光标位置到插入的图片之后
        setTimeout(() => {
          textarea.focus();
          const newPosition = start + imageMarkdown.length;
          textarea.setSelectionRange(newPosition, newPosition);
        }, 0);
      }
      
      alert('图片上传成功！已插入到内容中');
    } catch (error) {
      console.error('图片上传失败:', error);
      alert('图片上传失败，请重试');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (loading && id) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-600 dark:text-gray-400">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* 头部 */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/blog/admin/posts')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {id ? '编辑文章' : '新建文章'}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {showPreview ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>编辑</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>预览</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? '保存中...' : id ? '更新' : '发布'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 编辑器 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showPreview ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 标题 */}
            <div>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="请输入文章标题..."
                className="w-full px-4 py-3 text-2xl font-bold border-0 border-b-2 border-gray-200 dark:border-gray-700 bg-transparent focus:outline-none focus:border-orange-500 dark:focus:border-orange-400 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                required
              />
            </div>

            {/* 元数据 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  分类
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="请输入分类，例如：技术、设计、生活"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  封面图片 URL
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            </div>

            {/* 摘要 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                文章摘要（可选）
              </label>
              <textarea
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows={3}
                placeholder="输入文章摘要，将显示在文章列表中..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>

            {/* 内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                文章内容（支持 Markdown）
              </label>
              <textarea
                ref={contentTextareaRef}
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows={20}
                placeholder="在这里输入文章内容，支持 Markdown 语法..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 font-mono text-sm"
                required
              />
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? (
                      <>
                        <Upload className="w-4 h-4 animate-spin" />
                        <span>上传中...</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4" />
                        <span>插入图片</span>
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    点击上传图片并自动插入到内容中
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                提示：支持 Markdown 语法，如 **粗体**、*斜体*、`代码`、[链接](url)、## 标题 等。图片将以 ![描述](url) 格式插入。
              </p>
            </div>
          </form>
        ) : (
          /* 预览 */
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {formData.title || '无标题'}
            </h1>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                {formData.category}
              </span>
              <span>{formData.read_time}</span>
            </div>
            {formData.image && (
              <img
                src={formData.image}
                alt={formData.title}
                className="w-full h-96 object-cover rounded-xl mb-8"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            {formData.excerpt && (
              <div className="text-lg text-gray-600 dark:text-gray-300 mb-8 italic border-l-4 border-orange-500 pl-4">
                {formData.excerpt}
              </div>
            )}
            <div className="prose dark:prose-invert max-w-none">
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
                  }
                }}
              >
                {formData.content || '*暂无内容*'}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminEditor;

