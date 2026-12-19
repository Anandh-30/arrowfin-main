import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import arrowFinAfOnly from '@/assets/arrow-fin-af-only.png';
import arrowFinArrowOnly from '@/assets/arrow-fin-arrow-only.png';
import arrowFinLogo from '@/assets/arrow-fin-logo.png';

interface ArrowFinIntroLogoProps {
  fadingOut?: boolean;
}

type Point = [number, number];
type CubicBezier = [Point, Point, Point, Point];

// Matched cubic Bezier frames: unmistakable crisp Tick (✓) -> fluid sweep -> exact pixel-aligned arrow-fin-arrow-only.png shaft
const LEFT_FRAMES: CubicBezier[] = [
  [[278, 564], [330, 612], [384, 660], [438, 708]],
  [[266, 598], [336, 632], [408, 656], [482, 676]],
  [[254, 634], [342, 648], [432, 648], [524, 636]],
  [[242, 666], [350, 658], [462, 636], [574, 602]],
  [[232, 690], [358, 662], [492, 624], [620, 573]],
];

const RIGHT_FRAMES: CubicBezier[] = [
  [[438, 708], [528, 628], [618, 548], [708, 468]],
  [[482, 676], [576, 606], [674, 532], [774, 452]],
  [[524, 636], [630, 580], [738, 506], [844, 422]],
  [[574, 602], [692, 546], [806, 468], [912, 386]],
  [[620, 573], [742, 524], [858, 450], [968, 358]],
];

// Measured centerline coordinates matching arrow-fin-arrow-only.png (1536x1024)
const ARROWHEAD_APEX: Point = [1022, 314];
const ARROWHEAD_LEFT_WING: Point = [842, 354];
const ARROWHEAD_RIGHT_WING: Point = [956, 480];

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function progressBetween(nowSec: number, start: number, end: number): number {
  return clamp01((nowSec - start) / (end - start));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function solveCubicBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  let lo = 0;
  let hi = 1;
  let t = x;
  for (let i = 0; i < 12; i++) {
    const inv = 1 - t;
    const bx = 3 * inv * inv * t * x1 + 3 * inv * t * t * x2 + t * t * t;
    if (Math.abs(bx - x) < 1e-4) break;
    if (bx < x) lo = t;
    else hi = t;
    t = 0.5 * (lo + hi);
  }
  const inv = 1 - t;
  return 3 * inv * inv * t * y1 + 3 * inv * t * t * y2 + t * t * t;
}

const easeOutPremium = (t: number) => solveCubicBezier(0.22, 1, 0.36, 1, clamp01(t));
const easeInOutPremium = (t: number) => solveCubicBezier(0.45, 0, 0.2, 1, clamp01(t));
const easeMorph = (t: number) => solveCubicBezier(0.32, 0.0, 0.14, 1.0, clamp01(t));

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function samplePoint(frames: CubicBezier[], pointIndex: number, progress: number): Point {
  const t = clamp01(progress);
  const segments = frames.length - 1;
  const scaled = t * segments;
  const i = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - i;

  const p0 = frames[Math.max(0, i - 1)][pointIndex];
  const p1 = frames[i][pointIndex];
  const p2 = frames[i + 1][pointIndex];
  const p3 = frames[Math.min(segments, i + 2)][pointIndex];

  return [
    catmullRom(p0[0], p1[0], p2[0], p3[0], localT),
    catmullRom(p0[1], p1[1], p2[1], p3[1], localT),
  ];
}

function sampleCubic(frames: CubicBezier[], progress: number): CubicBezier {
  return [
    samplePoint(frames, 0, progress),
    samplePoint(frames, 1, progress),
    samplePoint(frames, 2, progress),
    samplePoint(frames, 3, progress),
  ];
}

function toPathD([p0, p1, p2, p3]: CubicBezier): string {
  return `M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} C ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} ${p3[0].toFixed(2)} ${p3[1].toFixed(2)}`;
}

