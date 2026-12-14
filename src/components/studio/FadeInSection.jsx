'use client';

import { useEffect, useRef, useState } from 'react';

export default function FadeInSection({
  children,
  className = '',
  as = 'div',
  id,
  delay = 0,
  y = 22,
  variant = 'reveal',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const inViewportNow =
      typeof window !== 'undefined' &&
      el.getBoundingClientRect().top < window.innerHeight + 60;

    if (prefersReduced || inViewportNow) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as;
  const style =
    variant === 'clip'
      ? {
          clipPath: visible ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
          transition: `clip-path 950ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        }
      : {
          opacity: visible ? 1 : 0,
          transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
          transition: `opacity 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        };

  return (
    <Tag ref={ref} id={id} className={className} style={style}>
      {children}
    </Tag>
  );
}
