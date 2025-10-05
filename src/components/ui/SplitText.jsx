import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const SplitText = ({
  text,
  className = '',
  delay = 50,
  duration = 0.6,
  ease = 'power3.out',
  from = { opacity: 0, y: 20 },
  to = { opacity: 1, y: 0 },
  tag = 'p',
  trigger = 'mount', // 'mount' or 'scroll'
  onComplete
}) => {
  const ref = useRef(null);
  const [chars, setChars] = useState([]);

  useEffect(() => {
    if (!text) return;
    // 将文本分割为字符数组
    setChars(text.split(''));
  }, [text]);

  useGSAP(
    () => {
      if (!ref.current || chars.length === 0) return;

      const charElements = ref.current.querySelectorAll('.split-char');
      if (charElements.length === 0) return;

      // 设置初始状态
      gsap.set(charElements, from);

      // 根据触发方式执行动画
      if (trigger === 'mount') {
        gsap.to(charElements, {
          ...to,
          duration,
          ease,
          stagger: delay / 1000,
          onComplete: onComplete
        });
      }
    },
    {
      dependencies: [chars, delay, duration, ease, JSON.stringify(from), JSON.stringify(to)],
      scope: ref
    }
  );

  const renderTag = () => {
    const style = {
      display: 'inline',
      whiteSpace: 'normal',
      wordWrap: 'break-word'
    };

    const content = (
      <>
        {chars.map((char, index) => (
          <span
            key={index}
            className="split-char inline-block"
            style={{ display: 'inline-block' }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </>
    );

    switch (tag) {
      case 'h1':
        return (
          <h1 ref={ref} style={style} className={className}>
            {content}
          </h1>
        );
      case 'h2':
        return (
          <h2 ref={ref} style={style} className={className}>
            {content}
          </h2>
        );
      case 'h3':
        return (
          <h3 ref={ref} style={style} className={className}>
            {content}
          </h3>
        );
      case 'h4':
        return (
          <h4 ref={ref} style={style} className={className}>
            {content}
          </h4>
        );
      case 'h5':
        return (
          <h5 ref={ref} style={style} className={className}>
            {content}
          </h5>
        );
      case 'h6':
        return (
          <h6 ref={ref} style={style} className={className}>
            {content}
          </h6>
        );
      default:
        return (
          <p ref={ref} style={style} className={className}>
            {content}
          </p>
        );
    }
  };

  return renderTag();
};

export default SplitText;

