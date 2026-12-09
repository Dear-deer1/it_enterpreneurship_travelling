import type { Key } from '../i18n';

export type InterestId = 'food' | 'nature' | 'art' | 'shopping' | 'bars' | 'museums' | 'hiking' | 'music' | 'sports' | 'history' | 'coffee' | 'photo';
export const INTERESTS: { id: InterestId; key: Key }[] = [
  { id: 'food', key: 'i_food' }, { id: 'nature', key: 'i_nature' }, { id: 'art', key: 'i_art' }, { id: 'shopping', key: 'i_shopping' },
  { id: 'bars', key: 'i_bars' }, { id: 'museums', key: 'i_museums' }, { id: 'hiking', key: 'i_hiking' }, { id: 'music', key: 'i_music' },
  { id: 'sports', key: 'i_sports' }, { id: 'history', key: 'i_history' }, { id: 'coffee', key: 'i_coffee' }, { id: 'photo', key: 'i_photo' },
];

export type Person = {
  id: string; name: string; age: number; gender: 'f' | 'm'; role: 'local' | 'traveler';
  city: string; country: string; lat: number; lng: number;
  visiting?: { city: string; from: string; to: string };
  rating: number; walks: number; ratings: number; interests: InterestId[]; bio: string; flag: string; online: boolean; photo?: string;
};

/** Demo data. Names and cities follow the Figma prototype; this is mock content, not real people. */
export const PEOPLE: Person[] = [
  { id: 'kiryukha', name: 'Kiryukha', age: 26, gender: 'm', role: 'local', city: 'Oslo', country: 'Norway', lat: 59.9139, lng: 10.7522, rating: 4.9, walks: 24, ratings: 19, interests: ['food', 'coffee', 'history'], bio: 'Born in Oslo. Happy to show the fjord, the best waffles and the quiet places tourists miss.', flag: '🇳🇴', online: true },
  { id: 'mila', name: 'Mila', age: 24, gender: 'f', role: 'local', city: 'Oslo', country: 'Norway', lat: 59.9211, lng: 10.7289, rating: 4.8, walks: 17, ratings: 14, interests: ['art', 'music', 'museums'], bio: 'Art student. Museums, vinyl shops and long walks along the river.', flag: '🇳🇴', online: false },
  { id: 'sofi', name: 'Sofi M', age: 27, gender: 'f', role: 'local', city: 'Almaty', country: 'Kazakhstan', lat: 43.2389, lng: 76.8897, rating: 4.7, walks: 31, ratings: 25, interests: ['food', 'hiking', 'nature'], bio: 'Bazaars, mountains and apple pies. I know every viewpoint above Almaty.', flag: '🇰🇿', online: true },
  { id: 'steff', name: 'Steff', age: 29, gender: 'm', role: 'local', city: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.405, rating: 4.5, walks: 12, ratings: 9, interests: ['bars', 'music', 'photo'], bio: 'Techno, street art and the best currywurst in town.', flag: '🇩🇪', online: false },
  { id: 'tatiana', name: 'Tatiana', age: 25, gender: 'f', role: 'local', city: 'Oslo', country: 'Norway', lat: 59.905, lng: 10.76, rating: 4.9, walks: 20, ratings: 16, interests: ['shopping', 'coffee', 'art'], bio: 'Coffee, vintage shops and sunsets at the Opera House.', flag: '🇳🇴', online: true },
  { id: 'lucas', name: 'Lucas', age: 33, gender: 'm', role: 'local', city: 'Lisbon', country: 'Portugal', lat: 38.7223, lng: -9.1393, rating: 4.3, walks: 8, ratings: 6, interests: ['food', 'sports', 'bars'], bio: 'Surfer and food lover. Tram 28 is overrated, I will show you better.', flag: '🇵🇹', online: false },
  { id: 'yuki', name: 'Yuki', age: 28, gender: 'f', role: 'local', city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, rating: 4.8, walks: 40, ratings: 33, interests: ['food', 'museums', 'photo'], bio: 'Izakayas, quiet shrines and tiny galleries.', flag: '🇯🇵', online: true },
  { id: 'anika', name: 'Anika', age: 27, gender: 'f', role: 'traveler', city: 'Berlin', country: 'Germany', lat: 52.5, lng: 13.38, visiting: { city: 'Almaty', from: '+3', to: '+6' }, rating: 4.8, walks: 11, ratings: 9, interests: ['coffee', 'hiking', 'photo'], bio: 'First time in Almaty for 3 days. Kok-Tobe and a good coffee spot are on my list.', flag: '🇩🇪', online: true },
  { id: 'tomas', name: 'Tomas', age: 31, gender: 'm', role: 'traveler', city: 'Prague', country: 'Czechia', lat: 50.0755, lng: 14.4378, visiting: { city: 'Almaty', from: '+4', to: '+7' }, rating: 4.6, walks: 15, ratings: 12, interests: ['food', 'history'], bio: 'In town for work, free on Sunday morning. I want to try local food.', flag: '🇨🇿', online: false },
  { id: 'hana', name: 'Hana', age: 24, gender: 'f', role: 'traveler', city: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978, visiting: { city: 'Almaty', from: '+5', to: '+9' }, rating: 4.9, walks: 6, ratings: 5, interests: ['hiking', 'nature'], bio: 'Backpacking through Central Asia. Looking for a hiking buddy.', flag: '🇰🇷', online: true },
  { id: 'alex', name: 'Alex', age: 25, gender: 'f', role: 'traveler', city: 'Madrid', country: 'Spain', lat: 40.4168, lng: -3.7038, visiting: { city: 'Oslo', from: '+10', to: '+14' }, rating: 4.9, walks: 11, ratings: 8, interests: ['food', 'shopping', 'art', 'nature', 'bars'], bio: 'Coming to Oslo for the first time and would love to see the city with a local!', flag: '🇪🇸', online: true },
  { id: 'mia', name: 'Mia', age: 23, gender: 'f', role: 'traveler', city: 'Lyon', country: 'France', lat: 45.764, lng: 4.8357, visiting: { city: 'Oslo', from: '+9', to: '+12' }, rating: 4.7, walks: 5, ratings: 4, interests: ['museums', 'coffee'], bio: 'Museum fan. Would like to meet on a rainy day.', flag: '🇫🇷', online: false },
  { id: 'sofia', name: 'Sofia', age: 26, gender: 'f', role: 'traveler', city: 'Milan', country: 'Italy', lat: 45.4642, lng: 9.19, visiting: { city: 'Oslo', from: '+2', to: '+5' }, rating: 4.6, walks: 9, ratings: 7, interests: ['art', 'bars', 'music'], bio: 'Design week visitor, free in the evenings.', flag: '🇮🇹', online: true },
];

