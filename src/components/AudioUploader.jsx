import React, { useState, useRef } from 'react';
import { Upload, X, Music } from 'lucide-react';
import { uploadAPI } from '@/services/api';
import { toast } from './Toast';

function AudioUploader({ onUploadSuccess, currentAudio }) {
  const [uploading, setUploading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(currentAudio || '');
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 验证文件类型（放宽验证，允许更多 MIME 类型）
    const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/x-wav', 'audio/x-m4a', 'application/ogg'];
    const fileName = file.name.toLowerCase();
    const hasValidExtension = fileName.endsWith('.mp3') || fileName.endsWith('.wav') || fileName.endsWith('.ogg');
    
    if (!allowedTypes.includes(file.type) && !hasValidExtension) {
      toast.error('只支持 MP3、WAV、OGG 格式的音频文件');
      console.log('文件类型:', file.type, '文件名:', file.name);
      return;
    }

    // 验证文件大小（限制 50MB）
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast.error('音频文件大小不能超过 50MB');
      return;
    }

    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append('file', file);

      const response = await uploadAPI.single(formData);
      const uploadedUrl = response.data.data.url;
      
      setAudioUrl(uploadedUrl);
      onUploadSuccess(uploadedUrl);
      toast.success('音频上传成功');
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(error.response?.data?.message || '音频上传失败');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    setAudioUrl('');
    onUploadSuccess('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {/* 文件选择按钮 */}
      <div className="flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg"
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>上传中...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              <span>选择音频文件</span>
            </>
          )}
        </button>

        {audioUrl && !uploading && (
          <button
            type="button"
            onClick={handleRemove}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
            <span>移除</span>
          </button>
        )}
      </div>

      {/* 当前音频预览 */}
      {audioUrl && (
        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-3 mb-2">
            <Music className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
              当前音频
            </span>
          </div>
          <audio 
            controls 
            className="w-full mt-2"
            src={audioUrl.startsWith('http') ? audioUrl : `http://localhost:5000${audioUrl}`}
          >
            您的浏览器不支持音频播放。
          </audio>
          <p className="mt-2 text-xs text-gray-600 dark:text-gray-400 break-all">
            {audioUrl}
          </p>
        </div>
      )}

      {/* 提示信息 */}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        支持格式：MP3、WAV、OGG，最大 50MB
      </p>
    </div>
  );
}

export default AudioUploader;