function evalCubicPoint([p0, p1, p2, p3]: CubicBezier, t: number): Point {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

export function ArrowFinIntroLogo({ fadingOut = false }: ArrowFinIntroLogoProps) {
  const svgArrowLayerRef = useRef<SVGSVGElement | null>(null);
  const arrowGroupRef = useRef<SVGGElement | null>(null);
  const motionBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);

  const leftPathRef = useRef<SVGPathElement | null>(null);
  const rightPathRef = useRef<SVGPathElement | null>(null);
  const headPathRef = useRef<SVGPathElement | null>(null);

  const glowGroupRef = useRef<SVGGElement | null>(null);
  const glowLeftRef = useRef<SVGPathElement | null>(null);
  const glowRightRef = useRef<SVGPathElement | null>(null);
  const glowHeadRef = useRef<SVGPathElement | null>(null);

  const trail1GroupRef = useRef<SVGGElement | null>(null);
  const trail1LeftRef = useRef<SVGPathElement | null>(null);
  const trail1RightRef = useRef<SVGPathElement | null>(null);

  const trail2GroupRef = useRef<SVGGElement | null>(null);
  const trail2LeftRef = useRef<SVGPathElement | null>(null);
  const trail2RightRef = useRef<SVGPathElement | null>(null);

  const trail3GroupRef = useRef<SVGGElement | null>(null);
  const trail3LeftRef = useRef<SVGPathElement | null>(null);
  const trail3RightRef = useRef<SVGPathElement | null>(null);

  const travelStreakRef = useRef<SVGGElement | null>(null);
  const tipSparkRef = useRef<SVGCircleElement | null>(null);
  const tipHaloRef = useRef<SVGCircleElement | null>(null);

  const afMonogramRef = useRef<HTMLImageElement | null>(null);
  const officialArrowRef = useRef<HTMLImageElement | null>(null);
  const completeLogoRef = useRef<HTMLImageElement | null>(null);
  const finalAuraRef = useRef<HTMLDivElement | null>(null);
  const finalSheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyFrame = (elapsed: number) => {
      // STAGE 1 (0.00s - 0.56s): Empty screen -> Crisp Tick (✓) stroke reveal
      const leftDraw = easeOutPremium(progressBetween(elapsed, 0.0, 0.25));
      const rightDraw = easeOutPremium(progressBetween(elapsed, 0.18, 0.56));

      // Micro-hold (0.56s - 0.68s) so the completed Tick registers clearly
      // STAGE 2 (0.68s - 1.56s): Continuous Tick -> Arrow morph
      const morphT = easeMorph(progressBetween(elapsed, 0.68, 1.56));
      // Arrowhead extends from shaft tip and blooms into sharp symmetric wings
      const headT = easeOutPremium(progressBetween(elapsed, 1.26, 1.66));

      // STAGE 3 (1.66s - 2.30s): Arrow travels forward along its heading with subtle directional blur
      // STAGE 4 (2.08s - 2.90s): Arrow glides directly into AF monogram cutout & merges seamlessly
      const travelT = easeInOutPremium(progressBetween(elapsed, 1.66, 2.86));
      const blurEnvelope = Math.sin(progressBetween(elapsed, 1.7, 2.52) * Math.PI);

      // Compute primary morphed Bezier paths
      const leftD = toPathD(sampleCubic(LEFT_FRAMES, morphT));
      const rightD = toPathD(sampleCubic(RIGHT_FRAMES, morphT));

      // Seamless live arrowhead blooming directly from the extending shaft tip
      const liveTip = samplePoint(RIGHT_FRAMES, 3, morphT);
      const apexX = lerp(liveTip[0], ARROWHEAD_APEX[0], Math.min(1, headT * 1.14));
      const apexY = lerp(liveTip[1], ARROWHEAD_APEX[1], Math.min(1, headT * 1.14));
      const wingT = clamp01((headT - 0.08) / 0.92);
      const lx = lerp(apexX, ARROWHEAD_LEFT_WING[0], wingT);
      const ly = lerp(apexY, ARROWHEAD_LEFT_WING[1], wingT);
      const rx = lerp(apexX, ARROWHEAD_RIGHT_WING[0], wingT);
      const ry = lerp(apexY, ARROWHEAD_RIGHT_WING[1], wingT);
      const headD = `M ${lx.toFixed(2)} ${ly.toFixed(2)} L ${apexX.toFixed(2)} ${apexY.toFixed(2)} L ${rx.toFixed(2)} ${ry.toFixed(2)}`;
      const headOpacity = clamp01(headT / 0.14);

      // Cross-dissolve from SVG vector arrow -> real beveled arrow-fin-arrow-only.png -> complete arrow-fin-logo.png
      const svgToOfficial = easeInOutPremium(progressBetween(elapsed, 2.7, 3.0));
      const afReveal = easeOutPremium(progressBetween(elapsed, 2.08, 2.58));
      const completeReveal = easeInOutPremium(progressBetween(elapsed, 2.94, 3.24));

      // SVG primary stroke paths
      if (leftPathRef.current) {
        leftPathRef.current.setAttribute('d', leftD);
        leftPathRef.current.setAttribute('stroke-dashoffset', (1 - leftDraw).toFixed(4));
        leftPathRef.current.setAttribute('opacity', leftDraw > 0.001 ? '1' : '0');
      }
      if (rightPathRef.current) {
        rightPathRef.current.setAttribute('d', rightD);
        rightPathRef.current.setAttribute('stroke-dashoffset', (1 - rightDraw).toFixed(4));
        rightPathRef.current.setAttribute('opacity', rightDraw > 0.001 ? '1' : '0');
      }
      if (headPathRef.current) {
        headPathRef.current.setAttribute('d', headD);
        headPathRef.current.setAttribute('opacity', headOpacity.toFixed(3));
      }

      // Soft ambient glow behind the active stroke
      const glowMorph = Math.sin(morphT * Math.PI) * 0.42;
      const glowTravel = blurEnvelope * 0.24;
      const glowOpacity = Math.min(0.66, 0.08 + rightDraw * 0.14 + glowMorph + glowTravel);
      if (glowGroupRef.current) {
        glowGroupRef.current.setAttribute('opacity', glowOpacity.toFixed(3));
      }
      if (glowLeftRef.current) {
        glowLeftRef.current.setAttribute('d', leftD);
        glowLeftRef.current.setAttribute('stroke-dashoffset', (1 - leftDraw).toFixed(4));
        glowLeftRef.current.setAttribute('opacity', leftDraw > 0.001 ? '1' : '0');
      }
      if (glowRightRef.current) {
        glowRightRef.current.setAttribute('d', rightD);
        glowRightRef.current.setAttribute('stroke-dashoffset', (1 - rightDraw).toFixed(4));
        glowRightRef.current.setAttribute('opacity', rightDraw > 0.001 ? '1' : '0');
      }
      if (glowHeadRef.current) {
        glowHeadRef.current.setAttribute('d', headD);
        glowHeadRef.current.setAttribute('opacity', headOpacity.toFixed(3));
      }

      // 3 tapered motion trails strictly during the Tick -> Arrow morph
      const trailEnvelope = Math.sin(morphT * Math.PI);
      const trailConfigs = [
        { lag: 0.07, peak: 0.4, group: trail1GroupRef, left: trail1LeftRef, right: trail1RightRef },
        { lag: 0.145, peak: 0.22, group: trail2GroupRef, left: trail2LeftRef, right: trail2RightRef },
        { lag: 0.22, peak: 0.11, group: trail3GroupRef, left: trail3LeftRef, right: trail3RightRef },
      ];
      for (const tc of trailConfigs) {
        const tm = clamp01(morphT - tc.lag);
        const opacity = morphT <= 0.005 || morphT >= 0.998 ? 0 : trailEnvelope * tc.peak;
        if (tc.group.current) tc.group.current.setAttribute('opacity', opacity.toFixed(3));
        if (opacity > 0.001) {
          if (tc.left.current) tc.left.current.setAttribute('d', toPathD(sampleCubic(LEFT_FRAMES, tm)));
          if (tc.right.current) tc.right.current.setAttribute('d', toPathD(sampleCubic(RIGHT_FRAMES, tm)));
        }
      }

      // Directional motion blur + ghost speed streak during Stage 3 Arrow Travel
      if (motionBlurRef.current) {
        const bx = blurEnvelope * 5.2;
        const by = blurEnvelope * 2.6;
        motionBlurRef.current.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`);
      }
      if (travelStreakRef.current) {
        travelStreakRef.current.setAttribute('opacity', (blurEnvelope * 0.34).toFixed(3));
      }

      // Travel path from slightly down-left resting position straight into exact AF cutout (0, 0, scale 1)
      const tx = lerp(-188, 0, travelT);
      const ty = lerp(126, 0, travelT);
      const ts = lerp(0.84, 1, travelT);
      if (arrowGroupRef.current) {
        arrowGroupRef.current.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) translate(620 520) scale(${ts.toFixed(4)}) translate(-620 -520)`
        );
      }

      // Fade SVG arrow smoothly into the genuine official beveled arrow asset
      if (svgArrowLayerRef.current) {
        const svgOpacity = 1 - svgToOfficial;
        svgArrowLayerRef.current.style.opacity = svgOpacity.toFixed(3);
      }

      // Leading luminous tip spark guiding draw -> morph -> apex lock
      if (tipSparkRef.current) {
        let sx: number;
        let sy: number;
        let sOp = 0;

        if (leftDraw < 0.999) {
          [sx, sy] = evalCubicPoint(LEFT_FRAMES[0], leftDraw);
          sOp = clamp01(leftDraw / 0.14) * 0.88;
        } else if (rightDraw < 0.999) {
          [sx, sy] = evalCubicPoint(RIGHT_FRAMES[0], rightDraw);
          sOp = 0.92;
        } else {
          sx = apexX;
          sy = apexY;
          sOp = headT < 1 ? 0.92 * (1 - clamp01((headT - 0.55) / 0.45)) : blurEnvelope * 0.55;
        }

        tipSparkRef.current.setAttribute('cx', sx.toFixed(2));
        tipSparkRef.current.setAttribute('cy', sy.toFixed(2));
        tipSparkRef.current.setAttribute('opacity', sOp.toFixed(3));
      }

      // Subtle apex lock halo right as arrow integrates into AF
      if (tipHaloRef.current) {
        const flareT = progressBetween(elapsed, 2.74, 3.38);
        const flareOpacity = flareT <= 0 || flareT >= 1 ? 0 : Math.sin(flareT * Math.PI) * 0.65;
        const flareRadius = lerp(22, 110, easeOutPremium(flareT));
        tipHaloRef.current.setAttribute('r', flareRadius.toFixed(1));
        tipHaloRef.current.setAttribute('opacity', flareOpacity.toFixed(3));
      }

      // Stage 4: Genuine AF monogram reveals smoothly as arrow travels toward it
      if (afMonogramRef.current) {
        const afScale = lerp(0.96, 1, afReveal);
        const afOp = afReveal * (1 - completeReveal);
        afMonogramRef.current.style.opacity = afOp.toFixed(3);
        afMonogramRef.current.style.transform = `scale(${afScale.toFixed(4)})`;
      }

      // Genuine official beveled arrow locks directly in place during the merge
      if (officialArrowRef.current) {
        const oaOp = svgToOfficial * (1 - completeReveal);
        officialArrowRef.current.style.opacity = oaOp.toFixed(3);
      }

      // Stage 5: Complete official AF logo (arrow-fin-logo.png) reveals with subtle premium glow & sheen
      if (completeLogoRef.current) {
        const settleT = progressBetween(elapsed, 2.94, 3.78);
        const settlePulse = settleT <= 0 || settleT >= 1 ? 0 : Math.sin(settleT * Math.PI) * 0.018;
        completeLogoRef.current.style.opacity = completeReveal.toFixed(3);
        completeLogoRef.current.style.transform = `scale(${(1 + settlePulse).toFixed(4)})`;
      }

      if (finalAuraRef.current) {
        const auraIn = easeOutPremium(progressBetween(elapsed, 2.86, 3.35));
        const auraSettle = 1 - progressBetween(elapsed, 3.35, 4.05) * 0.55;
        finalAuraRef.current.style.opacity = (auraIn * auraSettle * 0.85).toFixed(3);
        finalAuraRef.current.style.transform = `scale(${lerp(0.86, 1.08, auraIn).toFixed(4)})`;
      }

      if (finalSheenRef.current) {
        const sheenT = easeInOutPremium(progressBetween(elapsed, 3.04, 3.72));
        const sheenOp = sheenT <= 0 || sheenT >= 1 ? 0 : Math.sin(sheenT * Math.PI) * 0.82;
        finalSheenRef.current.style.opacity = sheenOp.toFixed(3);
        finalSheenRef.current.style.transform = `translate3d(${lerp(-115, 115, sheenT).toFixed(1)}%, 0, 0) skewX(-22deg)`;
      }
    };

    if (prefersReduced) {
      applyFrame(4.1);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    applyFrame(0);

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      applyFrame(elapsed);
      if (elapsed < 4.1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <motion.div
      className="af-intro-stage"
      style={
        fadingOut
          ? { position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }
          : undefined
      }
      initial={{ opacity: 0, scale: 0.96, filter: 'blur(0px)' }}
      animate={
        fadingOut
          ? {
              opacity: 0,
              scale: 1.14,
              y: -10,
              filter: 'blur(14px)',
            }
          : {
              opacity: 1,
              scale: 1,
              y: 0,
              filter: 'blur(0px)',
            }
      }
      transition={
        fadingOut
          ? { duration: 0.68, ease: [0.32, 0, 0.16, 1] }
          : { duration: 0.35, ease: 'easeOut' }
      }
    >
      <div
        className="af-intro-canvas"
        role="img"
        aria-label="ARROW FIN logo animation"
      >
        {/* Subtle premium glow blooming behind the completed AF logo */}
        <div
          ref={finalAuraRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-10% -8%',
            borderRadius: '999px',
            background:
              'radial-gradient(ellipse 62% 52% at 52% 46%, rgba(255, 201, 40, 0.36) 0%, rgba(164, 206, 255, 0.24) 45%, transparent 76%)',
            filter: 'blur(26px)',
            opacity: 0,
            pointerEvents: 'none',
          }}
        />

        {/* Stage 4: Actual existing AF monogram with open arrow channel */}
        <img
          ref={afMonogramRef}
          src={arrowFinAfOnly}
          alt=""
          aria-hidden="true"
          className="af-intro-layer"
          style={{ opacity: 0, transform: 'scale(0.96)' }}
        />

        {/* Stage 4 merge target: Actual existing beveled brand arrow aligned identically */}
        <img
          ref={officialArrowRef}
          src={arrowFinArrowOnly}
          alt=""
          aria-hidden="true"
          className="af-intro-layer af-intro-layer--arrow"
          style={{ opacity: 0 }}
        />

        {/* Stage 5: Complete official ARROW FIN logo reveal */}
        <img
          ref={completeLogoRef}
          src={arrowFinLogo}
          alt=""
          aria-hidden="true"
          className="af-intro-layer"
          style={{ opacity: 0 }}
        />

        {/* Subtle finishing light sweep clipped cleanly over the revealed logo area */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            mixBlendMode: 'screen',
          }}
        >
          <div
            ref={finalSheenRef}
            style={{
              position: 'absolute',
              top: '-10%',
              bottom: '-10%',
              left: '26%',
              width: '28%',
              background:
                'linear-gradient(90deg, rgba(255,248,214,0) 0%, rgba(255,248,214,0.68) 50%, rgba(255,248,214,0) 100%)',
              opacity: 0,
              transform: 'translate3d(-115%, 0, 0) skewX(-22deg)',
            }}
          />
        </div>

        {/* Stages 1, 2, 3 & 4: Tick draws -> Morphs to Arrow -> Travels forward with directional blur -> Enters AF */}
        <svg
          ref={svgArrowLayerRef}
          viewBox="0 0 1536 1024"
          fill="none"
          className="af-intro-layer af-intro-layer--arrow"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="afGoldStroke" x1="232" y1="690" x2="1022" y2="314" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDB501" />
              <stop offset="100%" stopColor="#FFC928" />
            </linearGradient>

            <radialGradient id="afTipSpark">
              <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.98" />
              <stop offset="36%" stopColor="#FFD24C" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FDB501" stopOpacity="0" />
            </radialGradient>

            <filter id="afArrowGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="22" />
            </filter>

            <filter id="afTravelBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur ref={motionBlurRef} stdDeviation="0 0" />
            </filter>
          </defs>

          <g
            ref={arrowGroupRef}
            transform="translate(-188 126) translate(620 520) scale(0.84) translate(-620 -520)"
          >
            {/* Soft ambient gold glow behind transforming / travelling arrow */}
            <g ref={glowGroupRef} filter="url(#afArrowGlow)" opacity="0">
              <path
                ref={glowLeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="56"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={glowRightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="56"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={glowHeadRef}
                d="M 708 468 L 708 468 L 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="52"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />
            </g>

            {/* Tapered motion trails fanning smoothly behind the Tick -> Arrow morph */}
            <g ref={trail3GroupRef} opacity="0">
              <path
                ref={trail3LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail3RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            <g ref={trail2GroupRef} opacity="0">
              <path
                ref={trail2LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail2RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            <g ref={trail1GroupRef} opacity="0">
              <path
                ref={trail1LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail1RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Subtle trailing speed-streak ghost during Stage 3 forward travel */}
            <g ref={travelStreakRef} transform="translate(-32 21)" filter="url(#afTravelBlur)" opacity="0">
              <path
                d="M 232 690 C 358 662 492 624 620 573"
                stroke="url(#afGoldStroke)"
                strokeWidth="40"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 620 573 C 742 524 858 450 968 358"
                stroke="url(#afGoldStroke)"
                strokeWidth="40"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Primary Tick -> Arrow vector with subtle directional travel blur */}
            <g filter="url(#afTravelBlur)">
              <path
                ref={leftPathRef}
                d="M 278 564 C 330 612 384 660 438 708"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="50"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={rightPathRef}
                d="M 438 708 C 528 628 618 548 708 468"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="50"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={headPathRef}
                d="M 708 468 L 708 468 L 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="46"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />
            </g>

            {/* Apex integration halo flare when arrow locks into AF */}
            <circle
              ref={tipHaloRef}
              cx="1022"
              cy="314"
              r="22"
              fill="url(#afTipSpark)"
              opacity="0"
            />

            {/* Luminous leading tip accent guiding draw -> morph -> travel */}
            <circle
              ref={tipSparkRef}
              cx="278"
              cy="564"
              r="38"
              fill="url(#afTipSpark)"
              opacity="0"
            />
          </g>
        </svg>
      </div>
    </motion.div>
  );
}
