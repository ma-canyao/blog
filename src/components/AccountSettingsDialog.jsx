import React, { useState } from 'react';
import { X, Lock, LogOut, UserMinus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '@/services/api';
import { toast } from '@/components/Toast';
import { useConfirm } from '@/components/ConfirmDialog';

function AccountSettingsDialog({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('password'); // 'password' | 'danger'
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const { confirm, ConfirmDialog } = useConfirm();

  if (!isOpen) return null;

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('两次输入的新密码不一致');
      return;
    }

    setLoading(true);

    try {
      await authAPI.changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });

      toast.success('密码修改成功！');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error || '修改密码失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: '退出登录',
      message: '确定要退出登录吗？退出后需要重新登录才能继续使用。',
      confirmText: '退出',
      cancelText: '取消',
      type: 'warning'
    });

    if (confirmed) {
      authAPI.logout();
      onClose();
      toast.success('已安全退出登录');
      navigate('/blog');
    }
  };

  const handleSwitchAccount = async () => {
    const confirmed = await confirm({
      title: '切换账号',
      message: '确定要切换账号吗？当前账号将退出登录。',
      confirmText: '切换',
      cancelText: '取消',
      type: 'info'
    });

    if (confirmed) {
      authAPI.logout();
      onClose();
      toast.info('已退出当前账号');
      navigate('/login');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            账户设置
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* 标签页 */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('password')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'password'
                ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-600 dark:border-orange-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            修改密码
          </button>
          <button
            onClick={() => setActiveTab('danger')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'danger'
                ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-600 dark:border-orange-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            账户操作
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6">
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  当前密码
                </label>
                <input
                  type="password"
                  name="oldPassword"
                  value={passwordForm.oldPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  新密码
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  minLength={6}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  密码长度至少为 6 个字符
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  确认新密码
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  minLength={6}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {loading ? '修改中...' : '修改密码'}
              </button>
            </form>
          )}

          {activeTab === 'danger' && (
            <div className="space-y-4">
              {/* 切换账号 */}
              <button
                onClick={handleSwitchAccount}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
              >
                <UserMinus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    切换账号
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    退出当前账号并登录其他账号
                  </div>
                </div>
              </button>

              {/* 退出登录 */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 border border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-left"
              >
                <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
                <div>
                  <div className="text-sm font-medium text-red-900 dark:text-red-100">
                    退出登录
                  </div>
                  <div className="text-xs text-red-600 dark:text-red-400">
                    安全退出当前账户
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* 确认对话框 */}
      <ConfirmDialog />
    </div>
  );
}

export default AccountSettingsDialog;

