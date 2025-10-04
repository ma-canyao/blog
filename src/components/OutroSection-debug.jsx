import React from 'react';
import { SplineSceneDebug } from './ui/splite-debug';
import { Card } from './ui/card';
import { SpotlightInteractive } from './ui/spotlight-interactive';

const OutroSectionDebug = () => {
  return (
    <section className="outro relative w-full overflow-hidden bg-black">
      <div className="relative w-full min-h-screen flex items-center justify-center p-4 md:p-8">
        <Card className="w-full max-w-7xl h-[600px] md:h-[700px] bg-black/[0.96] relative overflow-hidden border-neutral-800">
          <SpotlightInteractive
            size={400}
            className="from-white via-white/50 to-transparent"
          />
          
          <div className="flex flex-col md:flex-row h-full">
            {/* Left content */}
            <div className="flex-1 p-6 md:p-12 relative z-10 flex flex-col justify-center">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 mb-4">
                Interactive 3D
              </h1>
              <p className="mt-4 text-neutral-300 text-base md:text-lg max-w-lg leading-relaxed">
                Bring your UI to life with beautiful 3D scenes. Create immersive experiences 
                that capture attention and enhance your design.
              </p>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="mt-8 px-8 py-3 bg-gradient-to-r from-neutral-700 to-neutral-900 text-white rounded-lg hover:from-neutral-600 hover:to-neutral-800 transition-all duration-300 w-fit font-medium tracking-wider"
              >
                BACK TO TOP
              </button>
            </div>

            {/* Right content - 调试模式 */}
            <div className="flex-1 relative min-h-[300px] md:min-h-0">
              <SplineSceneDebug 
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="w-full h-full"
                enableMouseFollow={true}
                mouseSensitivity={0.3}
                debug={true}
              />
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default OutroSectionDebug;

