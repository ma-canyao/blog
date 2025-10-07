import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ArrowLeft, Upload, X } from 'lucide-react';
import { albumsAPI, uploadAPI, authAPI } from '@/services/api';
import { toast, ToastContainer } from '@/components/Toast';
import ImageUploader from '@/components/ImageUploader';
import '../styles/Album.css';

function Album() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [photos, setPhotos] = useState([]); // 使用 state 存储照片数据
  const [loading, setLoading] = useState(true);
  const [canUpload, setCanUpload] = useState(false);
  const [albumId, setAlbumId] = useState(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false); // 追踪预览状态
  const [uploadForm, setUploadForm] = useState({
    name: '',
    tag: '',
    description: '',
    date: '',
    img: '',
  });
  const [uploading, setUploading] = useState(false);
  
  // DOM refs
  const productsContainerRef = useRef(null);
  const productNameRef = useRef(null);
  const previewNameRef = useRef(null);
  const previewImgRef = useRef(null);
  const previewTagRef = useRef(null);
  const previewDescRef = useRef(null);
  const previewIndexRef = useRef(null);
  const bannerImgRef = useRef(null);
  const controllerInnerRef = useRef(null);
  const controllerOuterRef = useRef(null);
  const closeIconSpansRef = useRef([]);
  const productPreviewRef = useRef(null);
  const productBannerRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const controllerLabelRef = useRef(null);
  const navRef = useRef(null);
  const galleryIndexRef = useRef(null);

  // State refs (使用 ref 存储状态，避免 React 重渲染)
  const currentPhotoIndexRef = useRef(0);
  const slideItemsRef = useRef([]);
  const isPreviewAnimatingRef = useRef(false);
  const isPreviewOpenRef = useRef(false);

  const BUFFER_SIZE = 5;
  const spacing = 0.375;
  const slideWidth = spacing * 1000;

  // 从数据库加载相册图片
  useEffect(() => {
    const fetchAlbumPhotos = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      try {
        const response = await albumsAPI.getBySlug(slug);
        const albumData = response.data.data;
        
        // 保存相册 ID
        if (albumData) {
          setAlbumId(albumData.id);
          
          // 检查用户权限（如果已登录）
          const currentUser = authAPI.getCurrentUser();
          if (currentUser) {
            try {
              const permissionRes = await albumsAPI.checkPermission(albumData.id);
              setCanUpload(permissionRes.data.data.canUpload);
            } catch (error) {
              console.error('检查权限失败:', error);
            }
          }
        }
        
        if (albumData && albumData.photos && albumData.photos.length > 0) {
          // 将数据库图片转换为组件需要的格式
          const formattedPhotos = albumData.photos.map(photo => ({
            id: photo.id,
            name: photo.name,
            img: photo.img.startsWith('http') ? photo.img : `http://localhost:5000${photo.img}`,
            tag: photo.tag || '',
            description: photo.description || '',
            date: photo.date || '',
          }));
          setPhotos(formattedPhotos);
        } else {
          setPhotos([]);
        }
      } catch (error) {
        console.error('加载相册图片失败:', error);
        setPhotos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbumPhotos();
  }, [slug]);

  // 添加幻灯片项
  const addSlideItem = (relativeIndex) => {
    const photoIndex =
      (((currentPhotoIndexRef.current + relativeIndex) % photos.length) +
        photos.length) %
      photos.length;
    const photo = photos[photoIndex];

    const li = document.createElement('li');
    li.innerHTML = `<img src="${photo.img}" alt="${photo.name}" />`;
    li.dataset.relativeIndex = relativeIndex;

    gsap.set(li, {
      x: relativeIndex * slideWidth,
      scale: relativeIndex === 0 ? 1.25 : 0.75,
      zIndex: relativeIndex === 0 ? 100 : 1,
    });

    productsContainerRef.current.appendChild(li);
    slideItemsRef.current.push({ element: li, relativeIndex: relativeIndex });
  };

  // 移除幻灯片项
  const removeSlideItem = (relativeIndex) => {
    const itemIndex = slideItemsRef.current.findIndex(
      (item) => item.relativeIndex === relativeIndex
    );
    if (itemIndex !== -1) {
      const item = slideItemsRef.current[itemIndex];
      item.element.remove();
      slideItemsRef.current.splice(itemIndex, 1);
    }
  };

  // 更新幻灯片位置
  const updateSliderPosition = () => {
    slideItemsRef.current.forEach((item) => {
      const isActive = item.relativeIndex === 0;
      gsap.to(item.element, {
        x: item.relativeIndex * slideWidth,
        scale: isActive ? 1.25 : 0.75,
        zIndex: isActive ? 100 : 1,
        duration: 0.75,
        ease: 'power3.out',
      });
    });
  };

  // 更新照片名称
  const updatePhotoName = () => {
    const actualIndex =
      ((currentPhotoIndexRef.current % photos.length) + photos.length) %
      photos.length;
    if (productNameRef.current) {
      productNameRef.current.textContent = photos[actualIndex].name;
    }
  };

  // 更新画廊图片位置显示
  const updateGalleryIndex = () => {
    const actualIndex =
      ((currentPhotoIndexRef.current % photos.length) + photos.length) %
      photos.length;
    if (galleryIndexRef.current) {
      galleryIndexRef.current.textContent = `${actualIndex + 1} / ${photos.length}`;
    }
  };

  // 更新预览内容
  const updatePreviewContent = () => {
    const actualIndex =
      ((currentPhotoIndexRef.current % photos.length) + photos.length) %
      photos.length;

    const currentPhoto = photos[actualIndex];
    if (previewNameRef.current)
      previewNameRef.current.textContent = currentPhoto.name;
    if (previewImgRef.current) {
      previewImgRef.current.src = currentPhoto.img;
      previewImgRef.current.alt = currentPhoto.name;
    }
    if (previewTagRef.current)
      previewTagRef.current.textContent = currentPhoto.tag;
    if (previewDescRef.current)
      previewDescRef.current.textContent = currentPhoto.description;
    if (previewIndexRef.current)
      previewIndexRef.current.textContent = `${actualIndex + 1} / ${photos.length}`;
    if (bannerImgRef.current) {
      bannerImgRef.current.src = currentPhoto.img;
      bannerImgRef.current.alt = currentPhoto.name;
    }
  };

  // 下一张
  const moveNext = () => {
    if (isPreviewAnimatingRef.current || isPreviewOpenRef.current) return;

    currentPhotoIndexRef.current++;
    removeSlideItem(-BUFFER_SIZE);
    slideItemsRef.current.forEach((item) => {
      item.relativeIndex--;
      item.element.dataset.relativeIndex = item.relativeIndex;
    });
    addSlideItem(BUFFER_SIZE);
    updateSliderPosition();
    updatePhotoName();
    updateGalleryIndex();
    updatePreviewContent();
  };

  // 上一张
  const movePrev = () => {
    if (isPreviewAnimatingRef.current || isPreviewOpenRef.current) return;

    currentPhotoIndexRef.current--;
    removeSlideItem(BUFFER_SIZE);
    slideItemsRef.current.forEach((item) => {
      item.relativeIndex++;
      item.element.dataset.relativeIndex = item.relativeIndex;
    });
    addSlideItem(-BUFFER_SIZE);
    updateSliderPosition();
    updatePhotoName();
    updateGalleryIndex();
    updatePreviewContent();
  };

  // 更新按钮状态
  const updateButtonStates = () => {
    if (isPreviewAnimatingRef.current || isPreviewOpenRef.current) {
      prevBtnRef.current?.classList.add('disabled');
      nextBtnRef.current?.classList.add('disabled');
    } else {
      prevBtnRef.current?.classList.remove('disabled');
      nextBtnRef.current?.classList.remove('disabled');
    }
  };

  // 获取当前激活的幻灯片
  const getActiveSlide = () => {
    return slideItemsRef.current.find((item) => item.relativeIndex === 0);
  };

  // 动画化侧边项目
  const animateSideItems = (hide = false) => {
    const activeSlide = getActiveSlide();

    slideItemsRef.current.forEach((item) => {
      const absIndex = Math.abs(item.relativeIndex);
      if (absIndex === 1 || absIndex === 2) {
        gsap.to(item.element, {
          x: hide
            ? item.relativeIndex * slideWidth * 1.5
            : item.relativeIndex * slideWidth,
          opacity: hide ? 0 : 1,
          duration: 0.75,
          ease: 'power3.inOut',
        });
      }
    });

    if (activeSlide) {
      gsap.to(activeSlide.element, {
        scale: hide ? 0.75 : 1.25,
        opacity: hide ? 0 : 1,
        duration: 0.75,
        ease: 'power3.inOut',
      });
    }
  };

  // 动画化控制器过渡
  const animateControllerTransition = (opening = false) => {
    const navEls = [controllerLabelRef.current, prevBtnRef.current, nextBtnRef.current];

    gsap.to(navEls.filter(Boolean), {
      opacity: opening ? 0 : 1,
      duration: 0.2,
      ease: 'power3.out',
      delay: opening ? 0 : 0.4,
    });

    gsap.to(controllerOuterRef.current, {
      clipPath: opening ? 'circle(0% at 50% 50%)' : 'circle(50% at 50% 50%)',
      duration: 0.75,
      ease: 'power3.inOut',
    });

    gsap.to(controllerInnerRef.current, {
      clipPath: opening ? 'circle(50% at 50% 50%)' : 'circle(40% at 50% 50%)',
      duration: 0.75,
      ease: 'power3.inOut',
    });

    gsap.to(closeIconSpansRef.current, {
      width: opening ? '20px' : '0px',
      duration: opening ? 0.4 : 0.3,
      ease: opening ? 'power3.out' : 'power3.in',
      stagger: opening ? 0.1 : 0.05,
      delay: opening ? 0.2 : 0,
    });

    // 动画化导航栏（包括返回按钮）
    if (navRef.current) {
      gsap.to(navRef.current, {
        opacity: opening ? 0 : 1,
        duration: 0.3,
        ease: 'power3.out',
      });
    }

    // 动画化画廊图片位置显示
    if (galleryIndexRef.current) {
      gsap.to(galleryIndexRef.current, {
        opacity: opening ? 0 : 1,
        duration: 0.3,
        ease: 'power3.out',
      });
    }
  };

  // 切换预览
  const togglePreview = () => {
    if (isPreviewAnimatingRef.current) return;

    isPreviewAnimatingRef.current = true;
    updateButtonStates();

    if (!isPreviewOpenRef.current) updatePreviewContent();

    gsap.to(productPreviewRef.current, {
      y: isPreviewOpenRef.current ? '100%' : '-50%',
      duration: 0.75,
      ease: 'power3.inOut',
    });

    gsap.to(productBannerRef.current, {
      opacity: isPreviewOpenRef.current ? 0 : 1,
      duration: 0.4,
      delay: isPreviewOpenRef.current ? 0 : 0.25,
      ease: 'power3.inOut',
    });

    animateSideItems(!isPreviewOpenRef.current);
    animateControllerTransition(!isPreviewOpenRef.current);

    gsap.to(productPreviewRef.current, {
      y: isPreviewOpenRef.current ? '100%' : '-50%',
      duration: 0.75,
      ease: 'power3.inOut',
      onComplete: () => {
        isPreviewAnimatingRef.current = false;
        isPreviewOpenRef.current = !isPreviewOpenRef.current;
        setIsPreviewOpen(isPreviewOpenRef.current); // 更新 state
        updateButtonStates();
      },
    });
  };

  // 初始化
  const init = () => {
    for (let i = -BUFFER_SIZE; i <= BUFFER_SIZE; i++) {
      addSlideItem(i);
    }
    updateSliderPosition();
    updatePhotoName();
    updateGalleryIndex();
    updatePreviewContent();
    updateButtonStates();
    
    // 初始化 banner 图片（但保持透明）
    if (bannerImgRef.current) {
      const currentPhoto = photos[0];
      bannerImgRef.current.src = currentPhoto.img;
      bannerImgRef.current.alt = currentPhoto.name;
    }
  };

  useEffect(() => {
    // 只在数据加载完成后初始化
    if (!productsContainerRef.current || loading || photos.length === 0) return;
    
    init();

    // 清理函数
    return () => {
      slideItemsRef.current.forEach((item) => {
        item.element.remove();
      });
      slideItemsRef.current = [];
    };
  }, [loading, photos]);

  // 处理上传图片
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    
    if (!uploadForm.name || !uploadForm.img) {
      toast.error('请填写图片名称并上传图片');
      return;
    }

    try {
      setUploading(true);
      await albumsAPI.addPhoto(albumId, uploadForm);
      toast.success('图片上传成功！');
      setShowUploadDialog(false);
      setUploadForm({
        name: '',
        tag: '',
        description: '',
        date: '',
        img: '',
      });
      
      // 重新加载相册图片
      const response = await albumsAPI.getBySlug(slug);
      const albumData = response.data.data;
      if (albumData && albumData.photos && albumData.photos.length > 0) {
        const formattedPhotos = albumData.photos.map(photo => ({
          id: photo.id,
          name: photo.name,
          img: photo.img.startsWith('http') ? photo.img : `http://localhost:5000${photo.img}`,
          tag: photo.tag || '',
          description: photo.description || '',
          date: photo.date || '',
        }));
        setPhotos(formattedPhotos);
      }
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(error.response?.data?.message || '上传失败');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="album-container">
      {/* 顶部导航 */}
      <div className="album-nav" ref={navRef}>
        <button onClick={() => navigate('/album')} className="album-back-button">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="album-product-name">
          <p ref={productNameRef}>相册</p>
        </div>
      </div>

      {/* 相册画廊 */}
      <div className="album-gallery">
        <ul className="album-products" ref={productsContainerRef}></ul>

        {/* 图片位置显示 */}
        <div className="album-gallery-index">
          <p ref={galleryIndexRef}>1 / {photos.length}</p>
        </div>

        {/* 控制器 */}
        <div className="album-controller">
          <div
            className="album-controller-inner"
            ref={controllerInnerRef}
            onClick={togglePreview}
          >
            <div className="album-close-icon">
              <span ref={(el) => (closeIconSpansRef.current[0] = el)}></span>
              <span ref={(el) => (closeIconSpansRef.current[1] = el)}></span>
            </div>
          </div>

          <div className="album-controller-outer" ref={controllerOuterRef}>
            <div 
              className="album-controller-label" 
              ref={controllerLabelRef}
              onClick={() => navigate('/album')}
              style={{ cursor: 'pointer' }}
            >
              <p>Menu</p>
            </div>

            <div className="album-nav-btn album-prev" ref={prevBtnRef} onClick={movePrev}>
              <ion-icon name="play-back-sharp"></ion-icon>
            </div>

            <div className="album-nav-btn album-next" ref={nextBtnRef} onClick={moveNext}>
              <ion-icon name="play-forward-sharp"></ion-icon>
            </div>
          </div>
        </div>
      </div>

      {/* 背景横幅 */}
      <div className="album-product-banner" ref={productBannerRef}>
        <img ref={bannerImgRef} src="" alt="" />
      </div>

      {/* 预览卡片 */}
      <div className="album-product-preview" ref={productPreviewRef}>
        <div className="album-product-preview-info">
          <div className="album-product-preview-name">
            <p ref={previewNameRef}>照片名称</p>
          </div>
          <div className="album-product-preview-tag">
            <p ref={previewTagRef}>标签</p>
          </div>
        </div>

        <div className="album-product-preview-img">
          <img ref={previewImgRef} src="" alt="" />
        </div>

        <div className="album-product-preview-index">
          <p ref={previewIndexRef}>1 / {photos.length}</p>
        </div>

        <div className="album-product-preview-desc">
          <p ref={previewDescRef}>照片描述</p>
        </div>
      </div>

      {/* Toast 通知 */}
      <ToastContainer />

      {/* 上传按钮（有权限的用户才能看到，且不在预览模式） */}
      {canUpload && !showUploadDialog && !isPreviewOpen && (
        <button
          onClick={() => setShowUploadDialog(true)}
          className="fixed bottom-8 right-8 z-[2000] bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110"
          title="上传图片"
        >
          <Upload className="w-6 h-6" />
        </button>
      )}

      {/* 上传对话框 */}
      {showUploadDialog && (
        <div className="fixed inset-0 z-[2001] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            {/* 对话框头部 */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">上传图片</h2>
              <button
                onClick={() => setShowUploadDialog(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* 表单 */}
            <form onSubmit={handleUploadSubmit} className="p-6 space-y-6">
              {/* 图片上传 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  图片 *
                </label>
                <ImageUploader
                  onUploadSuccess={(url) => setUploadForm({ ...uploadForm, img: url })}
                  currentImage={uploadForm.img}
                />
              </div>

              {/* 图片名称 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  图片名称 *
                </label>
                <input
                  type="text"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="输入图片名称"
                  required
                />
              </div>

              {/* 标签 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  标签
                </label>
                <input
                  type="text"
                  value={uploadForm.tag}
                  onChange={(e) => setUploadForm({ ...uploadForm, tag: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="输入标签"
                />
              </div>

              {/* 日期 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  日期
                </label>
                <input
                  type="text"
                  value={uploadForm.date}
                  onChange={(e) => setUploadForm({ ...uploadForm, date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="例如: 2025-10-06"
                />
              </div>

              {/* 描述 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  描述
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                  placeholder="输入图片描述"
                />
              </div>

              {/* 按钮 */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowUploadDialog(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? '上传中...' : '上传'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Album;

