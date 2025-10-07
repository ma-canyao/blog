import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// 配置上传目录
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置 multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'upload-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  // 允许的文件扩展名
  const allowedExtensions = /jpeg|jpg|png|gif|webp|mp3|wav|ogg/;
  const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  
  // 允许的 MIME 类型（放宽验证，支持更多音频格式）
  const allowedMimeTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/x-wav', 
    'audio/x-m4a', 'application/ogg', 'audio/wave'
  ];
  const mimetypeValid = allowedMimeTypes.includes(file.mimetype);

  if (extname && (mimetypeValid || extname)) {
    // 只要扩展名正确就允许（MIME 类型可能不准确）
    return cb(null, true);
  } else {
    cb(new Error('只允许上传图片（jpg, png, gif, webp）或音频文件（mp3, wav, ogg）'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB (支持音频文件)
  }
});

// 上传单个文件
router.post('/single', (req, res) => {
  console.log('收到上传请求');
  console.log('Headers:', req.headers);
  
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error('Multer 错误:', err);
      return res.status(400).json({ 
        success: false, 
        message: err.message || '文件上传失败' 
      });
    }
    
    try {
      if (!req.file) {
        console.error('没有接收到文件');
        console.log('Request body:', req.body);
        return res.status(400).json({ success: false, message: '没有上传文件' });
      }

      console.log('文件上传成功:', req.file);
      const fileUrl = `/uploads/${req.file.filename}`;
      
      res.json({
        success: true,
        data: {
          url: fileUrl,
          filename: req.file.filename,
          originalname: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype
        }
      });
    } catch (error) {
      console.error('文件处理失败:', error);
      res.status(500).json({ success: false, message: '文件上传失败' });
    }
  });
});

// 上传多个文件
router.post('/multiple', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: '没有上传文件' });
    }

    const files = req.files.map(file => ({
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      originalname: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));

    res.json({
      success: true,
      data: files
    });
  } catch (error) {
    console.error('文件上传失败:', error);
    res.status(500).json({ success: false, message: '文件上传失败' });
  }
});

// 删除文件
router.delete('/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadDir, filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ success: true, message: '文件删除成功' });
    } else {
      res.status(404).json({ success: false, message: '文件不存在' });
    }
  } catch (error) {
    console.error('文件删除失败:', error);
    res.status(500).json({ success: false, message: '文件删除失败' });
  }
});

export default router;
