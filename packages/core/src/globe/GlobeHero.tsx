import { useEffect, useRef } from 'react';
import { canUseWebGL } from './canUseWebGL';
import { GLOBE_ARCS, GLOBE_CITIES } from './places';

/**
 * Full 3D globe (globe.gl / three.js): night-earth texture, lime atmosphere, city pins and arcs, slow auto-rotation.
 * The library is loaded on demand, so it does not weigh on the first screens. Without WebGL nothing is drawn and the
 * parent's own background stays visible.
 */
export function GlobeHero({ textureUrl = 'globe/earth-night.jpg', className = '' }: { textureUrl?: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !canUseWebGL()) return;
    let dead = false; let dispose: (() => void) | undefined;
    void import('globe.gl').then(({ default: Globe }) => {
      if (dead) return;
      const g = new Globe(el, { animateIn: true })
        .backgroundColor('rgba(0,0,0,0)')
        .globeImageUrl(textureUrl)
        .showAtmosphere(true).atmosphereColor('#c4ff0f').atmosphereAltitude(0.16)
        .pointsData(GLOBE_CITIES).pointLat('lat').pointLng('lng').pointColor(() => '#c4ff0f').pointAltitude(0.03).pointRadius(0.45).pointLabel('name')
        .arcsData(GLOBE_ARCS).arcStartLat((d) => (d as { from: number[] }).from[0]).arcStartLng((d) => (d as { from: number[] }).from[1])
        .arcEndLat((d) => (d as { to: number[] }).to[0]).arcEndLng((d) => (d as { to: number[] }).to[1])
        .arcColor(() => ['rgba(196,255,15,.9)', 'rgba(107,78,145,.9)']).arcStroke(0.5).arcDashLength(0.4).arcDashGap(0.2).arcDashAnimateTime(3500).arcAltitudeAutoScale(0.4);
      const fit = () => { g.width(el.clientWidth).height(el.clientHeight); };
      fit(); g.pointOfView({ lat: 45, lng: 35, altitude: 3.1 });
      const c = g.controls() as { autoRotate: boolean; autoRotateSpeed: number; enableZoom: boolean; enablePan: boolean };
      c.autoRotate = true; c.autoRotateSpeed = 0.7; c.enableZoom = false; c.enablePan = false;
      const ro = new ResizeObserver(fit); ro.observe(el);
      dispose = () => { ro.disconnect(); (g as unknown as { _destructor?: () => void })._destructor?.(); el.replaceChildren(); };
    }).catch(() => { /* texture or WebGL failure: keep the plain background */ });
    return () => { dead = true; dispose?.(); };
  }, [textureUrl]);
  return <div ref={host} className={`globe-hero ${className}`} aria-hidden="true" />;
}
