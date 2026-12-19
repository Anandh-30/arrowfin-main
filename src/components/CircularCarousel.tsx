'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import './CircularCarousel.css';

export type CarouselPreset = 'cylinder' | 'orbit' | 'wheel' | 'panorama';
export type CarouselIntro = 'assemble' | 'rise' | 'spin' | 'none';
export type CarouselAutoplay = 'drift' | 'step' | 'off';
export type CarouselDirection = 'left' | 'right';

export interface CircularCarouselItem {
  id?: string;
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
}

export interface CircularCarouselProps<T extends CircularCarouselItem = CircularCarouselItem> {
  items: T[];
  preset?: CarouselPreset;
  intro?: CarouselIntro;
  cardWidth?: number;
  aspectRatio?: number;
  gap?: number;
  curve?: number;
  tilt?: number;
  perspective?: number;
  autoplay?: CarouselAutoplay;
  speed?: number;
  interval?: number;
  direction?: CarouselDirection;
  draggable?: boolean;
  momentum?: number;
  snap?: boolean;
  pauseOnHover?: boolean;
  focusOnClick?: boolean;
  parallax?: number;
  stretch?: number;
  depthFade?: number;
  fadeColor?: string;
  innerShade?: number;
  cornerRadius?: number;
  captions?: boolean;
  selectedIndex?: number;
  onChange?: (index: number) => void;
  onItemClick?: (item: T, index: number, anchorEl?: HTMLElement | null) => void;
  className?: string;
  style?: CSSProperties;
}

interface PresetConfig {
  axis: 'x' | 'y';
  tilt: number;
  perspective: number;
  curve: number;
  spread: number;
  inward: boolean;
  billboard: boolean;
  backfaces: boolean;
  window: number;
}

const PRESETS: Record<CarouselPreset, PresetConfig> = {
  cylinder: {
    axis: 'y',
    tilt: -5,
    perspective: 2500,
    curve: 1,
    spread: 1,
    inward: false,
    billboard: false,
    backfaces: true,
    window: 0,
  },
  orbit: {
    axis: 'y',
    tilt: -16,
    perspective: 1500,
    curve: 0,
    spread: 1.45,
    inward: false,
    billboard: true,
    backfaces: false,
    window: 0,
  },
  wheel: {
    axis: 'x',
    tilt: 0,
    perspective: 1800,
    curve: 0,
    spread: 1,
    inward: false,
    billboard: false,
    backfaces: true,
    window: 1.7,
  },
  panorama: {
    axis: 'y',
    tilt: 0,
    perspective: 0,
    curve: 1,
    spread: 1,
    inward: true,
    billboard: false,
    backfaces: false,
    window: 0,
  },
};

const INTRO_DURATION: Record<CarouselIntro, number> = {
  assemble: 1500,
  rise: 1450,
  spin: 1800,
  none: 0,
};

const TILE_COUNT = 8;
const TILE_OVERLAP = 2.5;
const DRAG_THRESHOLD = 5;
const SPRING_STIFFNESS = 118;
const SETTLE_VELOCITY = 9;
const CAPTION_ROOM = 76;
const DEG_TO_RAD = Math.PI / 180;

const clamp = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, val));

const wrapDeg = (deg: number): number =>
  ((((deg + 180) % 360) + 360) % 360) - 180;

const easeOutQuart = (t: number): number => 1 - Math.pow(1 - t, 4);
const easeOutQuint = (t: number): number => 1 - Math.pow(1 - t, 5);

type Vec3 = [number, number, number];

const rotX = (p: Vec3, deg: number): Vec3 => {
  const r = deg * DEG_TO_RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
};

