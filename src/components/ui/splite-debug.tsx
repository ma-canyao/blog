'use client'

import { Suspense, lazy, useRef, useCallback, useState } from 'react'
import type { Application } from '@splinetool/runtime'
const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
  enableMouseFollow?: boolean
  mouseSensitivity?: number
  debug?: boolean
}

export function SplineSceneDebug({ 
  scene, 
  className,
  enableMouseFollow = true,
  mouseSensitivity = 0.3,
  debug = false
}: SplineSceneProps) {
  const splineRef = useRef<Application | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [debugInfo, setDebugInfo] = useState<string>('')
  const [objectNames, setObjectNames] = useState<string[]>([])

  const onLoad = useCallback((splineApp: Application) => {
    splineRef.current = splineApp
    setIsLoaded(true)
    
    // 调试：列出场景中所有对象的名称
    if (debug && splineApp) {
      try {
        const allObjects: string[] = []
        splineApp.getAllObjects().forEach((obj: any) => {
          if (obj.name) {
            allObjects.push(obj.name)
          }
        })
        setObjectNames(allObjects)
        console.log('🎬 Spline场景加载成功！')
        console.log('📦 场景中的所有对象：', allObjects)
      } catch (e) {
        console.error('获取对象列表失败：', e)
      }
    }
  }, [debug])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableMouseFollow || !isLoaded || !splineRef.current || !containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1

    // 尝试多个常见的摄像机名称
    const cameraNames = ['Camera', 'camera', 'Camera 1', 'Main Camera', 'Orbit Camera']
    let cameraFound = false

    for (const name of cameraNames) {
      try {
        const camera = splineRef.current.findObjectByName(name)
        if (camera) {
          camera.rotation.y = x * mouseSensitivity
          camera.rotation.x = -y * mouseSensitivity * 0.5
          cameraFound = true
          
          if (debug) {
            setDebugInfo(`✅ 摄像机 "${name}" 已找到 | 鼠标: (${x.toFixed(2)}, ${y.toFixed(2)})`)
          }
          break
        }
      } catch (error) {
        // 继续尝试下一个名称
      }
    }

    if (debug && !cameraFound) {
      setDebugInfo(`⚠️ 未找到摄像机 | 可用对象: ${objectNames.length}个`)
    }
  }, [enableMouseFollow, isLoaded, mouseSensitivity, debug, objectNames])

  return (
    <div className="w-full h-full relative">
      {debug && (
        <div className="absolute top-4 left-4 z-50 bg-black/80 text-white p-4 rounded-lg text-xs font-mono max-w-md">
          <div className="mb-2">
            <strong>🐛 调试信息</strong>
          </div>
          <div>场景加载: {isLoaded ? '✅' : '⏳'}</div>
          <div>鼠标跟随: {enableMouseFollow ? '✅' : '❌'}</div>
          <div>灵敏度: {mouseSensitivity}</div>
          <div className="mt-2">{debugInfo}</div>
          {objectNames.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer">场景对象列表 ({objectNames.length})</summary>
              <ul className="mt-2 pl-4 max-h-40 overflow-y-auto">
                {objectNames.map((name, i) => (
                  <li key={i} className="text-[10px]">• {name}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
      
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
    </div>
  )
}

