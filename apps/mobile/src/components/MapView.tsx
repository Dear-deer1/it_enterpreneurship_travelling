import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { avatarColor, initials, photoByName, pinPosition } from '@meetmates/core';
import type { Person } from '@meetmates/core';
import { useApp } from '@meetmates/core';

type Props = { people: Person[]; visible: boolean; onSelect: (id: string) => void; selectedId?: string };

/** Leaflet map with one avatar pin per person. Tiles need internet access. */
export function MapView({ people, visible, onSelect, selectedId }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const [tileErr, setTileErr] = useState(false);
  const { t } = useApp();

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { center: [45, 40], zoom: 3, minZoom: 2, zoomControl: false, worldCopyJump: true });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { attribution: '© OpenStreetMap, © CARTO', maxZoom: 18 })
      .on('tileerror', () => setTileErr(true)).on('tileload', () => setTileErr(false)).addTo(m);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    layer.current = L.layerGroup().addTo(m); map.current = m;
    const fly = (e: Event) => { const d = (e as CustomEvent<{ lat: number; lng: number; zoom: number }>).detail; m.flyTo([d.lat, d.lng], d.zoom, { duration: 1 }); };
    window.addEventListener('mm:flyto', fly);
    return () => { window.removeEventListener('mm:flyto', fly); m.remove(); map.current = null; };
  }, []);

  useEffect(() => { if (visible) setTimeout(() => map.current?.invalidateSize(), 50); }, [visible]);

  useEffect(() => {
    const g = layer.current; if (!g) return; g.clearLayers();
    people.forEach((p) => {
      const icon = L.divIcon({ className: '', iconSize: [44, 44], html: `<div class="pin" style="background:${photoByName(p.name) ? `center/cover url(${photoByName(p.name)})` : avatarColor(p.name)};${p.id === selectedId ? 'border-color:#c4ff0f;transform:scale(1.2)' : ''}">${photoByName(p.name) ? '' : initials(p.name)}</div>` });
      L.marker(pinPosition(p), { icon, title: p.name, keyboard: true }).on('click', () => onSelect(p.id)).addTo(g);
    });
  }, [people, selectedId, onSelect]);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div ref={el} style={{ position: 'absolute', inset: 0, background: '#090909' }} role="application" aria-label="Map" />
      {tileErr && <div className="toast map-warning" role="status">{t('mapOffline')}</div>}
    </div>
  );
}