const rotY = (p: Vec3, deg: number): Vec3 => {
  const r = deg * DEG_TO_RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

function Digits({ value }: { value: number }) {
  return (
    <span className="circular-carousel__digits">
      {String(value)
        .padStart(2, '0')
        .split('')
        .map((digit, i) => (
          <span key={i} className="circular-carousel__digit">
            <span
              className="circular-carousel__reel"
              style={{ transform: `translateY(${-Number(digit) * 10}%)` }}
            >
              {'0123456789'.split('').map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ))}
    </span>
  );
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);
  return reduced;
}

interface TileSpec {
  index: number;
  total: number;
  start: number;
  end: number;
  size: number;
  move: string;
}

interface PressState {
  id: number;
  x: number;
  y: number;
  angle: number;
  moved: boolean;
  origin: number;
  samples: Array<{ time: number; angle: number }>;
}

interface EngineState {
  angle: number;
  velocity: number;
  target: number | null;
  dir: number;
  press: PressState | null;
  drag: boolean;
  hover: boolean;
  pointer: { inside: boolean; x: number; y: number };
  yaw: number;
  pitch: number;
  intro: { type: CarouselIntro; start: number } | null;
  introDone: boolean;
  holdUntil: number;
  stepAt: number;
  suppressClick: boolean;
  wheelTimer: number;
  fit: number;
  shift: number;
  drop: number;
  last: number;
  hoveredIndex: number | null;
  selectedIndex: number | undefined;
  cardScales: number[];
}

export function CircularCarousel<T extends CircularCarouselItem>({
  items,
  preset = 'cylinder',
  intro = 'rise',
  cardWidth = 220,
  aspectRatio = 1,
  gap = 25,
  curve,
  tilt,
  perspective,
  autoplay = 'drift',
  speed = 14,
  interval = 3,
  direction = 'left',
  draggable = true,
  momentum = 0.6,
  snap = true,
  pauseOnHover = true,
  focusOnClick = true,
  parallax = 0.3,
  stretch = 0.5,
  depthFade = 0.55,
  fadeColor = '#000000',
  innerShade = 0.6,
  cornerRadius = 12,
  captions = false,
  selectedIndex,
  onChange,
  onItemClick,
  className = '',
  style,
}: CircularCarouselProps<T>) {
  const count = items.length;
  const shape: CarouselPreset = PRESETS[preset] ? preset : 'cylinder';
  const layout = PRESETS[shape];
  const axis = layout.axis;
  const tiltValue = tilt ?? layout.tilt;
  const curveValue = layout.billboard ? 0 : clamp(curve ?? layout.curve, 0, 1);
  const reduced = usePrefersReducedMotion();

  const cardW = Math.max(40, cardWidth);
  const cardH = cardW / clamp(aspectRatio, 0.2, 5);
  const along = axis === 'x' ? cardH : cardW;
  const step = count > 0 ? 360 / count : 360;

  const radius = useMemo(() => {
    const n = Math.max(count, 3);
    const pitch = (along + gap) * layout.spread;
    const chord = pitch / (2 * Math.sin(Math.PI / n));
    const arc = (n * pitch) / (2 * Math.PI);
    return Math.max(chord + (arc - chord) * curveValue, along * 0.6);
  }, [count, along, gap, curveValue, layout.spread]);

  const tiles = useMemo<TileSpec[]>(() => {
    const total = curveValue > 0.001 ? TILE_COUNT : 1;
    const sliceLen = along / total;
    const bend = curveValue > 0.001 ? radius / curveValue : 0;

    return Array.from({ length: total }, (_, index) => {
      const start = index * sliceLen - (index > 0 ? TILE_OVERLAP / 2 : 0);
      const end = (index + 1) * sliceLen + (index < total - 1 ? TILE_OVERLAP / 2 : 0);
      const center = (start + end) / 2 - along / 2;
      const alpha = bend ? center / bend : 0;
      const shift = bend ? bend * Math.sin(alpha) : center;
      const sink = bend ? bend * (1 - Math.cos(alpha)) : 0;
      const depth = layout.inward ? sink : -sink;
      const turn = ((layout.inward ? -alpha : alpha) * 180) / Math.PI;
      const move =
        axis === 'x'
          ? `translate3d(0px, ${shift}px, ${depth}px) rotateX(${-turn}deg)`
          : `translate3d(${shift}px, 0px, ${depth}px) rotateY(${turn}deg)`;
      return { index, total, start, end, size: end - start, move };
    });
  }, [along, axis, curveValue, layout.inward, radius]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wakeRef = useRef<() => void>(() => { });
  const measureRef = useRef<() => void>(() => { });
  const activeRef = useRef(0);

  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [clickedIndex, setClickedIndex] = useState<number | undefined>(selectedIndex);
  const readyRef = useRef(false);
  readyRef.current = ready;

  const effectiveSelectedIndex = selectedIndex ?? clickedIndex;

  const activeFrontIndex = active;

  const isFrontHovered = (index: number) =>
    hoveredIndex === index && index === activeFrontIndex;

  const stateRef = useRef<EngineState>({
    angle: 0,
    velocity: 0,
    target: null,
    dir: 0,
    press: null,
    drag: false,
    hover: false,
    pointer: { inside: false, x: 0, y: 0 },
    yaw: 0,
    pitch: 0,
    intro: null,
    introDone: false,
    holdUntil: 0,
    stepAt: 0,
    suppressClick: false,
    wheelTimer: 0,
    fit: 1,
    shift: 0,
    drop: 0,
    last: 0,
    hoveredIndex: null,
    selectedIndex: effectiveSelectedIndex,
    cardScales: [],
  });

  useEffect(() => {
    setClickedIndex(selectedIndex);
  }, [selectedIndex]);

  useEffect(() => {
    stateRef.current.selectedIndex = effectiveSelectedIndex;
    wakeRef.current();
  }, [effectiveSelectedIndex]);

  const resolvedPerspective = layout.inward
    ? radius
    : perspective ?? layout.perspective;

  const settings = {
    count,
    step,
    radius,
    layout,
    axis,
    tilt: tiltValue,
    perspective: resolvedPerspective,
    cardW,
    cardH,
    intro: reduced ? ('none' as const) : intro,
    autoplay: reduced ? ('off' as const) : autoplay,
    speed,
    interval: Math.max(0.5, interval),
    draggable,
    momentum: clamp(momentum, 0, 1),
    snap,
    pauseOnHover,
    parallax: reduced ? 0 : clamp(parallax, 0, 1),
    stretch: reduced ? 0 : clamp(stretch, 0, 1),
    depthFade: clamp(depthFade, 0, 1),
    captions,
    reduced,
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const dragSign = layout.inward ? -1 : 1;
  const directionSign = (direction === 'right' ? 1 : -1) * dragSign;

  useEffect(() => {
    stateRef.current.dir = directionSign;
    wakeRef.current();
  }, [directionSign]);

  // Preload item images before revealing stage
  const sourcesKey = items.map((item) => item.src).join('|');
  useEffect(() => {
    let cancelled = false;
    setReady(false);

    const preload = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () =>
          img.decode ? img.decode().then(() => resolve(), () => resolve()) : resolve();
        img.onerror = () => resolve();
        img.src = src;
      });

    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1600));
    Promise.race([Promise.all(items.slice(0, 16).map((i) => preload(i.src))), timeout]).then(
      () => {
        if (cancelled) return;
        stateRef.current.angle = 0;
        stateRef.current.target = null;
        stateRef.current.velocity = 0;
        stateRef.current.introDone = false;
        stateRef.current.intro = null;
        setReady(true);
        wakeRef.current();
      }
    );

    return () => {
      cancelled = true;
    };
  }, [sourcesKey, items]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const camera = cameraRef.current;
    const ring = ringRef.current;
    if (!root || !stage || !camera || !ring) return undefined;

    const state = stateRef.current;
    let raf = 0;
    let visible = true;

    const nearest = (angle: number) =>
      Math.round(angle / settingsRef.current.step) * settingsRef.current.step;

    const measure = () => {
      const s = settingsRef.current;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const room = s.captions ? CAPTION_ROOM : 0;
      const availW = rect.width * 0.94;
      const availH = (rect.height - room) * 0.92;
      const P = s.perspective;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      if (s.layout.inward) {
        minX = -availW / 2;
        maxX = availW / 2;
        minY = -s.cardH / 2;
        maxY = s.cardH / 2;
      } else {
        const corners: Array<[number, number]> = [
          [-s.cardW / 2, -s.cardH / 2],
          [s.cardW / 2, -s.cardH / 2],
          [-s.cardW / 2, s.cardH / 2],
          [s.cardW / 2, s.cardH / 2],
        ];
        const limit = s.layout.window ? s.layout.window * s.step : 180;
        for (let a = -limit; a <= limit; a += limit / 24) {
          for (const [cx, cy] of corners) {
            let p: Vec3;
            if (s.axis === 'x') {
              p = rotY(rotX([cx, cy, s.radius], -a), s.tilt);
            } else if (s.layout.billboard) {
              const c = rotY([0, 0, s.radius], a);
              p = rotX([c[0] + cx, cy, c[2]], s.tilt);
            } else {
              p = rotX(rotY([cx, cy, s.radius], a), s.tilt);
            }
            p = [p[0], p[1], p[2] - s.radius];
            if (P > 0 && p[2] >= P * 0.95) continue;
            const k = P > 0 ? P / (P - p[2]) : 1;
            minX = Math.min(minX, p[0] * k);
            maxX = Math.max(maxX, p[0] * k);
            minY = Math.min(minY, p[1] * k);
            maxY = Math.max(maxY, p[1] * k);
          }
        }
      }

      const spanX = Math.max(maxX - minX, 1);
      const spanY = Math.max(maxY - minY, 1);
      const fit = Math.min(1, availW / spanX, availH / spanY);
      state.fit = fit;
      state.shift = -((minY + maxY) / 2) * fit - room / 2;
      state.drop =
        s.axis === 'x'
          ? (rect.width / fit) * 0.55 + s.cardW
          : (rect.height / fit) * 0.55 + s.cardH;

      stage.style.perspective = `${P}px`;
      stage.style.transform = `translate3d(0, ${state.shift}px, 0) scale(${fit})`;
    };
    measureRef.current = measure;

    const introCard = (elapsed: number, landing: number) => {
      if (!state.intro) {
        return { radiusScale: 1, lift: 0, scale: 1, tiltIn: 0, opacity: 1 };
      }
      const type = state.intro.type;
      const reach = Math.abs(wrapDeg(landing + state.angle));
      if (type === 'assemble') {
        const delay = (reach / 180) * 420;
        const p = easeOutQuart(clamp((elapsed - delay) / 1080, 0, 1));
        return { radiusScale: 1 + 0.6 * (1 - p), lift: 0, scale: 1, tiltIn: 0, opacity: 1 };
      }
      if (type === 'rise') {
        const delay = (reach / 180) * 380;
        const p = easeOutQuint(clamp((elapsed - delay) / 1020, 0, 1));
        return {
          radiusScale: 1 + 0.22 * (1 - p),
          lift: (1 - p) * (state.drop * 0.26),
          scale: 0.84 + 0.16 * p,
          tiltIn: (1 - p) * 14,
          opacity: clamp(p * 1.45, 0, 1),
        };
      }
      if (type === 'spin') {
        const p = easeOutQuart(clamp(elapsed / INTRO_DURATION.spin, 0, 1));
        return { radiusScale: 1 + 0.28 * (1 - p), lift: 0, scale: 1, tiltIn: 0, opacity: 1 };
      }
      return { radiusScale: 1, lift: 0, scale: 1, tiltIn: 0, opacity: 1 };
    };

    const advance = (s: typeof settingsRef.current, dt: number, now: number): boolean => {
      if (!state.introDone && readyRef.current) {
        if (!state.intro) {
          if (s.intro === 'none') state.introDone = true;
          else state.intro = { type: s.intro, start: now };
        }
        if (state.intro && now - state.intro.start >= INTRO_DURATION[state.intro.type]) {
          state.intro = null;
          state.introDone = true;
        }
      }

      const paused =
        (s.pauseOnHover && state.hover) || state.drag || now < state.holdUntil;
      const cruise =
        s.autoplay === 'drift' && !paused && !state.intro ? s.speed * state.dir : 0;
      let busy = Boolean(state.intro) || state.drag;

      if (state.drag || state.intro) {
        state.velocity = state.drag ? state.velocity : 0;
      } else if (state.target !== null) {
        let remaining = dt;
        const damping = 2 * Math.sqrt(SPRING_STIFFNESS);
        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 240);
          const accel =
            SPRING_STIFFNESS * (state.target - state.angle) - damping * state.velocity;
          state.velocity += accel * h;
          state.angle += state.velocity * h;
          remaining -= h;
        }
        if (
          Math.abs(state.target - state.angle) < 0.004 &&
          Math.abs(state.velocity) < 0.03
        ) {
          state.angle = state.target;
          state.velocity = 0;
          state.target = null;
        }
        busy = true;
      } else {
        const tau = 0.18 + s.momentum * 1.5;
        state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau));
        state.angle += state.velocity * dt;
        if (cruise === 0 && s.snap && Math.abs(state.velocity) < SETTLE_VELOCITY) {
          state.target = nearest(state.angle);
        }
        busy =
          busy ||
          cruise !== 0 ||
          Math.abs(state.velocity) > 0.01 ||
          state.target !== null;
      }

      if (s.autoplay === 'step' && !paused && !state.intro && state.introDone) {
        if (!state.stepAt) state.stepAt = now + s.interval * 1000;
        if (now >= state.stepAt) {
          state.target = (state.target ?? nearest(state.angle)) + s.step * state.dir;
          state.stepAt = now + s.interval * 1000;
        }
        busy = true;
      } else {
        state.stepAt = 0;
      }

      if (now < state.holdUntil) busy = true;

      const ease = 1 - Math.exp(-dt / 0.35);
      const aimYaw = state.pointer.inside ? state.pointer.x * s.parallax * 9 : 0;
      const aimPitch = state.pointer.inside ? -state.pointer.y * s.parallax * 6 : 0;
      state.yaw += (aimYaw - state.yaw) * ease;
      state.pitch += (aimPitch - state.pitch) * ease;
      if (Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01) {
        busy = true;
      }

      // Smooth per-card zoom for front-most hovered & selected cards
      // Hover scale is increased by 50% relative to previous hover scale (1.11 * 1.5 = 1.665)
      const scaleEase = s.reduced ? 1 : 1 - Math.exp(-dt / 0.16);
      const frontIndex =
        s.count > 0
          ? ((Math.round(-state.angle / s.step) % s.count) + s.count) % s.count || 0
          : -1;
      for (let i = 0; i < s.count; i++) {
        const currentScale = state.cardScales[i] ?? 1;
        const targetScale =
          !state.drag && state.hoveredIndex === i && i === frontIndex
            ? 1.665
            : state.selectedIndex === i
              ? 1.04
              : 1;
        const nextScale = currentScale + (targetScale - currentScale) * scaleEase;
        state.cardScales[i] = nextScale;
        if (Math.abs(targetScale - nextScale) > 0.001) {
          busy = true;
        }
      }

      return busy;
    };

    const render = (s: typeof settingsRef.current, now: number) => {
      const elapsed = state.intro ? now - state.intro.start : 0;
      const swell =
        1 + s.stretch * 0.12 * Math.min(1, Math.abs(state.velocity) / 420);
      let spinOffset = 0;
      if (state.intro?.type === 'spin') {
        const p = easeOutQuart(clamp(elapsed / INTRO_DURATION.spin, 0, 1));
        spinOffset = -300 * state.dir * (1 - p);
      } else if (state.intro?.type === 'assemble') {
        const p = easeOutQuart(clamp(elapsed / INTRO_DURATION.assemble, 0, 1));
        spinOffset = -32 * state.dir * (1 - p);
      } else if (state.intro?.type === 'rise') {
        const p = easeOutQuint(clamp(elapsed / INTRO_DURATION.rise, 0, 1));
        spinOffset = -24 * state.dir * (1 - p);
      }

      const angle = state.angle + spinOffset;
      const R = s.radius * swell;

      if (s.axis === 'x') {
        camera.style.transform = `translate3d(0, 0, ${-R}px) rotateY(${s.tilt + state.yaw}deg) rotateX(${state.pitch}deg)`;
        ring.style.transform = `rotateX(${-angle}deg)`;
      } else if (s.layout.inward) {
        camera.style.transform = `translate3d(0, 0, ${s.perspective - 1}px) rotateX(${s.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`;
        ring.style.transform = `rotateY(${angle}deg)`;
      } else {
        camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${s.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`;
        ring.style.transform = `rotateY(${angle}deg)`;
      }

      const frontIndex =
        s.count > 0
          ? ((Math.round(-angle / s.step) % s.count) + s.count) % s.count || 0
          : -1;

      if (state.hoveredIndex !== null && state.hoveredIndex !== frontIndex) {
        state.hoveredIndex = null;
        setHoveredIndex(null);
      }

      for (let index = 0; index < s.count; index++) {
        const card = cardRefs.current[index];
        if (!card) continue;

        const base = index * s.step;
        const world = wrapDeg(base + angle);
        const facing = Math.cos(world * DEG_TO_RAD);
        const isFront = index === frontIndex;
        const isHoveredFront = isFront && state.hoveredIndex === index;
        const mod = introCard(elapsed, base);
        const interactiveScale = state.cardScales[index] ?? 1;
        const zoomBoost = clamp((interactiveScale - 1) / 0.665, 0, 1);
        const r = R * mod.radiusScale + zoomBoost * 56;
        let transform: string;

        if (s.axis === 'x') {
          transform = `rotateX(${-base}deg) translateZ(${r}px)`;
        } else if (s.layout.inward) {
          transform = `rotateY(${base}deg) translateZ(${-r}px)`;
        } else {
          transform = `rotateY(${base}deg) translateZ(${r}px)`;
          if (s.layout.billboard) transform += ` rotateY(${-(base + angle)}deg)`;
        }
        if (mod.lift) {
          transform +=
            s.axis === 'x' ? ` translateX(${mod.lift}px)` : ` translateY(${mod.lift}px)`;
        }
        if (mod.tiltIn) {
          transform += ` rotateX(${mod.tiltIn.toFixed(2)}deg)`;
        }
        const finalScale = mod.scale * interactiveScale;
        if (Math.abs(finalScale - 1) > 0.0005) {
          transform += ` scale(${finalScale.toFixed(4)})`;
        }
        card.style.transform = transform;
        card.style.opacity = mod.opacity < 0.999 ? mod.opacity.toFixed(3) : '';
        card.style.zIndex = isHoveredFront
          ? '120'
          : isFront
            ? '100'
            : String(Math.max(1, Math.round((facing + 1) * 40)));
        if (facing <= 0.15 && !isFront) {
          card.style.pointerEvents = 'none';
          card.setAttribute('data-rear', 'true');
        } else {
          card.style.pointerEvents = 'auto';
          card.removeAttribute('data-rear');
        }

        if (s.layout.inward) {
          card.style.visibility = Math.abs(world) > 86 ? 'hidden' : '';
        }
        const fade = s.depthFade * Math.pow((1 - facing) / 2, 1.25);
        card.style.setProperty('--cc-depth', fade.toFixed(3));
      }

      if (s.count > 0) {
        const index =
          ((Math.round(-state.angle / s.step) % s.count) + s.count) % s.count || 0;
        if (index !== activeRef.current) {
          activeRef.current = index;
          setActive(index);
          onChangeRef.current?.(index);
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60;
      state.last = now;
      const busy = advance(s, dt, now);
      render(s, now);
      if (busy && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else {
        state.last = 0;
      }
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      }
    };
    wakeRef.current = wake;

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        state.last = 0;
      } else {
        wake();
      }
    };

    const resize = new ResizeObserver(() => {
      measure();
      wake();
    });
    resize.observe(root);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        state.last = 0;
      }
    });
    io.observe(root);

    const onWheel = (event: WheelEvent) => {
      const s = settingsRef.current;
      if (!s.draggable) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : 0;
      if (!delta) return;
      event.preventDefault();
      const perPixel = 180 / (Math.PI * s.radius * state.fit);
      state.target = null;
      state.angle -= delta * perPixel * (s.layout.inward ? -1 : 1);
      state.velocity = -delta * perPixel * (s.layout.inward ? -1 : 1) * 30;
      state.holdUntil = performance.now() + 1600;
      window.clearTimeout(state.wheelTimer);
      state.wheelTimer = window.setTimeout(() => {
        if (settingsRef.current.snap) {
          state.target = nearest(state.angle + state.velocity * 0.12);
        }
        wake();
      }, 140);
      wake();
    };

    root.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('visibilitychange', onVisibility);

    measure();
    render(settingsRef.current, performance.now());
    wake();

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      window.clearTimeout(state.wheelTimer);
      root.removeEventListener('wheel', onWheel);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useLayoutEffect(() => {
    measureRef.current();
    wakeRef.current();
  }, [radius, cardW, cardH, tiltValue, resolvedPerspective, preset, captions, count]);

  useEffect(() => {
    wakeRef.current();
  });

  const focusIndex = useCallback((index: number) => {
    const state = stateRef.current;
    const s = settingsRef.current;
    let target = -index * s.step;
    target += 360 * Math.round((state.angle - target) / 360);
    state.target = target;
    state.holdUntil = performance.now() + 2800;
    wakeRef.current();
  }, []);

  const stepBy = useCallback((delta: number) => {
    const state = stateRef.current;
    const s = settingsRef.current;
    const base = state.target ?? Math.round(state.angle / s.step) * s.step;
    state.target = base - delta * s.step * (s.layout.inward ? -1 : 1);
    state.holdUntil = performance.now() + 2800;
    wakeRef.current();
  }, []);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const pointer = stateRef.current.pointer;
    pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    state.suppressClick = false;
    if (!draggable || event.button !== 0) return;
    state.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      angle: state.angle,
      moved: false,
      origin: 0,
      samples: [{ time: performance.now(), angle: state.angle }],
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    if (event.pointerType === 'mouse') {
      state.pointer.inside = true;
      updatePointer(event);
    }
    const press = state.press;
    if (!press || press.id !== event.pointerId) {
      wakeRef.current();
      return;
    }

    const s = settingsRef.current;
    const delta = s.axis === 'x' ? event.clientY - press.y : event.clientX - press.x;
    const cross = s.axis === 'x' ? event.clientX - press.x : event.clientY - press.y;

    if (!press.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return;
      if (Math.abs(cross) > Math.abs(delta) * 1.2 && event.pointerType !== 'mouse') {
        state.press = null;
        return;
      }
      press.moved = true;
      press.origin = delta;
      state.drag = true;
      state.target = null;
      state.velocity = 0;
      setDragging(true);
      try {
        rootRef.current?.setPointerCapture(event.pointerId);
      } catch {
        // Ignore pointer capture errors on synthetic events
      }
    }

    const perPixel = 180 / (Math.PI * s.radius * state.fit);
    state.angle =
      press.angle + (delta - press.origin) * perPixel * (s.layout.inward ? -1 : 1);
    const now = performance.now();
    press.samples.push({ time: now, angle: state.angle });
    while (press.samples.length > 2 && now - press.samples[0].time > 110) {
      press.samples.shift();
    }
    wakeRef.current();
  };

  const releasePointer = (event: PointerEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    const press = state.press;
    if (!press || press.id !== event.pointerId) return;
    state.press = null;
    if (!press.moved) return;

    state.drag = false;
    setDragging(false);
    state.suppressClick = true;

    const s = settingsRef.current;
    const first = press.samples[0];
    const last = press.samples[press.samples.length - 1];
    const span = (last.time - first.time) / 1000;
    const velocity =
      span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0;
    state.velocity = velocity;
    if (Math.abs(velocity) > 60) state.dir = Math.sign(velocity);

    const coasting =
      s.autoplay === 'drift' &&
      !(s.pauseOnHover && state.hover && event.pointerType === 'mouse');

    if (s.snap && !coasting) {
      const tau = 0.18 + s.momentum * 1.5;
      state.target = Math.round((state.angle + velocity * tau * 0.55) / s.step) * s.step;
    }
    wakeRef.current();
  };

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    stateRef.current.hover = true;
    wakeRef.current();
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    if (event.pointerType === 'mouse') {
      state.hover = false;
      state.pointer.inside = false;
      state.hoveredIndex = null;
      setHoveredIndex(null);
    }
    wakeRef.current();
  };

  const handleCardEnter = (index: number) => {
    const state = stateRef.current;
    const s = settingsRef.current;
    const frontIndex =
      s.count > 0
        ? ((Math.round(-state.angle / s.step) % s.count) + s.count) % s.count || 0
        : -1;
    if (index !== frontIndex || state.drag) return;
    state.hoveredIndex = index;
    setHoveredIndex(index);
    wakeRef.current();
  };

  const handleCardLeave = (index: number) => {
    if (stateRef.current.hoveredIndex === index) {
      stateRef.current.hoveredIndex = null;
      setHoveredIndex(null);
      wakeRef.current();
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const state = stateRef.current;
    if (state.suppressClick) {
      state.suppressClick = false;
      return;
    }
    const target = event.target as HTMLElement | null;
    const card = target?.closest?.('[data-cc-index]') as HTMLElement | null;
    if (!card) return;
    const index = Number(card.getAttribute('data-cc-index'));
    if (Number.isNaN(index) || !items[index]) return;
    setClickedIndex(index);
    state.selectedIndex = index;
    if (focusOnClick) focusIndex(index);
    onItemClick?.(items[index], index, card);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const forward = axis === 'x' ? 'ArrowDown' : 'ArrowRight';
    const backward = axis === 'x' ? 'ArrowUp' : 'ArrowLeft';
    if (event.key === forward) stepBy(1);
    else if (event.key === backward) stepBy(-1);
    else if (event.key === 'Home') focusIndex(0);
    else if (event.key === 'End') focusIndex(count - 1);
    else if (event.key === 'Enter' || event.key === ' ') {
      const item = items[activeRef.current];
      if (item) onItemClick?.(item, activeRef.current, cardRefs.current[activeRef.current]);
    } else return;
    event.preventDefault();
  };

  const current = items[active] ?? items[0];
  const label = current ? current.title || current.alt || `Bank ${active + 1}` : '';

  const renderTile = (item: T, tile: TileSpec, back: boolean) => {
    const strip = back ? tile.total - 1 - tile.index : tile.index;
    const first = strip === 0;
    const last = strip === tile.total - 1;
    const r = 'var(--cc-radius)';
    const frameRadius =
      axis === 'x'
        ? `${first ? r : 0} ${first ? r : 0} ${last ? r : 0} ${last ? r : 0}`
        : `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`;
    const offset = back ? along - tile.end : tile.start;
    const size = tile.size;
    const box: CSSProperties =
      axis === 'x'
        ? { left: -cardW / 2, top: -size / 2, width: cardW, height: size }
        : { left: -size / 2, top: -cardH / 2, width: size, height: cardH };
    const photoStyle: CSSProperties =
      axis === 'x'
        ? { left: 0, top: -offset, width: cardW, height: cardH }
        : { left: -offset, top: 0, width: cardW, height: cardH };
    const flip = axis === 'x' ? ' rotateX(180deg)' : ' rotateY(180deg)';

    return (
      <div
        key={`${back ? 'b' : 'f'}${tile.index}`}
        className="circular-carousel__tile"
        style={{ ...box, transform: tile.move + (back ? flip : '') }}
        aria-hidden="true"
      >
        <div
          className="circular-carousel__frame"
          style={{ height: axis === 'x' ? size : cardH, borderRadius: frameRadius }}
        >
          <img
            className="circular-carousel__photo"
            src={item.src}
            alt=""
            draggable={false}
            decoding="async"
            style={photoStyle}
          />
          {back && <div className="circular-carousel__inner" />}
          <div className="circular-carousel__shade" />
        </div>
      </div>
    );
  };

  const rootCssVars = {
    ...style,
    '--cc-fade': fadeColor,
    '--cc-radius': `${Math.max(0, cornerRadius)}px`,
    '--cc-inner': (1 - clamp(innerShade, 0, 1)).toFixed(3),
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`circular-carousel ${className}`.trim()}
      style={rootCssVars}
      role="region"
      aria-roledescription="carousel"
      aria-label="Bank selection carousel"
      tabIndex={0}
      data-axis={axis}
      data-shape={shape}
      data-ready={ready ? '' : undefined}
      data-draggable={draggable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div className="circular-carousel__view">
        <div ref={stageRef} className="circular-carousel__stage">
          <div ref={cameraRef} className="circular-carousel__camera">
            <div ref={ringRef} className="circular-carousel__ring">
              {items.map((item, index) => {
                const isSelected = effectiveSelectedIndex === index;
                const isHovered = isFrontHovered(index);
                return (
                  <div
                    key={item.id ?? index}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className="circular-carousel__card"
                    data-cc-index={index}
                    data-selected={isSelected ? 'true' : undefined}
                    data-hovered={isHovered ? 'true' : undefined}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${item.title || item.alt || `Bank ${index + 1}`}, ${index + 1} of ${count}`}
                    onPointerEnter={() => handleCardEnter(index)}
                    onPointerLeave={() => handleCardLeave(index)}
                  >
                    {tiles.map((tile) => renderTile(item, tile, false))}
                    <span
                      className={`circular-carousel__selected-label${isHovered ? ' is-visible' : ''}`}
                      style={{
                        top: cardH / 2 - 20,
                        left: -cardW / 2 + 17,
                        width: cardW - 34,
                      }}
                      aria-hidden={!isHovered}
                    >
                      SELECTED BANK
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {captions && current && (
        <div className="circular-carousel__caption" aria-hidden="true">
          <span key={active} className="circular-carousel__title">
            {current.title || current.alt}
            {current.subtitle && (
              <span className="circular-carousel__subtitle">{current.subtitle}</span>
            )}
          </span>
          <span className="circular-carousel__count">
            <Digits value={active + 1} />
            <span className="circular-carousel__slash">/</span>
            <span>{String(count).padStart(2, '0')}</span>
          </span>
        </div>
      )}
      <div className="circular-carousel__live" aria-live="polite" aria-atomic="true">
        {`${label}, ${active + 1} of ${count}`}
      </div>
    </div>
  );
}

export default CircularCarousel;