export const CITIES: { name: string; lat: number; lng: number }[] = [
  { name: 'Oslo', lat: 59.9139, lng: 10.7522 }, { name: 'Almaty', lat: 43.2389, lng: 76.8897 }, { name: 'Berlin', lat: 52.52, lng: 13.405 },
  { name: 'Lisbon', lat: 38.7223, lng: -9.1393 }, { name: 'Tokyo', lat: 35.6762, lng: 139.6503 }, { name: 'Prague', lat: 50.0755, lng: 14.4378 },
  { name: 'Seoul', lat: 37.5665, lng: 126.978 }, { name: 'Madrid', lat: 40.4168, lng: -3.7038 }, { name: 'Milan', lat: 45.4642, lng: 9.19 }, { name: 'Lyon', lat: 45.764, lng: 4.8357 },
];

export const personById = (id: string) => PEOPLE.find((p) => p.id === id);

/** Photos exist for these people only (files in each app's public/photos). Relative URL works under HashRouter. */
const PHOTOS = ['kiryukha', 'mila', 'sofi', 'steff', 'tatiana', 'anika', 'tomas', 'hana'];
for (const p of PEOPLE) if (PHOTOS.includes(p.id)) p.photo = `photos/${p.id}.jpg`;
export const photoByName = (name: string) => PEOPLE.find((p) => p.name === name)?.photo;
