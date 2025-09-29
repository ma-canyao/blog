# 毕业项目 - React 滚动动画

这是一个使用 React、GSAP 和 Canvas 的滚动动画项目，从原始的 HTML/JavaScript 项目改造而来。

## 功能特性

- **Canvas 图片序列动画**: 使用 198 张图片创建流畅的动画效果
- **滚动触发动画**: 基于 GSAP ScrollTrigger 的滚动交互
- **响应式设计**: 适配不同屏幕尺寸
- **平滑滚动**: 集成 Lenis 平滑滚动库
- **3D 变换效果**: CSS 3D 变换和透视效果

## 技术栈

- **React 18**: 现代 React 框架
- **Vite**: 快速构建工具
- **GSAP**: 高性能动画库
- **Lenis**: 平滑滚动库
- **Canvas API**: 图片序列渲染

## 项目结构

```
src/
├── components/          # React 组件
│   ├── Navigation.jsx   # 导航栏组件
│   ├── HeroSection.jsx  # 主要区域组件
│   ├── CanvasAnimation.jsx # Canvas动画组件
│   └── OutroSection.jsx # 结尾区域组件
├── hooks/              # 自定义 Hooks
│   └── useScrollAnimation.js # 滚动动画逻辑
├── styles/             # 样式文件
│   └── index.css       # 全局样式
├── App.jsx             # 主应用组件
└── main.jsx           # 应用入口

public/
├── frames/            # 图片序列文件 (Image1.jpg - Image199.jpg)
└── notion_calendar.png # 主要展示图片
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

开发服务器将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 动画说明

1. **导航栏淡出**: 滚动时导航栏逐渐淡出
2. **标题 3D 效果**: 标题向后移动并淡出
3. **Canvas 图片序列**: 根据滚动进度播放图片序列动画
4. **Hero 图片进入**: 最后阶段 Hero 图片从远处飞入

## 主要组件说明

### CanvasAnimation
- 负责加载和渲染 198 张图片序列
- 根据当前帧数渲染对应图片
- 自适应画布尺寸

### useScrollAnimation Hook
- 管理滚动动画状态
- 集成 GSAP ScrollTrigger
- 控制各个动画元素的时机

### HeroSection
- 包含 Canvas 动画
- 标题和客户logo展示
- Hero 图片容器

## 兼容性

- 现代浏览器（支持 ES6+）
- 移动端响应式适配
- 支持高DPI屏幕

## 注意事项

- 图片序列文件较大，首次加载可能需要时间
- 建议在生产环境中对图片进行优化
- 滚动动画在低性能设备上可能需要优化

## 从原项目迁移的主要变化

1. **模块化组件**: 将单个HTML文件拆分为多个React组件
2. **Hooks 管理状态**: 使用自定义Hooks管理复杂的动画状态
3. **现代构建工具**: 使用Vite替代直接引入脚本
4. **依赖管理**: 通过npm管理所有依赖
5. **开发体验**: 热重载、类型检查等现代开发特性
