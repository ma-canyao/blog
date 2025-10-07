import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader } from 'lucide-react';
import { uploadAPI } from '@/services/api';
import { toast } from '@/components/Toast';
import { motion, AnimatePresence } from 'framer-motion';

function ImageUploader({ 
  onUploadSuccess, 
  multiple = false, 
  accept = "image/*",
  maxSize = 10 * 1024 * 1024, // 10MB
  className = ''
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(multiple ? [] : null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;

    // 验证文件大小
    for (const file of files) {
      if (file.size > maxSize) {
        toast.error(`文件 ${file.name} 超过 ${maxSize / 1024 / 1024}MB 限制`);
        return;
      }
    }

    try {
      setUploading(true);

      let result;
      if (multiple) {
        result = await uploadAPI.multiple(files);
        const urls = result.data.data.map(item => item.url);
        setPreview(prev => [...(prev || []), ...urls]);
        onUploadSuccess?.(urls);
      } else {
        result = await uploadAPI.single(files[0]);
        const url = result.data.data.url;
        setPreview(url);
        onUploadSuccess?.(url);
      }

      toast.success('上传成功');
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(error.response?.data?.message || '上传失败，请重试');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (index) => {
    if (multiple) {
      const newPreview = preview.filter((_, i) => i !== index);
      setPreview(newPreview);
      onUploadSuccess?.(newPreview);
    } else {
      setPreview(null);
      onUploadSuccess?.(null);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const renderPreviews = () => {
    if (!preview) return null;

    const items = multiple ? preview : [preview];

    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
        <AnimatePresence>
          {items.map((url, index) => (
            <motion.div
              key={url + index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="relative group aspect-square rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700"
            >
              <img
                src={`http://localhost:5000${url}`}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => handleRemove(index)}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className="w-full py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 transition-colors flex flex-col items-center justify-center gap-3 bg-gray-50 dark:bg-gray-800/50"
      >
        {uploading ? (
          <>
            <Loader className="w-10 h-10 text-blue-500 animate-spin" />
            <span className="text-sm text-gray-600 dark:text-gray-400">上传中...</span>
          </>
        ) : (
          <>
            <Upload className="w-10 h-10 text-gray-400" />
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                点击上传{multiple ? '图片' : '图片'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                支持 JPG、PNG、GIF、WebP 格式，最大 {maxSize / 1024 / 1024}MB
              </p>
            </div>
          </>
        )}
      </button>

      {renderPreviews()}
    </div>
  );
}

export default ImageUploader;
