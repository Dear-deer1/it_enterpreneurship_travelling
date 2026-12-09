import { useEffect, useRef } from 'react';
import createGlobe from 'cobe';
import { canUseWebGL } from './canUseWebGL';
import { GLOBE_ARCS, GLOBE_CITIES } from './places';

/** Light dotted globe (cobe, about 5 KB) used as a calm background. Drag to rotate. */
export function CobeBackground({ className = '' }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !canUseWebGL()) return;
    let phi = 4.2; let drag = 0; let last: number | null = null; let raf = 0;
    const size = () => Math.max(1, Math.min(cv.parentElement?.clientWidth ?? 400, 640));
    const g = createGlobe(cv, {
      width: size() * 2, height: size() * 2, devicePixelRatio: 2, phi, theta: 0.3, dark: 1, diffuse: 1.2, mapSamples: 16000, mapBrightness: 9,
      baseColor: [0.2, 0.17, 0.28], markerColor: [0.77, 1, 0.06], glowColor: [0.25, 0.1, 0.4],
      markers: GLOBE_CITIES.map((c) => ({ location: [c.lat, c.lng] as [number, number], size: 0.05 })),
      arcs: GLOBE_ARCS.map((a) => ({ from: a.from, to: a.to })), arcColor: [0.77, 1, 0.06], arcWidth: 0.4, arcHeight: 0.12,
    });
    const tick = () => { if (last === null) phi += 0.004; g.update({ phi: phi + drag, width: size() * 2, height: size() * 2 }); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const down = (e: PointerEvent) => { last = e.clientX; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (last !== null) { drag += (e.clientX - last) / 120; last = e.clientX; } };
    const up = () => { last = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(raf); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); g.destroy(); };
  }, []);
  return <canvas ref={canvas} className={`globe-cobe ${className}`} aria-hidden="true" />;
}
