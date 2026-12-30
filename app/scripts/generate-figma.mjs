import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const rawDir = path.join(appRoot, '_figma', 'raw');
const svgDir = path.join(appRoot, '_figma', 'svg');
const srcDir = path.join(appRoot, 'src');

const SCREENS = [
    { slug: 'home-map', file: '01-home-map.json', component: 'HomeMapScreen', route: '/', routeFile: 'index.tsx', title: 'الخريطة الرئيسية — هنا' },
    { slug: 'home-map-full', file: '02-home-map-full.json', component: 'HomeMapFullScreen', route: '/home-map-full', routeFile: 'home-map-full.tsx', title: 'الخريطة الكاملة — هنا' },
    { slug: 'settings', file: '03-settings.json', component: 'SettingsScreen', route: '/settings', routeFile: 'settings.tsx', title: 'الإعدادات — هنا' },
    { slug: 'vpn', file: '04-vpn.json', component: 'VpnScreen', route: '/vpn', routeFile: 'vpn.tsx', title: 'VPN — هنا' },
    { slug: 'group-switcher', file: '05-group-switcher.json', component: 'GroupSwitcherScreen', route: '/group-switcher', routeFile: 'group-switcher.tsx', title: 'تبديل المجموعة — هنا' },
    { slug: 'group-pin', file: '06-group-pin.json', component: 'GroupPinScreen', route: '/group-pin', routeFile: 'group-pin.tsx', title: 'الانضمام برمز PIN — هنا' },
    { slug: 'member-search', file: '07-member-search.json', component: 'MemberSearchScreen', route: '/member-search', routeFile: 'member-search.tsx', title: 'البحث عن فرد — هنا' },
    { slug: 'add-group', file: '08-add-group.json', component: 'AddGroupScreen', route: '/add-group', routeFile: 'add-group.tsx', title: 'إضافة مجموعة — هنا' },
    { slug: 'navigate-to-member', file: '09-navigate-to-member.json', component: 'NavigateToMemberScreen', route: '/navigate-to-member', routeFile: 'navigate-to-member.tsx', title: 'التوجه إلى الحاج محمد — هنا' },
];

const MAP_NODE_IDS = {
    '1:5': 'map-home',
    '1:201': 'map-home-full',
    '1:469': 'map-switcher',
    '1:749': 'map-navigate',
};

const INTERACTIONS = {
    'home-map': {
        '1:32': '/navigate-to-member',
        '1:38': '/navigate-to-member',
        '1:67': '/home-map-full',
        '1:71': '/home-map-full',
        '1:182': '/vpn',
        '1:188': '/',
        '1:193': '/settings',
    },
    'home-map-full': {
        '1:228': '/navigate-to-member',
        '1:234': '/navigate-to-member',
        '1:259': '/member-search',
        '1:266': '/group-switcher',
        '1:275': '/',
        '1:279': '/',
        '1:284': '/vpn',
        '1:290': '/',
        '1:295': '/settings',
    },
    settings: {
        '1:396': '/vpn',
        '1:402': '/',
        '1:409': '/settings',
    },
    vpn: {
        '1:448': '/vpn',
        '1:453': '/',
        '1:460': '/settings',
    },
    'group-switcher': {
        '1:486': '/',
        '1:491': '/',
        '1:510': '/',
        '1:520': '/',
        '1:530': '/add-group',
        '1:539': '/vpn',
        '1:545': '/',
        '1:550': '/settings',
    },
    'group-pin': {
        '1:590': '/add-group',
    },
    'member-search': {
        '1:601': '/home-map-full',
    },
    'add-group': {
        '1:709': '/',
        '1:740': '/group-pin',
    },
    'navigate-to-member': {
        '1:786': '/',
        '1:845': '/',
    },
};

const FONTS = {
    regular: 'IBMPlexSansArabic_400Regular',
    medium: 'IBMPlexSansArabic_500Medium',
    semibold: 'IBMPlexSansArabic_600SemiBold',
    bold: 'IBMPlexSansArabic_700Bold',
};

