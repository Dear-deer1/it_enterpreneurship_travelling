import { PEOPLE } from '../data/people';

/** Cities of the demo people, one pin per city. */
export const GLOBE_CITIES = Array.from(new Map(PEOPLE.map((p) => [p.city, { name: p.city, lat: p.lat, lng: p.lng }])).values());

/** A few arcs between pins so the globe feels alive: locals and the travellers who visit them. */
export const GLOBE_ARCS = PEOPLE.filter((p) => p.visiting).map((p) => {
  const to = PEOPLE.find((q) => q.role === 'local' && q.city === p.visiting!.city);
  return to ? { from: [p.lat, p.lng] as [number, number], to: [to.lat, to.lng] as [number, number] } : null;
}).filter((x): x is { from: [number, number]; to: [number, number] } => !!x);
