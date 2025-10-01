# 音频文件存放说明

## 📁 目录结构

将你的 MP3 文件放在这个文件夹中：

```
public/
└── audio/
    ├── song1.mp3
    ├── song2.mp3
    └── song3.mp3
```

## 🎵 使用方法

在代码中这样引用：

```tsx
<AudioPlayer
  src="/audio/song1.mp3"
  cover="/images/cover1.jpg"
  title="歌曲名称"
/>
```

注意：路径以 `/` 开头，不需要写 `public`

## 💡 提示

- 文件名建议使用英文和数字，避免中文
- 支持的格式：.mp3, .wav, .ogg
- 建议文件大小：< 10MB
