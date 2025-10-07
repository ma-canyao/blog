import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthUI } from '@/components/ui/auth-fuse';
import { authAPI } from '@/services/api';
import { ArrowLeft, AlertCircle, CheckCircle, X } from 'lucide-react';
import ForgotPasswordDialog from '@/components/ForgotPasswordDialog';

function Login() {
  const navigate = useNavigate();
  const [signInError, setSignInError] = useState<string>('');
  const [signUpError, setSignUpError] = useState<string>('');
  const [signUpSuccess, setSignUpSuccess] = useState<string>('');
  const [showForgotPassword, setShowForgotPassword] = useState<boolean>(false);

  // 自动清除错误消息
  useEffect(() => {
    if (signInError) {
      const timer = setTimeout(() => setSignInError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [signInError]);

  useEffect(() => {
    if (signUpError) {
      const timer = setTimeout(() => setSignUpError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [signUpError]);

  const handleSignIn = async (email: string, password: string) => {
    setSignInError('');
    try {
      const response = await authAPI.login({ email, password });
      const { token, user } = response.data.data;
      
      console.log('登录成功，用户信息:', user);
      
      // 验证数据有效性
      if (!token || !user || !user.id) {
        throw new Error('登录响应数据无效');
      }
      
      // 保存登录信息
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // 触发自定义事件通知其他组件用户状态已改变
      window.dispatchEvent(new Event('userChange'));
      
      // 跳转到博客页面
      navigate('/blog');
    } catch (error: any) {
      console.error('登录失败:', error);
      console.log('错误详情:', {
        error,
        response: error?.response,
        data: error?.response?.data,
        message: error?.response?.data?.message
      });
      
      // 提取错误消息
      let errorMessage = '登录失败，请稍后重试';
      
      // 优先使用后端返回的具体错误消息
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } 
      // 处理网络错误
      else if (error?.isNetworkError && error?.message) {
        errorMessage = error.message;
      }
      // 处理通用错误
      else if (error?.isGenericError && error?.message) {
        errorMessage = error.message;
      }
      // 其他错误
      else if (error?.message) {
        errorMessage = error.message;
      }
      
      setSignInError(errorMessage);
    }
  };

  const handleSignUp = async (name: string, email: string, password: string) => {
    setSignUpError('');
    setSignUpSuccess('');
    try {
      await authAPI.register({
        username: name,
        email,
        password
      });
      
      // 注册成功，提示用户切换到登录
      setSignUpSuccess('注册成功！请使用您的账号登录。');
      
      // 3秒后刷新页面
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    } catch (error: any) {
      console.error('注册失败:', error);
      console.log('错误详情:', {
        error,
        response: error?.response,
        data: error?.response?.data,
        message: error?.response?.data?.message
      });
      
      // 提取错误消息
      let errorMessage = '注册失败，请稍后重试';
      
      // 优先使用后端返回的具体错误消息
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } 
      // 处理网络错误
      else if (error?.isNetworkError && error?.message) {
        errorMessage = error.message;
      }
      // 处理通用错误
      else if (error?.isGenericError && error?.message) {
        errorMessage = error.message;
      }
      // 其他错误
      else if (error?.message) {
        errorMessage = error.message;
      }
      
      setSignUpError(errorMessage);
    }
  };

  return (
    <div className="relative">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate(-1)}
        className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-all shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        返回
      </button>

      {/* 错误和成功消息 - 登录 */}
      {signInError && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4">
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-lg animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-800 dark:text-red-200 flex-1">{signInError}</p>
              </div>
              <button
                onClick={() => setSignInError('')}
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 错误消息 - 注册 */}
      {signUpError && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4">
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-lg animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-800 dark:text-red-200 flex-1">{signUpError}</p>
              </div>
              <button
                onClick={() => setSignUpError('')}
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 成功消息 - 注册 */}
      {signUpSuccess && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 shadow-lg animate-fade-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <p className="text-sm text-green-800 dark:text-green-200 flex-1">{signUpSuccess}</p>
              </div>
              <button
                onClick={() => setSignUpSuccess('')}
                className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthUI 
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        onForgotPassword={() => setShowForgotPassword(true)}
        signInContent={{
          image: {
            src: "https://i.ibb.co/XrkdGrrv/original-ccdd6d6195fff2386a31b684b7abdd2e-removebg-preview.png",
            alt: "A beautiful interior design for sign-in"
          },
          quote: {
            text: "Welcome Back! The journey continues.",
            author: "Blog UI"
          }
        }}
        signUpContent={{
          image: {
            src: "https://i.ibb.co/HTZ6DPsS/original-33b8479c324a5448d6145b3cad7c51e7-removebg-preview.png",
            alt: "A vibrant, modern space for new beginnings"
          },
          quote: {
            text: "Create an account. A new chapter awaits.",
            author: "Blog UI"
          }
        }}
      />

      {/* 忘记密码对话框 */}
      <ForgotPasswordDialog 
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </div>
  );
}

export default Login;

