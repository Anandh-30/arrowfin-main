import { motion } from 'framer-motion';

interface CloudShapeProps {
  variant?: 'wide' | 'billow';
  gradientId: string;
  className?: string;
}

export function CloudShape({
  variant = 'wide',
  gradientId,
  className = '',
}: CloudShapeProps) {
  const path =
    variant === 'wide'
      ? 'M 92 228 C 46 228 16 198 16 158 C 16 124 40 96 72 90 C 80 46 118 16 164 16 C 198 16 228 33 246 58 C 264 38 292 26 324 26 C 378 26 420 68 424 120 C 454 126 476 152 476 182 C 476 212 450 228 416 228 Z'
      : 'M 78 220 C 38 220 12 192 12 156 C 12 124 34 98 64 92 C 74 52 110 24 152 24 C 180 24 206 36 224 56 C 242 40 266 32 292 32 C 338 32 374 68 378 112 C 406 118 426 142 426 170 C 426 200 400 220 366 220 Z';

  return (
    <svg
      viewBox="0 0 492 246"
      className={`cc-svg-cloud ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FFFDF5" />
          <stop offset="86%" stopColor="#F8EFCF" />
          <stop offset="100%" stopColor="#E6C987" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill={`url(#${gradientId})`}
        stroke="rgba(255, 255, 255, 0.95)"
        strokeWidth="3"
      />
      {/* Soft inner highlight puffs for realistic 3D cloud volume */}
      <ellipse cx="164" cy="96" rx="78" ry="44" fill="rgba(255, 255, 255, 0.72)" />
      <ellipse cx="310" cy="108" rx="74" ry="42" fill="rgba(255, 255, 255, 0.65)" />
      <ellipse cx="236" cy="138" rx="112" ry="38" fill="rgba(255, 249, 233, 0.55)" />
    </svg>
  );
}

interface CloudSpec {
  id: string;
  variant: 'wide' | 'billow';
  sizeClass: string;
  enterX: string[];
  enterY: string[];
  scale: number[];
  opacity: number[];
  exitX: string[];
  exitY: string[];
  exitOpacity: number[];
}

const CLOUDS: CloudSpec[] = [
  {
    id: 'left-front',
    variant: 'wide',
    sizeClass: 'cc-cloud-node--lg',
    enterX: ['-72vw', '-58vw', '-12vw', '-8vw', '-78vw'],
    enterY: ['4vh', '3vh', '2vh', '2vh', '8vh'],
    scale: [0.95, 1, 1.18, 1.2, 1.05],
    opacity: [0, 0.95, 1, 0.98, 0],
    exitX: ['-78vw', '-8vw', '-76vw'],
    exitY: ['8vh', '2vh', '4vh'],
    exitOpacity: [0, 0.98, 0],
  },
  {
    id: 'right-front',
    variant: 'wide',
    sizeClass: 'cc-cloud-node--lg',
    enterX: ['72vw', '58vw', '12vw', '8vw', '78vw'],
    enterY: ['-2vh', '-1vh', '-2vh', '-2vh', '-8vh'],
    scale: [0.95, 1, 1.18, 1.2, 1.05],
    opacity: [0, 0.95, 1, 0.98, 0],
    exitX: ['78vw', '8vw', '76vw'],
    exitY: ['-8vh', '-2vh', '-2vh'],
    exitOpacity: [0, 0.98, 0],
  },
  {
    id: 'top-center',
    variant: 'billow',
    sizeClass: 'cc-cloud-node--md',
    enterX: ['-6vw', '-3vw', '0vw', '0vw', '-10vw'],
    enterY: ['-56vh', '-42vh', '-10vh', '-8vh', '-58vh'],
    scale: [0.9, 0.98, 1.14, 1.16, 1],
    opacity: [0, 0.92, 0.98, 0.96, 0],
    exitX: ['-10vw', '0vw', '-6vw'],
    exitY: ['-58vh', '-8vh', '-58vh'],
    exitOpacity: [0, 0.96, 0],
  },
  {
    id: 'bottom-center',
    variant: 'billow',
    sizeClass: 'cc-cloud-node--md',
    enterX: ['6vw', '3vw', '0vw', '0vw', '10vw'],
    enterY: ['56vh', '42vh', '10vh', '8vh', '58vh'],
    scale: [0.9, 0.98, 1.14, 1.16, 1],
    opacity: [0, 0.92, 0.98, 0.96, 0],
    exitX: ['10vw', '0vw', '6vw'],
    exitY: ['58vh', '8vh', '58vh'],
    exitOpacity: [0, 0.96, 0],
  },
  {
    id: 'left-upper',
    variant: 'billow',
    sizeClass: 'cc-cloud-node--sm',
    enterX: ['-64vw', '-48vw', '-18vw', '-14vw', '-68vw'],
    enterY: ['-20vh', '-16vh', '-8vh', '-6vh', '-28vh'],
    scale: [0.85, 0.92, 1.06, 1.08, 0.95],
    opacity: [0, 0.88, 0.94, 0.9, 0],
    exitX: ['-68vw', '-14vw', '-68vw'],
    exitY: ['-28vh', '-6vh', '-20vh'],
    exitOpacity: [0, 0.9, 0],
  },
  {
    id: 'right-lower',
    variant: 'wide',
    sizeClass: 'cc-cloud-node--sm',
    enterX: ['64vw', '48vw', '18vw', '14vw', '68vw'],
    enterY: ['20vh', '16vh', '8vh', '6vh', '28vh'],
    scale: [0.85, 0.92, 1.06, 1.08, 0.95],
    opacity: [0, 0.88, 0.94, 0.9, 0],
    exitX: ['68vw', '14vw', '68vw'],
    exitY: ['28vh', '6vh', '20vh'],
    exitOpacity: [0, 0.9, 0],
  },
];

export function CloudLayer() {
  return (
    <div className="cc-cloud-stage" aria-hidden="true">
      {CLOUDS.map((cloud) => (
        <motion.div
          key={cloud.id}
          className={`cc-cloud-node ${cloud.sizeClass}`}
          initial={{
            x: cloud.enterX[0],
            y: cloud.enterY[0],
            scale: cloud.scale[0],
            opacity: cloud.opacity[0],
          }}
          animate={{
            x: cloud.enterX,
            y: cloud.enterY,
            scale: cloud.scale,
            opacity: cloud.opacity,
            transition: {
              duration: 1.9,
              times: [0, 0.16, 0.48, 0.64, 1],
              ease: 'easeInOut',
            },
          }}
          exit={{
            x: cloud.exitX,
            y: cloud.exitY,
            opacity: cloud.exitOpacity,
            transition: {
              duration: 0.88,
              times: [0, 0.44, 1],
              ease: 'easeInOut',
            },
          }}
        >
          <CloudShape
            variant={cloud.variant}
            gradientId={`cc-cloud-grad-${cloud.id}`}
          />
        </motion.div>
      ))}
    </div>
  );
}
