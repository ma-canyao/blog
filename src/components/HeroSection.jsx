import React from 'react';
import CanvasAnimation from './CanvasAnimation';
import LogoLoop from './LogoLoop';
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiGithub,
  SiStripe,
  SiSupabase,
  SiPrisma,
  SiDocker,
  SiVercel,
  SiNodedotjs,
  SiMongodb,
  SiPostgresql,
  SiFirebase
} from 'react-icons/si';

const HeroSection = ({ currentFrame, onImagesLoaded }) => {
  const techLogos = [
    { node: <SiReact />, title: "React", href: "https://react.dev" },
    { node: <SiNextdotjs />, title: "Next.js", href: "https://nextjs.org" },
    { node: <SiTypescript />, title: "TypeScript", href: "https://www.typescriptlang.org" },
    { node: <SiTailwindcss />, title: "Tailwind CSS", href: "https://tailwindcss.com" },
    { node: <SiGithub />, title: "GitHub", href: "https://github.com" },
    { node: <SiStripe />, title: "Stripe", href: "https://stripe.com" },
    { node: <SiSupabase />, title: "Supabase", href: "https://supabase.com" },
    { node: <SiPrisma />, title: "Prisma", href: "https://prisma.io" },
    { node: <SiDocker />, title: "Docker", href: "https://docker.com" },
    { node: <SiVercel />, title: "Vercel", href: "https://vercel.com" },
    { node: <SiNodedotjs />, title: "Node.js", href: "https://nodejs.org" },
    { node: <SiMongodb />, title: "MongoDB", href: "https://mongodb.com" },
    { node: <SiPostgresql />, title: "PostgreSQL", href: "https://postgresql.org" },
    { node: <SiFirebase />, title: "Firebase", href: "https://firebase.google.com" },
  ];

  return (
    <section className="hero">
      <CanvasAnimation currentFrame={currentFrame} onImagesLoaded={onImagesLoaded} />
      <div className="hero-content">
        <div className="header">
          <h1>A unified environment for presenting projects that have been constructed</h1>
          <p>Trusted by</p>
            <div className="client-logos">
              <LogoLoop
                logos={techLogos}
                speed={80}
                direction="left"
                logoHeight={45}
                gap={30}
                pauseOnHover
                scaleOnHover
                fadeOut={false}
                ariaLabel="Technology partners"
              />
            </div>
        </div>
      </div>
      <div className="hero-img-container">
        <div className="hero-img">
          <img src="/notion_calendar.png" alt="Hero" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
