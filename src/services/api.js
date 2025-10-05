import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// 请求拦截器：自动添加 token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理错误
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // 服务器返回了错误状态码
      const { status } = error.response;
      
      if (status === 401) {
        // 未授权，清除 token 并跳转到登录页
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // 保留完整的错误对象，让调用方可以访问 error.response.data.message
      return Promise.reject(error);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      // 创建一个类似的错误对象结构
      return Promise.reject({
        message: '网络错误，请检查您的网络连接',
        isNetworkError: true
      });
    } else {
      // 其他错误
      return Promise.reject({
        message: error.message || '请求失败',
        isGenericError: true
      });
    }
  }
);

// 认证相关 API
export const authAPI = {
  // 用户注册
  register: (data) => api.post('/auth/register', data),
  
  // 用户登录
  login: (data) => api.post('/auth/login', data),
  
  // 获取当前用户信息
  getMe: () => api.get('/auth/me'),
  
  // 更新个人信息
  updateProfile: (data) => api.put('/auth/profile', data),
  
  // 修改密码
  changePassword: (data) => api.put('/auth/password', data),
  
  // 上传头像
  uploadAvatar: (avatar) => api.post('/auth/upload-avatar', { avatar }),
  
  // 退出登录
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  // 检查是否已登录
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
  
  // 获取当前用户
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined' || userStr === 'null') {
      return null;
    }
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('解析用户信息失败:', error);
      return null;
    }
  },
};

// 博客相关 API
export const blogAPI = {
  // 获取所有文章（支持分页和分类筛选）
  getAll: (params = {}) => api.get('/blog', { params }),
  
  // 获取单篇文章
  getById: (id) => api.get(`/blog/${id}`),
  
  // 创建文章
  create: (data) => api.post('/blog', data),
  
  // 更新文章
  update: (id, data) => api.put(`/blog/${id}`, data),
  
  // 删除文章
  delete: (id) => api.delete(`/blog/${id}`),
  
  // 获取分类列表
  getCategories: () => api.get('/blog/categories/list'),
};

// 收藏相关 API
export const favoritesAPI = {
  // 获取我的收藏列表
  getMyFavorites: (params = {}) => api.get('/favorites', { params }),
  getUserFavorites: (params = {}) => api.get('/favorites', { params }),
  
  // 收藏文章
  add: (postId) => api.post(`/favorites/${postId}`),
  
  // 取消收藏
  remove: (postId) => api.delete(`/favorites/${postId}`),
  
  // 检查是否已收藏
  check: (postId) => api.get(`/favorites/check/${postId}`),
};

// 评论相关 API
export const commentsAPI = {
  // 获取文章的评论列表
  getByPostId: (postId, params = {}) => api.get(`/comments/${postId}`, { params }),
  
  // 发表评论或回复
  create: (postId, content, parentId = null) => api.post(`/comments/${postId}`, { content, parentId }),
  
  // 删除评论
  delete: (commentId) => api.delete(`/comments/${commentId}`),
};

// 语录相关 API
export const quotesAPI = {
  // 获取随机语录（公开接口）
  getRandom: () => api.get('/quotes/random'),
  
  // 获取所有语录（需要登录）
  getAll: (params = {}) => api.get('/quotes', { params }),
  
  // 创建语录（需要登录）
  create: (data) => api.post('/quotes', data),
  
  // 更新语录（需要登录）
  update: (id, data) => api.put(`/quotes/${id}`, data),
  
  // 删除语录（需要登录）
  delete: (id) => api.delete(`/quotes/${id}`),
};

export default api;