const WEIGHT_TO_FONT = { 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold' };

const BASE_COLORS = {
    white: '#FFFFFF',
    black: '#000000',
    surfaceMuted: '#F3F3F3',
    line: '#E8E8E8',
    surfacePressed: '#DDDDDD',
    muted: '#5E5E5E',
    inkSoft: '#4B4B4B',
    accent: '#276EF1',
    success: '#0E8345',
    warning: '#9F6402',
    danger: '#DE1135',
    accentSoft: '#EFF4FE',
    successSoft: '#EAF6ED',
    dangerSoft: '#FFF0EE',
    dangerInk: '#BB032A',
    lineStrong: '#A6A6A6',
    neutral500: '#6B7280',
    warningInk: '#845201',
    warningFill: '#F6BC2F',
    ink: '#000000',
    paper: '#FFFFFF',
    surface: '#FFFFFF',
    primary: '#000000',
    background: '#F3F3F3',
    successInk: '#166C3B',
    accentInk: '#175BCC',
    warningSoft: '#FDF2DC',
    hidden: '#7C3EC3',
    hiddenSoft: '#F9F1FF',
    mapWood: '#D3EFDA',
    mapSand: '#FDF2DC',
    mapWater: '#CDDEFF',
    mapWaterway: '#A9C9FF',
    mapRoadPrimary: '#FFD688',
    mapRoadSecondary: '#FBE5B6',
    mapRoadMotorway: '#F6BC2F',
    googleBlue: '#1A73E8',
    googleRed: '#EA4335',
    googleBlueAlt: '#4285F4',
    googleYellow: '#FBBC04',
    googleGreen: '#34A853',
};

const ALPHA_TOKENS = {
    'FFFFFF@0.15': 'onPrimaryMuted',
    'FFFFFF@0.9': 'onPrimarySoft',
    'FFFFFF@0.002': 'shadowCarrier',
    '000000@0.35': 'scrim',
    'EAF6ED@0.4': 'successTint',
};

const TYPE_NAMES = {
    '400|14|20': 'bodySmall',
    '400|16|24': 'body',
    '500|13|19.5': 'mapCaption',
    '500|14.3|21.45': 'mapDetail',
    '500|14|16': 'labelMedium',
    '500|19.52|29.29': 'mapRoadTitle',
    '500|21.48|32.21': 'mapDistrict',
    '600|14|16': 'label',
    '600|16|24': 'bodyStrong',
    '600|18|27': 'avatarLarge',
    '700|16|24': 'badgeInitial',
    '700|16.9|25.35': 'mapLandmark',
    '700|18|27': 'markerInitial',
    '700|20|28': 'appbarTitle',
    '700|24|32': 'heading',
    '700|24|36': 'pinDigit',
    '700|25.38|38.07': 'mapLandmarkLarge',
    '700|36|44': 'wordmark',
};

const SPACING = {
    px: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    huge: 40,
    giant: 48,
    max: 64,
};

const COLORS = { ...BASE_COLORS };
const hexToToken = {};
for (const [name, value] of Object.entries(BASE_COLORS)) {
    if (value.startsWith('#') && !(value.toUpperCase() in hexToToken)) {
        hexToToken[value.toUpperCase()] = name;
    }
}

function rgbToHex(r, g, b) {
    return `#${[r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function normalizeHex(color) {
    if (typeof color === 'string') return color.toUpperCase();
    if (color && typeof color === 'object') return rgbToHex(color.r ?? 0, color.g ?? 0, color.b ?? 0);
    return '#000000';
}

function rgbaString(hex, opacity) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const a = Math.round(opacity * 1000) / 1000;
    return `rgba(${r},${g},${b},${a})`;
}

for (const [key, name] of Object.entries(ALPHA_TOKENS)) {
    const [hex, op] = key.split('@');
    COLORS[name] = rgbaString(hex, Number(op));
}

function safeIdentifier(prefix, raw) {
    let value = String(raw).replace(/[^a-zA-Z0-9_]/g, '_');
    if (!/^[a-zA-Z_$]/.test(value)) value = `${prefix}_${value}`;
    return value;
}

function tokenForColor(rawColor, opacity) {
    const hex = normalizeHex(rawColor);
    const op = opacity == null ? 1 : Math.round(opacity * 1000) / 1000;
    if (op === 1) {
        if (!hexToToken[hex]) {
            const name = safeIdentifier('color', `color_${hex.slice(1)}`);
            hexToToken[hex] = name;
            COLORS[name] = hex;
        }
        return { token: hexToToken[hex], hex, opacity: 1 };
    }
    const alphaKey = `${hex.replace('#', '')}@${op}`;
    if (!ALPHA_TOKENS[alphaKey]) {
        const baseName = hexToToken[hex] ?? `color_${hex.slice(1)}`;
        const name = safeIdentifier('alpha', `${baseName}At${Math.round(op * 100)}`);
        ALPHA_TOKENS[alphaKey] = name;
        COLORS[name] = rgbaString(hex, op);
    }
    return { token: ALPHA_TOKENS[alphaKey], hex, opacity: op };
}

const typography = {};
const typographyByKey = {};
function typographyTokenFor(style) {
    const weight = Number(style.fontWeight ?? 400);
    const size = Math.round(Number(style.fontSize) * 100) / 100;
    const line = Math.round(Number(style.lineHeightPx) * 100) / 100;
    const key = `${weight}|${size}|${line}`;
    if (!typographyByKey[key]) {
        const name = TYPE_NAMES[key] ?? safeIdentifier('text', `text_${weight}_${size}_${line}`);
        const fontKey = WEIGHT_TO_FONT[weight] ?? 'regular';
        typographyByKey[key] = { name, fontKey, weight, size, line };
        typography[name] = {
            fontFamily: FONTS[fontKey],
            fontWeight: weight,
            fontSize: size,
            lineHeight: line,
            letterSpacing: Number(style.letterSpacing ?? 0),
        };
    }
    return typographyByKey[key].name;
}

const radii = { none: 0, xs: 4, sm: 8, xl: 16, full: 9999 };
function radiusTokenFor(value) {
    if (value == null) return null;
    const found = Object.entries(radii).find(([, v]) => v === value);
    if (found) return found[0];
    const name = safeIdentifier('r', `r_${value}`);
    radii[name] = value;
    return name;
}

const shadows = {};
const shadowByKey = {};
function shadowColorToRgba(hex) {
    if (typeof hex === 'string' && hex.length === 9) {
        const clean = hex;
        const r = parseInt(clean.slice(1, 3), 16);
        const g = parseInt(clean.slice(3, 5), 16);
        const b = parseInt(clean.slice(5, 7), 16);
        const a = parseInt(clean.slice(7, 9), 16) / 255;
        return `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`;
    }
    return normalizeHex(hex);
}
function shadowTokenFor(effects) {
    const key = JSON.stringify(effects);
    if (!shadowByKey[key]) {
        let name;
        if (effects.length === 1 && effects[0].radius === 2) name = 'shadowSm';
        else if (effects.length === 2 && effects[0].radius === 4 && effects[1].radius === 6) name = 'shadowMd';
        else if (effects.length === 2 && effects[0].radius === 6 && effects[1].radius === 15) name = 'shadowLg';
        else name = safeIdentifier('shadow', `shadow_${Object.keys(shadows).length + 1}`);
        if (shadows[name] != null) name = safeIdentifier('shadow', `${name}_${Object.keys(shadows).length + 1}`);
        const parts = effects.map((ef) => {
            const off = ef.offset ?? { x: 0, y: 0 };
            const color = shadowColorToRgba(ef.color);
            const spread = ef.spread ?? 0;
            return `${off.x}px ${off.y}px ${ef.radius}px ${spread}px ${color}`;
        });
        shadows[name] = parts.join(', ');
        shadowByKey[key] = name;
    }
    return shadowByKey[key];
}

function spacingTokenFor(value) {
    if (value == null) return null;
    const found = Object.entries(SPACING).find(([, v]) => v === value);
    return found ? found[0] : null;
}

const iconsFile = JSON.parse(fs.readFileSync(path.join(svgDir, 'icons.json'), 'utf8'));
const ICON_IDS = new Set(Object.keys(iconsFile));
const MAP_SVGS = {};
for (const name of ['map-home', 'map-home-full', 'map-switcher', 'map-navigate']) {
    MAP_SVGS[name] = fs.readFileSync(path.join(svgDir, `${name}.svg`), 'utf8');
}

const ARABIC_RE = /[\u0600-\u06FF]/;
const round = (value, digits = 3) => Math.round(value * 10 ** digits) / 10 ** digits;

function normalizeNode(raw, parentBox, depth, parentId) {
    const { children = [], ...rest } = raw;
    const bb = raw.absoluteBoundingBox;
    const left = round(bb.x - (parentBox ? parentBox.x : bb.x));
    const top = round(bb.y - (parentBox ? parentBox.y : bb.y));
    const width = round(bb.width);
    const height = round(bb.height);

    const fillDesign = (raw.fills ?? []).map((fill) => {
        if (fill.type === 'SOLID') {
            const resolved = tokenForColor(fill.color, fill.opacity);
            return { type: fill.type, token: resolved.token, hex: resolved.hex, opacity: resolved.opacity };
        }
        return { type: fill.type };
    });

    const strokeDesign = (raw.strokes ?? []).map((stroke) => {
        if (stroke.type === 'SOLID') {
            const resolved = tokenForColor(stroke.color, stroke.opacity);
            return { type: stroke.type, token: resolved.token, hex: resolved.hex, opacity: resolved.opacity };
        }
        if (stroke.type === 'GRADIENT_DIAMOND' && stroke.gradientStops?.[0]?.color) {
            const stop = stroke.gradientStops[0].color;
            const resolved = tokenForColor({ r: stop.r, g: stop.g, b: stop.b }, stop.a);
            return {
                type: stroke.type,
                token: resolved.token,
                hex: resolved.hex,
                opacity: resolved.opacity,
                strokeWeights: raw.strokeWeights ?? null,
            };
        }
        return { type: stroke.type };
    });

    let textDesign = null;
    if (raw.type === 'TEXT') {
        const style = raw.style ?? {};
        const token = typographyTokenFor(style);
        const textFill = (raw.fills ?? []).find((f) => f.type === 'SOLID');
        const textColor = textFill ? tokenForColor(textFill.color, textFill.opacity) : null;
        textDesign = {
            token,
            colorToken: textColor?.token ?? null,
            fontKey: typographyByKey[`${Number(style.fontWeight ?? 400)}|${Math.round(Number(style.fontSize) * 100) / 100}|${Math.round(Number(style.lineHeightPx) * 100) / 100}`]?.fontKey,
            fontWeight: style.fontWeight ?? 400,
            fontSize: Math.round(Number(style.fontSize) * 100) / 100,
            lineHeight: Math.round(Number(style.lineHeightPx) * 100) / 100,
            textAlign: style.textAlignHorizontal ?? 'LEFT',
            writingDirection: ARABIC_RE.test(raw.characters ?? '') ? 'rtl' : 'ltr',
        };
    }

    const layout = {};
    for (const field of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing']) {
        if (raw[field] != null) {
            layout[field] = { value: raw[field], token: spacingTokenFor(raw[field]) };
        }
    }

    return {
        ...rest,
        _meta: {
            parentId,
            depth,
            left,
            top,
            width,
            height,
        },
        design: {
            fills: fillDesign,
            strokes: strokeDesign,
            typography: textDesign,
            radius: radiusTokenFor(raw.cornerRadius),
            shadows: raw.effects?.length ? [shadowTokenFor(raw.effects)] : [],
            layout,
            asset: ICON_IDS.has(raw.id) ? 'icon' : MAP_NODE_IDS[raw.id] ? `map:${MAP_NODE_IDS[raw.id]}` : null,
        },
        children: children.map((child) => normalizeNode(child, bb, depth + 1, raw.id)),
    };
}

function countNodes(node) {
    return 1 + (node.children ?? []).reduce((sum, child) => sum + countNodes(child), 0);
}

fs.mkdirSync(path.join(srcDir, 'design'), { recursive: true });
fs.mkdirSync(path.join(srcDir, 'figma', 'specs'), { recursive: true });
const referenceDir = path.join(srcDir, 'figma', 'reference');
fs.rmSync(referenceDir, { recursive: true, force: true });
fs.mkdirSync(referenceDir, { recursive: true });
fs.mkdirSync(path.join(srcDir, 'ui'), { recursive: true });

const specsDir = path.join(srcDir, 'figma', 'specs');
fs.rmSync(specsDir, { recursive: true, force: true });
fs.mkdirSync(specsDir, { recursive: true });

const registry = [];

for (const meta of SCREENS) {
    const rawRoot = JSON.parse(fs.readFileSync(path.join(rawDir, meta.file), 'utf8'));
    const specRoot = normalizeNode(rawRoot, null, 0, null);
    const nodeCount = countNodes(specRoot);
    const screenSpec = {
        screen: {
            slug: meta.slug,
            title: meta.title,
            frameId: rawRoot.id,
            width: rawRoot.absoluteBoundingBox.width,
            height: rawRoot.absoluteBoundingBox.height,
            route: meta.route,
            source: `_figma/raw/${meta.file}`,
        },
        root: specRoot,
    };
    fs.writeFileSync(path.join(specsDir, `${meta.slug}.json`), `${JSON.stringify(screenSpec, null, 2)}\n`);
    registry.push({
        slug: meta.slug,
        title: meta.title,
        frameId: rawRoot.id,
        width: rawRoot.absoluteBoundingBox.width,
        height: rawRoot.absoluteBoundingBox.height,
        route: meta.route,
        component: meta.component,
        nodeCount,
    });
}

fs.writeFileSync(path.join(srcDir, 'design', 'tokens.json'), `${JSON.stringify({ colors: COLORS, fonts: FONTS, typography, radii, shadows, spacing: SPACING }, null, 2)}\n`);
fs.writeFileSync(
    path.join(srcDir, 'design', 'tokens.ts'),
    `// Generated from the 9 Hunah Figma frames by scripts/generate-figma.mjs.\n// Every Figma node style in src/screens resolves its values through these design tokens.\nexport const Tokens = ${JSON.stringify({ colors: COLORS, fonts: FONTS, typography, radii, shadows, spacing: SPACING }, null, 2)} as const;\n\nexport type DesignTokens = typeof Tokens;\nexport type ColorToken = keyof typeof Tokens.colors;\n`,
);

const iconsOut = {};
for (const [id, data] of Object.entries(iconsFile)) iconsOut[id] = data.svg;
fs.writeFileSync(
    path.join(srcDir, 'figma', 'assets.ts'),
    `// Generated vector assets for Figma nodes that the bridge exposes as empty SVG frames.\nexport const FIGMA_ICONS: Record<string, string> = ${JSON.stringify(iconsOut, null, 2)};\n\nexport const FIGMA_MAPS: Record<string, string> = ${JSON.stringify(MAP_SVGS, null, 2)};\n`,
);

fs.writeFileSync(
    path.join(srcDir, 'figma', 'registry.ts'),
    `// Generated metadata for the 9 Figma screens in channel studio:example (document Hunah).\nexport const FIGMA_SCREENS = ${JSON.stringify(registry, null, 2)} as const;\n\nexport type FigmaScreenMeta = (typeof FIGMA_SCREENS)[number];\n`,
);

function styleKey(id) {
    return `n_${id.replace(/[^a-zA-Z0-9]/g, '_')}`;
}

function stylePropsForNode(node) {
    const { _meta, design } = node;
    const props = [`position: 'absolute'`, `left: ${_meta.left}`, `top: ${_meta.top}`];
    const gradientDiamond = (node.strokes ?? []).find((s) => s.type === 'GRADIENT_DIAMOND');

    if (gradientDiamond) {
        const weights = node.strokeWeights ?? { top: 8, left: 6, right: 6, bottom: 0 };
        const stop = gradientDiamond.gradientStops?.[0]?.color ?? { r: 0.05, g: 0.51, b: 0.27 };
        const token = tokenForColor({ r: stop.r, g: stop.g, b: stop.b }, stop.a).token;
        props.push(`width: 0`, `height: 0`);
        props.push(`borderLeftWidth: ${weights.left ?? 0}`, `borderRightWidth: ${weights.right ?? 0}`);
        props.push(`borderTopWidth: ${weights.top ?? 0}`, `borderBottomWidth: ${weights.bottom ?? 0}`);
        props.push(`borderLeftColor: 'transparent'`, `borderRightColor: 'transparent'`);
        props.push(`borderTopColor: T.colors.${token}`);
    } else {
        props.push(`width: ${_meta.width}`, `height: ${_meta.height}`);
        const solidFillIndex = design.fills.map((f) => f.type).lastIndexOf('SOLID');
        if (node.type !== 'TEXT' && solidFillIndex >= 0) {
            const chosen = design.fills[solidFillIndex];
            if (chosen?.token) props.push(`backgroundColor: T.colors.${chosen.token}`);
        }
        const solidStroke = (node.strokes ?? []).find((s) => s.type === 'SOLID');
        if (solidStroke) {
            const strokeDesign = design.strokes.find((s) => s.type === 'SOLID');
            const weight = node.strokeWeights;
            if (strokeDesign?.token) props.push(`borderColor: T.colors.${strokeDesign.token}`);
            if (weight) {
                props.push(
                    `borderTopWidth: ${weight.top ?? 0}`,
                    `borderRightWidth: ${weight.right ?? 0}`,
                    `borderBottomWidth: ${weight.bottom ?? 0}`,
                    `borderLeftWidth: ${weight.left ?? 0}`,
                );
            } else if (node.strokeWeight) {
                props.push(`borderWidth: ${node.strokeWeight}`);
            }
        }
        if (design.radius) props.push(`borderRadius: T.radii.${design.radius}`);
    }

    if (node.opacity != null) props.push(`opacity: ${round(node.opacity)}`);
    if (design.shadows.length > 0) props.push(`boxShadow: T.shadows.${design.shadows[0]}`);

    if (node.type === 'TEXT') {
        const typo = design.typography;
        props.push(`...T.typography.${typo.token}`);
        if (typo.colorToken) props.push(`color: T.colors.${typo.colorToken}`);
        const align = { LEFT: 'left', RIGHT: 'right', CENTER: 'center', JUSTIFIED: 'justify' }[typo.textAlign] ?? 'left';
        props.push(`textAlign: '${align}'`);
        props.push(`writingDirection: '${typo.writingDirection}'`);
        props.push(`includeFontPadding: false`);
    }

    const line = `        ${styleKey(node.id)}: { ${props.join(', ')} },`;
    return { key: styleKey(node.id), line };
}

function renderJsx(node, indent, screenMeta) {
    const pad = '  '.repeat(indent);
    const key = styleKey(node.id);
    const interactive = INTERACTIONS[screenMeta.slug]?.[node.id];
    const testAttr = `testID="${node.id}"`;
    const pointerAttr = node.id === '1:555' ? ' pointerEvents="none"' : '';

    if (ICON_IDS.has(node.id)) {
        return `${pad}<View ${testAttr} pointerEvents="none" style={styles.${key}}>\n${pad}  <SvgXml xml={FIGMA_ICONS[${JSON.stringify(node.id)}]} width={${node._meta.width}} height={${node._meta.height}} />\n${pad}</View>`;
    }

    const mapKey = MAP_NODE_IDS[node.id];
    if (mapKey) {
        const children = (node.children ?? []).map((child) => renderJsx(child, indent + 1, screenMeta)).join('\n');
        return `${pad}<View ${testAttr} style={styles.${key}}>\n${pad}  <SvgXml xml={FIGMA_MAPS[${JSON.stringify(mapKey)}]} width={${node._meta.width}} height={${node._meta.height}} />\n${children ? `${children}\n` : ''}${pad}</View>`;
    }

    const children = (node.children ?? []).map((child) => renderJsx(child, indent + 1, screenMeta)).join('\n');

    if (node.type === 'TEXT') {
        return `${pad}<Text ${testAttr}${pointerAttr} style={styles.${key}}>{${JSON.stringify(node.characters ?? '')}}</Text>`;
    }

    if (interactive) {
        return `${pad}<Pressable ${testAttr} accessibilityRole="button" accessibilityLabel={${JSON.stringify(node.name)}} onPress={() => router.push(${JSON.stringify(interactive)})} style={styles.${key}}>\n${children}\n${pad}</Pressable>`;
    }

    const inner = children ? `\n${children}\n${pad}` : '';
    return `${pad}<View ${testAttr}${pointerAttr} style={styles.${key}}>${inner}</View>`;
}

function collectStyles(node, out) {
    out.push(stylePropsForNode(node).line);
    for (const child of node.children ?? []) collectStyles(child, out);
}

for (const meta of SCREENS) {
    const rawRoot = JSON.parse(fs.readFileSync(path.join(rawDir, meta.file), 'utf8'));
    const specRoot = normalizeNode(rawRoot, null, 0, null);
    const hasInteractions = Boolean(INTERACTIONS[meta.slug] && Object.keys(INTERACTIONS[meta.slug]).length);
    const styleLines = [];
    collectStyles(specRoot, styleLines);
    const jsx = renderJsx(specRoot, 3, meta);
    const imports = [
        `import { StyleSheet${hasInteractions ? ', Pressable' : ''}, Text, View } from 'react-native';`,
        hasInteractions ? `import { useRouter } from 'expo-router';` : null,
        `import { SvgXml } from 'react-native-svg';`,
        ``,
        `import { Tokens as T } from '@/design/tokens';`,
        (() => {
            const names = [jsx.includes('FIGMA_ICONS[') ? 'FIGMA_ICONS' : null, jsx.includes('FIGMA_MAPS[') ? 'FIGMA_MAPS' : null].filter(Boolean);
            return names.length ? `import { ${names.join(', ')} } from '@/figma/assets';` : null;
        })(),
        `import { FigmaCanvas } from '@/ui/FigmaCanvas';`,
    ].filter(Boolean);
    const hookLine = hasInteractions ? `  const router = useRouter();\n` : '';
    const code = `${imports.join('\n')}

// Source: ${meta.file} (${rawRoot.id}, ${rawRoot.name}).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/${meta.slug}.json.
export function ${meta.component}() {
${hookLine}  return (
    <FigmaCanvas width={${rawRoot.absoluteBoundingBox.width}} height={${rawRoot.absoluteBoundingBox.height}}>
${jsx}
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
${styleLines.join('\n')}
});
`;
    fs.writeFileSync(path.join(referenceDir, `${meta.component}.tsx`), code);
}

const screensIndex = SCREENS.map((meta) => `export { ${meta.component} } from './${meta.component}';`).join('\n');
fs.writeFileSync(path.join(referenceDir, 'index.ts'), `${screensIndex}\n`);

const manifest = {
    generatedFrom: 'Figma document Hunah, channel studio:example',
    frames: registry,
    totals: {
        screens: registry.length,
        nodes: registry.reduce((sum, item) => sum + item.nodeCount, 0),
        icons: Object.keys(iconsOut).length,
        maps: Object.keys(MAP_SVGS).length,
        colors: Object.keys(COLORS).length,
        typography: Object.keys(typography).length,
        radii: Object.keys(radii).length,
        shadows: Object.keys(shadows).length,
    },
};
fs.writeFileSync(path.join(specsDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`Generated ${registry.length} screens, ${manifest.totals.nodes} nodes, ${manifest.totals.icons} icons, ${manifest.totals.maps} maps.`);
console.log(`Tokens: ${manifest.totals.colors} colors, ${manifest.totals.typography} typography, ${manifest.totals.radii} radii, ${manifest.totals.shadows} shadows.`);
