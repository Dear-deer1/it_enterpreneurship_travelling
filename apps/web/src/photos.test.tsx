import { describe, expect, it } from 'vitest';
import { buildPhotoNames, manifestCsv, slug } from '@meetmates/core';

describe('photo naming', () => {
  it('slugs cyrillic, kazakh and empty subjects', () => {
    expect(slug('Тая Иванова')).toBe('taya-ivanova');
    expect(slug('Қазақ ұл')).toBe('kazak-ul');
    expect(slug('  ')).toBe('unsorted');
  });
  it('numbers photos per category and subject and keeps extensions', () => {
    const base = { include: true, size: 10 } as const;
    const r = buildPhotoNames([
      { ...base, id: '1', originalName: 'IMG_1.JPEG', category: 'avatar', subject: 'Tatiana' },
      { ...base, id: '2', originalName: 'b.png', category: 'avatar', subject: 'tatiana' },
      { ...base, id: '3', originalName: 'c.webp', category: 'city', subject: 'Oslo' },
      { ...base, id: '4', originalName: 'd.jpg', category: 'city', subject: 'Oslo', include: false },
    ]);
    expect(r.map((x) => x.newName)).toEqual(['avatar_tatiana_01.jpg', 'avatar_tatiana_02.png', 'city_oslo_01.webp']);
    expect(manifestCsv(r)).toContain('"avatar_tatiana_01.jpg","IMG_1.JPEG","avatar","Tatiana","10"');
  });
});
