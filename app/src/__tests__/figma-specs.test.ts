import fs from 'node:fs';
import path from 'node:path';

import { Tokens } from '@/design/tokens';
import { FIGMA_ICONS, FIGMA_MAPS } from '@/figma/assets';
import { FIGMA_SCREENS } from '@/figma/registry';

type SpecNode = {
    id: string;
    name: string;
    type: string;
    absoluteBoundingBox: { x: number; y: number; width: number; height: number };
    _meta: { parentId: string | null; depth: number; left: number; top: number; width: number; height: number };
    design: {
        fills: { type: string; token?: string }[];
        strokes: { type: string; token?: string }[];
        typography: { token: string; colorToken: string | null } | null;
        radius: string | null;
        shadows: string[];
        asset: string | null;
    };
    children?: SpecNode[];
};

type ScreenSpec = {
    screen: { slug: string; title: string; frameId: string; width: number; height: number; route: string; source: string };
    root: SpecNode;
};

const appRoot = path.resolve(__dirname, '..', '..');
const specsDir = path.join(appRoot, 'src', 'figma', 'specs');
const screensDir = path.join(appRoot, 'src', 'figma', 'reference');

function walk(node: SpecNode, visit: (node: SpecNode) => void) {
    visit(node);
    for (const child of node.children ?? []) walk(child, visit);
}

function loadSpec(slug: string): ScreenSpec {
    return JSON.parse(fs.readFileSync(path.join(specsDir, `${slug}.json`), 'utf8')) as ScreenSpec;
}

describe('Figma screens', () => {
    test('reads all 9 frames with the expected node totals', () => {
        expect(FIGMA_SCREENS).toHaveLength(9);
        expect(FIGMA_SCREENS.map((screen) => screen.frameId)).toEqual([
            '1:2',
            '1:198',
            '1:300',
            '1:414',
            '1:465',
            '1:556',
            '1:592',
            '1:705',
            '1:746',
        ]);
        const totalNodes = FIGMA_SCREENS.reduce((sum, screen) => sum + screen.nodeCount, 0);
        expect(totalNodes).toBe(645);
        for (const screen of FIGMA_SCREENS) {
            const spec = loadSpec(screen.slug);
            expect(spec.screen.frameId).toBe(screen.frameId);
            expect(spec.screen.width).toBe(screen.width);
            expect(spec.screen.height).toBe(screen.height);
            expect(spec.root.design).toBeDefined();
        }
    });

    test('every node has a specification with design system tokens and a React element', () => {
        const colorTokens = new Set(Object.keys(Tokens.colors));
        const typographyTokens = new Set(Object.keys(Tokens.typography));
        const radiusTokens = new Set(Object.keys(Tokens.radii));
        const shadowTokens = new Set(Object.keys(Tokens.shadows));
        const iconIds = new Set<string>();
        const mapKeys = new Set<string>();
        let total = 0;

        for (const meta of FIGMA_SCREENS) {
            const spec = loadSpec(meta.slug);
            const rawSource = path.join(appRoot, spec.screen.source);
            expect(fs.existsSync(rawSource)).toBe(true);
            const componentSource = fs.readFileSync(path.join(screensDir, `${meta.component}.tsx`), 'utf8');
            const seen = new Set<string>();
            let count = 0;

            walk(spec.root, (node) => {
                count += 1;
                expect(node.id).toBeTruthy();
                expect(seen.has(node.id)).toBe(false);
                seen.add(node.id);
                expect(node.name).toBeTruthy();
                expect(node.absoluteBoundingBox).toBeDefined();
                expect(node._meta.width).toBeCloseTo(node.absoluteBoundingBox.width, 2);
                expect(node._meta.height).toBeCloseTo(node.absoluteBoundingBox.height, 2);
                expect(node.design).toBeDefined();

                for (const fill of node.design.fills) {
                    if (fill.type === 'SOLID') {
                        expect(fill.token).toBeTruthy();
                        expect(colorTokens.has(fill.token!)).toBe(true);
                    }
                }
                for (const stroke of node.design.strokes) {
                    if (stroke.type === 'SOLID' || stroke.type === 'GRADIENT_DIAMOND') {
                        expect(stroke.token).toBeTruthy();
                        if (stroke.token) expect(colorTokens.has(stroke.token)).toBe(true);
                    }
                }
                if (node.type === 'TEXT') {
                    expect(node.design.typography).not.toBeNull();
                    expect(typographyTokens.has(node.design.typography!.token)).toBe(true);
                    if (node.design.typography!.colorToken) {
                        expect(colorTokens.has(node.design.typography!.colorToken)).toBe(true);
                    }
                }
                if (node.design.radius) expect(radiusTokens.has(node.design.radius)).toBe(true);
                for (const shadow of node.design.shadows) expect(shadowTokens.has(shadow)).toBe(true);
                if (node.design.asset === 'icon') iconIds.add(node.id);
                if (node.design.asset?.startsWith('map:')) mapKeys.add(node.design.asset.slice(4));

                const marker = `testID="${node.id}"`;
                const occurrences = componentSource.split(marker).length - 1;
                expect(occurrences).toBe(1);
            });

            total += count;
            expect(count).toBe(meta.nodeCount);
        }

        expect(total).toBe(645);
        expect(iconIds.size).toBe(Object.keys(FIGMA_ICONS).length);
        expect(iconIds.size).toBe(68);
        expect(mapKeys.size).toBe(Object.keys(FIGMA_MAPS).length);
        expect(mapKeys.size).toBe(4);
    });

    test('design system tokens are populated from the Figma frames', () => {
        expect(Object.keys(Tokens.colors).length).toBeGreaterThanOrEqual(40);
        expect(Tokens.colors.ink).toBe('#000000');
        expect(Tokens.colors.accent).toBe('#276EF1');
        expect(Tokens.colors.success).toBe('#0E8345');
        expect(Tokens.colors.danger).toBe('#DE1135');
        expect(Tokens.colors.surfaceMuted).toBe('#F3F3F3');
        expect(Tokens.typography.body.fontFamily).toBe('IBMPlexSansArabic_400Regular');
        expect(Tokens.typography.body.fontSize).toBe(16);
        expect(Tokens.typography.body.lineHeight).toBe(24);
        expect(Tokens.typography.heading.fontFamily).toBe('IBMPlexSansArabic_700Bold');
        expect(Tokens.typography.heading.fontSize).toBe(24);
        expect(Tokens.typography.label.fontFamily).toBe('IBMPlexSansArabic_600SemiBold');
        expect(Tokens.radii.full).toBe(9999);
        expect(Tokens.radii.xl).toBe(16);
        expect(Tokens.shadows.shadowMd).toContain('0px 4px 6px -1px rgba(0,0,0,0.102)');
    });
});
