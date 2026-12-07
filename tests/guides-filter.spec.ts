import { describe, it, expect } from 'vitest';
import {
  guideMatchesKeyword,
  guideMatchesCategory,
} from '@/composables/landscape/guides/useGuidesFilter';
import type { GlobalGuide } from '@/typesOfPages/landscape/data';

const guide = {
  id: 'g1',
  title: '纯净南岛自驾',
  excerpt: '环岛路线',
  location: '新西兰',
  locationId: 'oceania',
  duration: '10-15天',
  views: 10,
  likes: 1,
  loves: 1,
  bookmarks: 1,
  shares: 1,
  tags: ['自驾'],
  authorId: 'a1',
  author: '张三',
  category: 'photo',
  typeName: '摄影攻略',
  season: 'spring',
  travelMode: 'self-drive',
  sceneryTheme: 'dark-sky',
  difficulty: 'intermediate',
  highlights: ['好牧羊人教堂星空'],
} as unknown as GlobalGuide;

describe('guideMatchesKeyword - 与搜索建议共用可搜索字段', () => {
  it('命中标题', () => {
    expect(guideMatchesKeyword(guide, '南岛')).toBe(true);
  });

  it('命中 category', () => {
    expect(guideMatchesKeyword(guide, 'photo')).toBe(true);
  });

  it('命中 typeName', () => {
    expect(guideMatchesKeyword(guide, '摄影')).toBe(true);
  });

  it('命中 highlights（此前会导致建议可见但搜不到）', () => {
    expect(guideMatchesKeyword(guide, '星空')).toBe(true);
  });

  it('无关词不命中', () => {
    expect(guideMatchesKeyword(guide, '冰岛')).toBe(false);
  });
});

describe('guideMatchesCategory - 同组多选为 OR 语义', () => {
  it('任一命中即可', () => {
    expect(guideMatchesCategory(guide, 'location', ['china', 'oceania'])).toBe(
      true,
    );
  });

  it('全部不命中则失败', () => {
    expect(guideMatchesCategory(guide, 'location', ['china', 'europe'])).toBe(
      false,
    );
  });
});
