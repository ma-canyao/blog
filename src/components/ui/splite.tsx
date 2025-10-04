'use client'

import { Suspense, lazy, useRef, useCallback, useState, useEffect } from 'react'
import type { Application } from '@splinetool/runtime'
const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
  enableMouseFollow?: boolean
  mouseSensitivity?: number
  mousePosition?: { x: number; y: number } | null
}

export function SplineScene({ 
  scene, 
  className,
  enableMouseFollow = true,
  mouseSensitivity = 0.3,
  mousePosition = null
}: SplineSceneProps) {
  const splineRef = useRef<Application | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const initialHeadRotation = useRef<{ x: number; y: number; z: number } | null>(null)
  const headObjectRef = useRef<any>(null)
  const loggedHeadFound = useRef(false)

  const onLoad = useCallback((splineApp: Application) => {
    splineRef.current = splineApp
    setIsLoaded(true)
    console.log('✅ Spline scene loaded successfully')
    
    // 调试：列出所有对象
    try {
      const allObjects = splineApp.getAllObjects()
      console.log('📦 场景中的对象数量:', allObjects.length)
      
      // 列出所有对象名称
      const objectNames = allObjects.map((obj: any) => obj.name).filter(Boolean)
      console.log('📝 对象名称列表:', objectNames)
      
      // 尝试找到机器人的头部对象
      const headNames = ['Head', 'head', 'Head 2', 'Top part', 'Bot']
      let foundHead = false
      
      for (const name of headNames) {
        const head = splineApp.findObjectByName(name)
        if (head) {
          headObjectRef.current = head
          
          // 保存头部的初始旋转
          initialHeadRotation.current = {
            x: head.rotation.x,
            y: head.rotation.y,
            z: head.rotation.z
          }
          
          console.log(`🤖 找到机器人头部: "${name}"`, head)
          console.log(`📐 头部初始旋转:`, initialHeadRotation.current)
          console.log(`📍 头部位置:`, { x: head.position.x, y: head.position.y, z: head.position.z })
          
          foundHead = true
          break
        }
      }
      
      if (!foundHead) {
        console.warn('⚠️ 未找到机器人头部！可能的对象名称需要检查上面的对象列表')
        console.log('💡 提示: 尝试的名称有:', headNames)
      }
    } catch (e) {
      console.error('❌ 获取场景对象失败:', e)
    }
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    // 如果提供了外部鼠标位置，则忽略内部事件
    if (mousePosition !== null) return
    
    if (!enableMouseFollow || !isLoaded || !headObjectRef.current) return
    if (!initialHeadRotation.current || !containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    
    // 计算鼠标相对于容器中心的位置 (-1 到 1)
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1

    try {
      const head = headObjectRef.current
      
      // 让机器人头部跟随鼠标方向旋转
      // Y轴旋转（左右转头） - 水平移动鼠标
      head.rotation.y = initialHeadRotation.current.y + mouseX * mouseSensitivity
      
      // X轴旋转（上下点头） - 垂直移动鼠标
      // 修正方向：鼠标上移时头部向上看，鼠标下移时头部向下看
      head.rotation.x = initialHeadRotation.current.x + mouseY * mouseSensitivity
      
      // 保持Z轴不变（避免头部歪斜）
      head.rotation.z = initialHeadRotation.current.z
      
      // 只在第一次输出日志
      if (!loggedHeadFound.current) {
        console.log(`🎮 机器人头部正在跟随鼠标！`)
        console.log(`   初始旋转 - Y: ${initialHeadRotation.current.y.toFixed(2)}, X: ${initialHeadRotation.current.x.toFixed(2)}`)
        console.log(`   当前旋转 - Y: ${head.rotation.y.toFixed(2)}, X: ${head.rotation.x.toFixed(2)}`)
        loggedHeadFound.current = true
      }
    } catch (error) {
      console.error('❌ 头部控制出错:', error)
    }
  }, [enableMouseFollow, isLoaded, mouseSensitivity, mousePosition])

  // 处理外部传入的鼠标位置
  useEffect(() => {
    if (!mousePosition || !enableMouseFollow || !isLoaded || !headObjectRef.current) return
    if (!initialHeadRotation.current) return

    try {
      const head = headObjectRef.current
      
      // mousePosition.x 和 mousePosition.y 应该是 -1 到 1 的范围
      head.rotation.y = initialHeadRotation.current.y + mousePosition.x * mouseSensitivity
      head.rotation.x = initialHeadRotation.current.x + mousePosition.y * mouseSensitivity
      head.rotation.z = initialHeadRotation.current.z
      
      // 只在第一次输出日志
      if (!loggedHeadFound.current) {
        console.log(`🎮 机器人头部正在跟随外部鼠标位置！`)
        console.log(`   鼠标位置 - X: ${mousePosition.x.toFixed(2)}, Y: ${mousePosition.y.toFixed(2)}`)
        loggedHeadFound.current = true
      }
    } catch (error) {
      console.error('❌ 头部控制出错:', error)
    }
  }, [mousePosition, enableMouseFollow, isLoaded, mouseSensitivity])

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="w-full h-full"
    >
      <Suspense 
        fallback={
          <div className="w-full h-full flex items-center justify-center">
            <span className="loader"></span>
          </div>
        }
      >
        <Spline
          scene={scene}
          className={className}
          onLoad={onLoad}
        />
        <style>{`
          .loader {
            width: 48px;
            height: 48px;
            border: 5px solid #FFF;
            border-bottom-color: transparent;
            border-radius: 50%;
            display: inline-block;
            box-sizing: border-box;
            animation: rotation 1s linear infinite;
          }

          @keyframes rotation {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          } 
        `}</style>
      </Suspense>
    </div>
  )
}
