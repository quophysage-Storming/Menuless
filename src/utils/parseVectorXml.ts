export type VectorIconName =
  | 'home'
  | 'heart'
  | 'layout-grid'
  | 'search'
  | 'shopping-cart'
  | 'star';

export const VECTOR_ICON_PATHS: Record<VectorIconName, string> = {
  home: '/assets/aistudio/brand_google_home_20c08c29.xml',
  heart: '/assets/aistudio/heart_79a7d295.xml',
  'layout-grid': '/assets/aistudio/layout_grid_5319c4ee.xml',
  search: '/assets/aistudio/search_65670f9f.xml',
  'shopping-cart': '/assets/aistudio/shopping_cart_f6c53026.xml',
  star: '/assets/aistudio/star_e4e6fba8.xml',
};

export interface VectorPathNode {
  d: string;
  strokeWidth: number;
  strokeLinecap: 'round' | 'butt' | 'square';
  strokeLinejoin: 'round' | 'miter' | 'bevel';
  hasFill: boolean;
}

export interface ParsedVectorIcon {
  viewportWidth: number;
  viewportHeight: number;
  paths: VectorPathNode[];
}

function readAttr(tag: string, name: string): string | null {
  const regex = new RegExp(`(?:android:)?${name}=["']([^"']*)["']`, 'i');
  const match = tag.match(regex);
  return match ? match[1] : null;
}

export function parseVectorXml(xml: string): ParsedVectorIcon {
  const vectorTagMatch = xml.match(/<vector\b[^>]*>/i);
  const vectorTag = vectorTagMatch ? vectorTagMatch[0] : '';

  const vwRaw = readAttr(vectorTag, 'viewportWidth');
  const vhRaw = readAttr(vectorTag, 'viewportHeight');
  const viewportWidth = vwRaw && Number.isFinite(Number(vwRaw)) ? Number(vwRaw) : 24;
  const viewportHeight = vhRaw && Number.isFinite(Number(vhRaw)) ? Number(vhRaw) : 24;

  const pathMatches = xml.match(/<path\b[^>]*\/?>/gi) || [];
  const paths: VectorPathNode[] = [];

  for (const tag of pathMatches) {
    const d = readAttr(tag, 'pathData');
    if (!d) continue;

    const swRaw = readAttr(tag, 'strokeWidth');
    const strokeWidth = swRaw && Number.isFinite(Number(swRaw)) ? Number(swRaw) : 2;

    const capRaw = readAttr(tag, 'strokeLineCap');
    const strokeLinecap: VectorPathNode['strokeLinecap'] =
      capRaw === 'butt' || capRaw === 'square' || capRaw === 'round' ? capRaw : 'round';

    const joinRaw = readAttr(tag, 'strokeLineJoin');
    const strokeLinejoin: VectorPathNode['strokeLinejoin'] =
      joinRaw === 'miter' || joinRaw === 'bevel' || joinRaw === 'round' ? joinRaw : 'round';

    const fillColor = readAttr(tag, 'fillColor') || '';
    const hasFill =
      fillColor !== '' &&
      fillColor.toLowerCase() !== '#00000000' &&
      fillColor.toLowerCase() !== 'none' &&
      fillColor.toLowerCase() !== 'transparent';

    paths.push({
      d,
      strokeWidth,
      strokeLinecap,
      strokeLinejoin,
      hasFill,
    });
  }

  return {
    viewportWidth,
    viewportHeight,
    paths,
  };
}

export const INITIAL_VECTOR_ICONS: Record<VectorIconName, ParsedVectorIcon> = {
  home: {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M19.072 21h-14.144a1.928 1.928 0 0 1 -1.928 -1.928v-6.857c0 -.512 .203 -1 .566 -1.365l7.07 -7.063a1.928 1.928 0 0 1 2.727 0l7.071 7.063c.363 .362 .566 .853 .566 1.365v6.857a1.928 1.928 0 0 1 -1.928 1.928',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M7 13v4h10v-4l-5 -5',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M14.8 5.2l-11.8 11.8',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M7 17v4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M17 17v4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
  heart: {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
  'layout-grid': {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
  search: {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M21 21l-6 -6',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
  'shopping-cart': {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M17 17h-11v-14h-2',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
      {
        d: 'M6 5l14 1l-1 7h-13',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
  star: {
    viewportWidth: 24,
    viewportHeight: 24,
    paths: [
      {
        d: 'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        hasFill: false,
      },
    ],
  },
};

const iconCache = new Map<VectorIconName, ParsedVectorIcon>();
const iconPromises = new Map<VectorIconName, Promise<ParsedVectorIcon>>();

export function getCachedVectorIcon(name: VectorIconName): ParsedVectorIcon {
  return iconCache.get(name) || INITIAL_VECTOR_ICONS[name];
}

export function loadVectorIcon(name: VectorIconName): Promise<ParsedVectorIcon> {
  const cached = iconCache.get(name);
  if (cached) return Promise.resolve(cached);

  const pending = iconPromises.get(name);
  if (pending) return pending;

  const url = VECTOR_ICON_PATHS[name];
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((xml) => {
      const parsed = parseVectorXml(xml);
      if (parsed.paths.length > 0) {
        iconCache.set(name, parsed);
        return parsed;
      }
      return INITIAL_VECTOR_ICONS[name];
    })
    .catch(() => INITIAL_VECTOR_ICONS[name]);

  iconPromises.set(name, promise);
  return promise;
}
