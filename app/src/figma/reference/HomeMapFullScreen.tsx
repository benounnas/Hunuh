import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS, FIGMA_MAPS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 02-home-map-full.json (1:198, الخريطة الكاملة — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/home-map-full.json.
export function HomeMapFullScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:198" style={styles.n_1_198}>
        <View testID="1:199" style={styles.n_1_199}>
          <View testID="1:200" style={styles.n_1_200}>
            <View testID="1:201" style={styles.n_1_201}>
              <SvgXml xml={FIGMA_MAPS["map-home-full"]} width={390} height={820} />
              <View testID="1:217" style={styles.n_1_217}>
                <Text testID="1:218" style={styles.n_1_218}>{"المسجد الحرام"}</Text>
              </View>
              <View testID="1:219" style={styles.n_1_219}>
                <Text testID="1:220" style={styles.n_1_220}>{"شارع إبراهيم الخليل"}</Text>
              </View>
              <View testID="1:221" style={styles.n_1_221}>
                <Text testID="1:222" style={styles.n_1_222}>{"أجياد"}</Text>
              </View>
              <View testID="1:223" style={styles.n_1_223}>
                <Text testID="1:224" style={styles.n_1_224}>{"طريق الملك فهد"}</Text>
              </View>
            </View>
            <View testID="1:225" style={styles.n_1_225}>
              <View testID="1:226" style={styles.n_1_226}></View>
              <View testID="1:227" style={styles.n_1_227}></View>
            </View>
            <Pressable testID="1:228" accessibilityRole="button" accessibilityLabel={"Button - موقع الحاج محمد: متصل الآن"} onPress={() => router.push("/navigate-to-member")} style={styles.n_1_228}>
              <View testID="1:229" style={styles.n_1_229}>
                <View testID="1:230" style={styles.n_1_230}></View>
                <Text testID="1:231" style={styles.n_1_231}>{"م"}</Text>
              </View>
              <View testID="1:232" style={styles.n_1_232}>
                <View testID="1:233" style={styles.n_1_233}></View>
              </View>
            </Pressable>
            <Pressable testID="1:234" accessibilityRole="button" accessibilityLabel={"Button - موقع الحاجة فاطمة: متصل الآن"} onPress={() => router.push("/navigate-to-member")} style={styles.n_1_234}>
              <View testID="1:235" style={styles.n_1_235}>
                <View testID="1:236" style={styles.n_1_236}></View>
                <Text testID="1:237" style={styles.n_1_237}>{"ف"}</Text>
              </View>
              <View testID="1:238" style={styles.n_1_238}>
                <View testID="1:239" style={styles.n_1_239}></View>
              </View>
            </Pressable>
          </View>
          <View testID="1:240" style={styles.n_1_240}>
            <View testID="1:241" style={styles.n_1_241}>
              <View testID="1:242" style={styles.n_1_242}>
                <View testID="1:243" style={styles.n_1_243}></View>
                <View testID="1:244" pointerEvents="none" style={styles.n_1_244}>
                  <SvgXml xml={FIGMA_ICONS["1:244"]} width={24} height={24} />
                </View>
              </View>
              <View testID="1:251" style={styles.n_1_251}>
                <View testID="1:252" pointerEvents="none" style={styles.n_1_252}>
                  <SvgXml xml={FIGMA_ICONS["1:252"]} width={16} height={16} />
                </View>
              </View>
            </View>
          </View>
          <View testID="1:257" style={styles.n_1_257}>
            <View testID="1:258" style={styles.n_1_258}></View>
            <Pressable testID="1:259" accessibilityRole="button" accessibilityLabel={"Link - ابحث عن فرد في العائلة"} onPress={() => router.push("/member-search")} style={styles.n_1_259}>
              <View testID="1:260" style={styles.n_1_260}>
                <View testID="1:261" pointerEvents="none" style={styles.n_1_261}>
                  <SvgXml xml={FIGMA_ICONS["1:261"]} width={20} height={20} />
                </View>
              </View>
              <View testID="1:264" style={styles.n_1_264}>
                <Text testID="1:265" style={styles.n_1_265}>{"ابحث عن فرد في العائلة"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:266" accessibilityRole="button" accessibilityLabel={"Button dialog - تبديل المجموعة النشطة: عائلة بن علي"} onPress={() => router.push("/group-switcher")} style={styles.n_1_266}>
              <View testID="1:267" style={styles.n_1_267}>
                <Text testID="1:268" style={styles.n_1_268}>{"ع"}</Text>
              </View>
            </Pressable>
          </View>
          <View testID="1:269" style={styles.n_1_269}>
            <View testID="1:270" style={styles.n_1_270}></View>
            <View testID="1:271" style={styles.n_1_271}>
              <View testID="1:272" style={styles.n_1_272}></View>
            </View>
            <View testID="1:273" style={styles.n_1_273}>
              <View testID="1:274" style={styles.n_1_274}>
                <Pressable testID="1:275" accessibilityRole="button" accessibilityLabel={"Button - إغلاق القائمة لعرض الخريطة كاملة"} onPress={() => router.push("/")} style={styles.n_1_275}>
                  <View testID="1:276" pointerEvents="none" style={styles.n_1_276}>
                    <SvgXml xml={FIGMA_ICONS["1:276"]} width={20} height={20} />
                  </View>
                </Pressable>
                <Pressable testID="1:279" accessibilityRole="button" accessibilityLabel={"Button - توسيع القائمة لملء الشاشة"} onPress={() => router.push("/")} style={styles.n_1_279}>
                  <View testID="1:280" pointerEvents="none" style={styles.n_1_280}>
                    <SvgXml xml={FIGMA_ICONS["1:280"]} width={20} height={20} />
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
        <View testID="1:282" style={styles.n_1_282}>
          <View testID="1:283" style={styles.n_1_283}>
            <Pressable testID="1:284" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/vpn")} style={styles.n_1_284}>
              <View testID="1:285" pointerEvents="none" style={styles.n_1_285}>
                <SvgXml xml={FIGMA_ICONS["1:285"]} width={24} height={24} />
              </View>
              <View testID="1:288" style={styles.n_1_288}>
                <Text testID="1:289" style={styles.n_1_289}>{"VPN"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:290" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/")} style={styles.n_1_290}>
              <View testID="1:291" pointerEvents="none" style={styles.n_1_291}>
                <SvgXml xml={FIGMA_ICONS["1:291"]} width={24} height={24} />
              </View>
              <View testID="1:293" style={styles.n_1_293}>
                <Text testID="1:294" style={styles.n_1_294}>{"الخريطة"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:295" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/settings")} style={styles.n_1_295}>
              <View testID="1:296" pointerEvents="none" style={styles.n_1_296}>
                <SvgXml xml={FIGMA_ICONS["1:296"]} width={24} height={24} />
              </View>
              <View testID="1:298" style={styles.n_1_298}>
                <Text testID="1:299" style={styles.n_1_299}>{"الإعدادات"}</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_198: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.surfaceMuted },
        n_1_199: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_200: { position: 'absolute', left: 0, top: 0, width: 390, height: 820, backgroundColor: T.colors.surfaceMuted },
        n_1_201: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_217: { position: 'absolute', left: 120.075, top: 327.333, width: 149.849, height: 38 },
        n_1_218: { position: 'absolute', left: 0, top: 0, width: 149.849, height: 38, ...T.typography.mapLandmarkLarge, color: T.colors.black, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_219: { position: 'absolute', left: -166.777, top: 305, width: 165.173, height: 32 },
        n_1_220: { position: 'absolute', left: 0, top: 0, width: 165.173, height: 32, ...T.typography.mapDistrict, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_221: { position: 'absolute', left: 449.142, top: 336.238, width: 42.287, height: 32 },
        n_1_222: { position: 'absolute', left: 0, top: 0, width: 42.287, height: 32, ...T.typography.mapDistrict, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_223: { position: 'absolute', left: 132.143, top: 451.476, width: 125.714, height: 29 },
        n_1_224: { position: 'absolute', left: 0, top: 0, width: 125.714, height: 29, ...T.typography.mapRoadTitle, color: T.colors.muted, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_225: { position: 'absolute', left: 162, top: 357.19, width: 40, height: 40 },
        n_1_226: { position: 'absolute', left: 0, top: 0, width: 40, height: 40, backgroundColor: T.colors.accentSoft, borderRadius: T.radii.full, opacity: 0.8 },
        n_1_227: { position: 'absolute', left: 12, top: 12, width: 16, height: 16, backgroundColor: T.colors.accent, borderColor: T.colors.white, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.full, boxShadow: T.shadows.shadowSm },
        n_1_228: { position: 'absolute', left: 222, top: 202.09, width: 48, height: 55 },
        n_1_229: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.success, borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3, borderRadius: T.radii.full },
        n_1_230: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_231: { position: 'absolute', left: 18.46, top: 10.5, width: 11.08, height: 27, ...T.typography.markerInitial, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_232: { position: 'absolute', left: 18, top: 48, width: 12, height: 7 },
        n_1_233: { position: 'absolute', left: 0, top: -1, width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderBottomWidth: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.colors.success },
        n_1_234: { position: 'absolute', left: 78, top: 251.3, width: 48, height: 55 },
        n_1_235: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.success, borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3, borderRadius: T.radii.full },
        n_1_236: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_237: { position: 'absolute', left: 15.5, top: 10.5, width: 17, height: 27, ...T.typography.markerInitial, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_238: { position: 'absolute', left: 18, top: 48, width: 12, height: 7 },
        n_1_239: { position: 'absolute', left: 0, top: -1, width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderBottomWidth: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.colors.success },
        n_1_240: { position: 'absolute', left: 0, top: 655, width: 390, height: 92 },
        n_1_241: { position: 'absolute', left: 16, top: 0, width: 48, height: 76 },
        n_1_242: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_243: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_244: { position: 'absolute', left: 12, top: 12, width: 24, height: 24 },
        n_1_251: { position: 'absolute', left: 12, top: 52, width: 24, height: 24, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_252: { position: 'absolute', left: 4, top: 4, width: 16, height: 16 },
        n_1_257: { position: 'absolute', left: 16, top: 16, width: 358, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_258: { position: 'absolute', left: 0, top: 0, width: 358, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_259: { position: 'absolute', left: 5, top: 2, width: 296, height: 44 },
        n_1_260: { position: 'absolute', left: 8, top: 2, width: 40, height: 40 },
        n_1_261: { position: 'absolute', left: 10, top: 10, width: 20, height: 20 },
        n_1_264: { position: 'absolute', left: 156.89, top: 10, width: 135.11, height: 24 },
        n_1_265: { position: 'absolute', left: 0, top: 0, width: 135.11, height: 24, ...T.typography.body, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_266: { position: 'absolute', left: 309, top: 2, width: 44, height: 44, borderRadius: T.radii.full },
        n_1_267: { position: 'absolute', left: 4, top: 4, width: 36, height: 36, backgroundColor: T.colors.black, borderRadius: T.radii.full },
        n_1_268: { position: 'absolute', left: 12.79, top: 6, width: 10.42, height: 24, ...T.typography.badgeInitial, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_269: { position: 'absolute', left: 0, top: 747, width: 390, height: 73, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_270: { position: 'absolute', left: 0, top: 0, width: 390, height: 73, backgroundColor: T.colors.shadowCarrier, boxShadow: T.shadows.shadowLg },
        n_1_271: { position: 'absolute', left: 0, top: 1, width: 390, height: 16 },
        n_1_272: { position: 'absolute', left: 175, top: 8, width: 40, height: 4, backgroundColor: T.colors.line, borderRadius: T.radii.full },
        n_1_273: { position: 'absolute', left: 0, top: 17, width: 390, height: 56 },
        n_1_274: { position: 'absolute', left: 16, top: 4, width: 100, height: 48 },
        n_1_275: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_276: { position: 'absolute', left: 14, top: 14, width: 20, height: 20 },
        n_1_279: { position: 'absolute', left: 52, top: 0, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_280: { position: 'absolute', left: 14, top: 14, width: 20, height: 20 },
        n_1_282: { position: 'absolute', left: 0, top: 820, width: 390, height: 64, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_283: { position: 'absolute', left: 0, top: 1, width: 390, height: 63 },
        n_1_284: { position: 'absolute', left: 0, top: 0, width: 130, height: 63 },
        n_1_285: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_288: { position: 'absolute', left: 51.21, top: 37.5, width: 27.58, height: 16 },
        n_1_289: { position: 'absolute', left: 0, top: 0, width: 27.58, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'ltr', includeFontPadding: false },
        n_1_290: { position: 'absolute', left: 130, top: 0, width: 130, height: 63 },
        n_1_291: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_293: { position: 'absolute', left: 43.405, top: 37.5, width: 43.19, height: 16 },
        n_1_294: { position: 'absolute', left: 0, top: 0, width: 43.19, height: 16, ...T.typography.labelMedium, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_295: { position: 'absolute', left: 260, top: 0, width: 130, height: 63 },
        n_1_296: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_298: { position: 'absolute', left: 39.51, top: 37.5, width: 50.98, height: 16 },
        n_1_299: { position: 'absolute', left: 0, top: 0, width: 50.98, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
});
