import React, { useState, useCallback, useRef } from 'react';
import { Calendar, Code, FileText, User, Clock } from 'lucide-react';
import { SplineScene } from './ui/splite';
import { SpotlightInteractive } from './ui/spotlight-interactive';
import RadialOrbitalTimeline from './ui/radial-orbital-timeline';

const OutroSection = () => {
  const [mousePosition, setMousePosition] = useState(null);
  const cardRef = useRef(null);

  // 时间线数据
  const timelineData = [
    {
      id: 1,
      title: "项目一",
      date: "2025",
      content: "第一个项目的详细描述信息。",
      category: "Project",
      icon: Calendar,
      relatedIds: [],
      status: "completed",
      energy: 100,
      link: null,
    },
    {
      id: 2,
      title: "项目二",
      date: "2025",
      content: "第二个项目的详细描述信息。",
      category: "Project",
      icon: FileText,
      relatedIds: [],
      status: "completed",
      energy: 90,
      link: null,
    },
    {
      id: 3,
      title: "项目三",
      date: "2025",
      content: "第三个项目的详细描述信息。",
      category: "Project",
      icon: Code,
      relatedIds: [],
      status: "in-progress",
      energy: 75,
      link: null,
    },
    {
      id: 4,
      title: "博客",
      date: "2025",
      content: "个人技术博客，分享编程心得、技术见解与项目经验。包含前端开发、后端架构、UI/UX设计等多个领域的文章。",
      category: "Blog",
      icon: User,
      relatedIds: [],
      status: "in-progress",
      energy: 85,
      link: "/blog",
      linkText: "进入博客",
    },
    {
      id: 5,
      title: "项目五",
      date: "2025",
      content: "第五个项目的详细描述信息。",
      category: "Project",
      icon: Clock,
      relatedIds: [],
      status: "pending",
      energy: 50,
      link: null,
    },
  ];

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    
    // 计算鼠标相对于卡片中心的位置 (-1 到 1)
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    
    setMousePosition({ x: mouseX, y: mouseY });
  }, []);

  const handleMouseLeave = useCallback(() => {
    // 鼠标离开时重置为中心位置
    setMousePosition({ x: 0, y: 0 });
  }, []);

  return (
    <section 
      className="outro relative w-full overflow-hidden bg-gray-50"
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative w-full min-h-screen flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-7xl h-[600px] md:h-[700px] relative overflow-hidden">
          <SpotlightInteractive
            size={400}
            className="from-neutral-800 via-neutral-600/50 to-transparent"
          />
          
          <div className="flex flex-col md:flex-row h-full gap-4">
            {/* Left content - Radial Orbital Timeline */}
            <div className="flex-1 relative bg-white overflow-hidden rounded-lg shadow-lg">
              <div className="absolute inset-0 scale-75 md:scale-90">
                <RadialOrbitalTimeline 
                  timelineData={timelineData}
                  avatarUrl="/head_portrait.jpg"
                />
              </div>
            </div>
    
            {/* Right content - 3D Robot */}
            <div className="flex-1 relative min-h-[300px] md:min-h-0 bg-white rounded-lg shadow-lg overflow-hidden">
              <SplineScene 
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="w-full h-full"
                enableMouseFollow={true}
                mouseSensitivity={0.5}
                mousePosition={mousePosition}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OutroSection;
