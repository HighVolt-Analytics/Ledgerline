import React, { useRef, useMemo, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import DottedMap from 'dotted-map';

const STATIC_MAP = new DottedMap({ height: 100, grid: 'diagonal' });

export function WorldMap({
  dots = [],
  lineColor = '#2FD4B5',
  showLabels = true,
  animationDuration = 2,
  loop = true,
  className = 'aspect-[1.5/1] min-h-[350px] md:aspect-[2/1]',
}) {
  const svgRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const reduceMotion = useReducedMotion();

  // The dots are a mask, so the gradient behind them gives the map its colour.
  const mapMask = useMemo(() => {
    const svg = STATIC_MAP.getSVG({ radius: 0.26, color: '#000', shape: 'circle', backgroundColor: 'transparent' });
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / contain no-repeat`;
  }, []);

  const projectPoint = (lat, lng) => {
    const x = (lng + 180) * (800 / 360);
    const y = (90 - lat) * (400 / 180);
    return { x, y };
  };

  const createCurvedPath = (start, end) => {
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const lift = Math.min(46, Math.max(16, dist * 0.16));
    const midX = (start.x + end.x) / 2;
    const midY = Math.min(start.y, end.y) - lift;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  // Same positions as before — only box size grows on mobile so larger type fits.
  const getLabelPosition = (point, side) => {
    switch (side) {
      case 'left-above':
        return isMobile
          ? { x: point.x - 40, y: point.y - 34, align: 'justify-center', width: 80, height: 30 }
          : { x: point.x - 36, y: point.y - 28, align: 'justify-center', width: 72, height: 26 };
      case 'singapore':
        return isMobile
          ? { x: point.x - 120, y: point.y - 15, align: 'justify-center' }
          : { x: point.x - 120, y: point.y - 22, align: 'justify-center' };
      case 'myanmar':
        return isMobile
          ? { x: point.x + 8, y: point.y - 32, align: 'justify-start', width: 100, height: 30 }
          : { x: point.x + 10, y: point.y - 28, align: 'justify-start', width: 92, height: 26 };
      case 'australia':
        return isMobile
          ? { x: point.x - 134, y: point.y - 12, align: 'justify-end', width: 124, height: 30 }
          : { x: point.x - 96, y: point.y - 10, align: 'justify-end', width: 86, height: 26 };
      case 'canada':
        return isMobile
          ? { x: point.x - 56, y: point.y + 8, align: 'justify-center', width: 112, height: 30 }
          : { x: point.x - 56, y: point.y + 10, align: 'justify-center', width: 112, height: 28 };
      case 'dubai':
        return isMobile
          ? { x: point.x - 72, y: point.y + 8, align: 'justify-center', width: 84, height: 28 }
          : { x: point.x - 72, y: point.y + 10, align: 'justify-center', width: 84, height: 24 };
      case 'usa':
        return isMobile
          ? { x: point.x - 30, y: point.y - 30, align: 'justify-center', width: 64, height: 28 }
          : { x: point.x - 30, y: point.y - 26, align: 'justify-center', width: 60, height: 22 };
      default:
        return { x: point.x - 120, y: point.y - 80, align: 'justify-center' };
    }
  };

  const staggerDelay = 0.5;
  const totalAnimationTime = dots.length * staggerDelay + animationDuration;
  const pauseTime = 2;
  const fullCycleDuration = totalAnimationTime + pauseTime;

  // foreignObject CSS px = SVG user units. Bump mobile type so it stays ~11–12px on screen.
  const labelClass = isMobile
    ? 'rounded-full border border-[#d5e2f5] bg-white px-2.5 py-1.5 text-[22px] font-semibold leading-none text-[#102029] shadow-[0_3px_10px_rgba(47,90,170,0.16)]'
    : 'rounded-full border border-[#d5e2f5] bg-white px-2.5 py-1 text-[11px] leading-none font-semibold text-[#102029] shadow-[0_3px_10px_rgba(47,90,170,0.16)]';

  return (
    <div className={`relative w-full overflow-hidden rounded-lg bg-transparent font-sans will-change-transform ${className}`}>
      {/* Sharp dots on top, blurred dots towards the bottom. */}
      <div role="img" aria-label="World map of our locations" className="pointer-events-none absolute inset-0">
        {[
          { blur: 'none', fade: 'linear-gradient(180deg, #000 66%, transparent 80%)' },
          { blur: 'blur(5px)', fade: 'linear-gradient(180deg, transparent 66%, #000 80%)' },
        ].map(({ blur, fade }) => (
          <div key={blur} className="absolute inset-0" style={{ WebkitMask: fade, mask: fade }}>
            <div className="absolute inset-0" style={{ filter: blur }}>
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(100deg, #22b8cf 4%, #2f7de1 34%, #6d5df0 66%, #c05fd6 96%)',
                  opacity: 0.62,
                  WebkitMask: mapMask,
                  mask: mapMask,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="pointer-events-auto absolute inset-0 z-20 h-full w-full select-none overflow-visible will-change-transform"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="qll-path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22b8cf" />
            <stop offset="50%" stopColor={lineColor} />
            <stop offset="100%" stopColor="#7c5cf0" />
          </linearGradient>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          const startTime = (i * staggerDelay) / fullCycleDuration;
          const endTime = (i * staggerDelay + animationDuration) / fullCycleDuration;
          const resetTime = totalAnimationTime / fullCycleDuration;

          const d = createCurvedPath(startPoint, endPoint);

          return (
            <React.Fragment key={`path-${i}`}>
            <path d={d} fill="none" stroke={lineColor} strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="3 4" />
            <motion.path
              d={d}
              fill="none"
              stroke="url(#qll-path-gradient)"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: reduceMotion ? 1 : 0 }}
              animate={loop && !reduceMotion ? { pathLength: [0, 0, 1, 1, 0] } : { pathLength: 1 }}
              transition={
                loop && !reduceMotion
                  ? {
                      duration: fullCycleDuration,
                      times: [0, startTime, endTime, resetTime, 1],
                      ease: 'easeInOut',
                      repeat: Infinity,
                    }
                  : {
                      duration: animationDuration,
                      delay: i * staggerDelay,
                      ease: 'easeInOut',
                    }
              }
            />
            </React.Fragment>
          );
        })}

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);

          return (
            <React.Fragment key={`points-${i}`}>
              {(i === 0 ? [startPoint, endPoint] : [endPoint]).map((point) => (
                <g key={`${point.x}-${point.y}`}>
                  <circle cx={point.x} cy={point.y} r="8" fill={lineColor} fillOpacity="0.16" />
                  {!reduceMotion && (
                    <circle cx={point.x} cy={point.y} r="5" fill="none" stroke={lineColor} strokeWidth="1.2">
                      <animate attributeName="r" values="5;18" dur="2.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.7;0" dur="2.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle cx={point.x} cy={point.y} r="4.5" fill={lineColor} stroke="#fff" strokeWidth="1.8" />
                </g>
              ))}
            </React.Fragment>
          );
        })}

        {showLabels &&
          dots.map((dot, i) => {
            const startPoint = projectPoint(dot.start.lat, dot.start.lng);
            const endPoint = projectPoint(dot.end.lat, dot.end.lng);
            const labels = [];

            if (dot.end.label) {
              const pos = getLabelPosition(endPoint, dot.end.side);
              labels.push(
                <foreignObject
                  key={`end-label-${i}`}
                  x={pos.x}
                  y={pos.y}
                  width={pos.width ?? 240}
                  height={pos.height ?? 80}
                  className="pointer-events-none overflow-visible"
                >
                  <div className={`flex h-full w-full items-center ${pos.align}`}>
                    <span className={labelClass}>{dot.end.label}</span>
                  </div>
                </foreignObject>,
              );
            }

            if (dot.start.label && dots.findIndex((item) => item.start.label === dot.start.label) === i) {
              const pos = getLabelPosition(startPoint, dot.start.side);
              labels.push(
                <foreignObject
                  key={`start-label-${i}`}
                  x={pos.x}
                  y={pos.y}
                  width={pos.width ?? 240}
                  height={pos.height ?? 80}
                  className="pointer-events-none overflow-visible"
                >
                  <div className={`flex h-full w-full items-center ${pos.align}`}>
                    <span className={labelClass}>{dot.start.label}</span>
                  </div>
                </foreignObject>,
              );
            }

            return labels;
          })}
      </svg>
    </div>
  );
}
