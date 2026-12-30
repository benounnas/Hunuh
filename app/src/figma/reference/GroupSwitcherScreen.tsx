import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS, FIGMA_MAPS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 05-group-switcher.json (1:465, تبديل المجموعة — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/group-switcher.json.
export function GroupSwitcherScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:465" style={styles.n_1_465}>
        <View testID="1:466" style={styles.n_1_466}>
          <View testID="1:467" style={styles.n_1_467}>
            <View testID="1:468" style={styles.n_1_468}>
              <View testID="1:469" style={styles.n_1_469}>
                <SvgXml xml={FIGMA_MAPS["map-switcher"]} width={390} height={820} />
              </View>
            </View>
            <View testID="1:477" style={styles.n_1_477}>
              <View testID="1:478" style={styles.n_1_478}></View>
              <View testID="1:479" style={styles.n_1_479}>
                <View testID="1:480" style={styles.n_1_480}>
                  <View testID="1:481" pointerEvents="none" style={styles.n_1_481}>
                    <SvgXml xml={FIGMA_ICONS["1:481"]} width={20} height={20} />
                  </View>
                </View>
              </View>
              <View testID="1:484" style={styles.n_1_484}>
                <Text testID="1:485" style={styles.n_1_485}>{"ابحث عن فرد في العائلة"}</Text>
              </View>
              <Pressable testID="1:486" accessibilityRole="button" accessibilityLabel={"Link - إغلاق قائمة المجموعات"} onPress={() => router.push("/")} style={styles.n_1_486}>
                <View testID="1:487" style={styles.n_1_487}>
                  <Text testID="1:488" style={styles.n_1_488}>{"ع"}</Text>
                </View>
              </Pressable>
            </View>
            <View testID="1:489" style={styles.n_1_489}>
              <View testID="1:490" style={styles.n_1_490}>
                <Pressable testID="1:491" accessibilityRole="button" accessibilityLabel={"Link - إغلاق"} onPress={() => router.push("/")} style={styles.n_1_491}>
                  <View testID="1:492" pointerEvents="none" style={styles.n_1_492}>
                    <SvgXml xml={FIGMA_ICONS["1:492"]} width={20} height={20} />
                  </View>
                </Pressable>
                <View testID="1:495" style={styles.n_1_495}>
                  <Text testID="1:496" style={styles.n_1_496}>{"المجموعات"}</Text>
                </View>
              </View>
              <View testID="1:497" style={styles.n_1_497}>
                <View testID="1:498" pointerEvents="none" style={styles.n_1_498}>
                  <SvgXml xml={FIGMA_ICONS["1:498"]} width={20} height={20} />
                </View>
                <View testID="1:500" style={styles.n_1_500}>
                  <View testID="1:501" style={styles.n_1_501}>
                    <View testID="1:502" style={styles.n_1_502}>
                      <Text testID="1:503" style={styles.n_1_503}>{"عائلة بن علي"}</Text>
                    </View>
                    <View testID="1:504" style={styles.n_1_504}>
                      <Text testID="1:505" style={styles.n_1_505}>{"4 أفراد، نشطة الآن"}</Text>
                    </View>
                  </View>
                  <View testID="1:506" style={styles.n_1_506}>
                    <Text testID="1:507" style={styles.n_1_507}>{"ع"}</Text>
                  </View>
                </View>
              </View>
              <View testID="1:508" style={styles.n_1_508}></View>
              <View testID="1:509" style={styles.n_1_509}>
                <Pressable testID="1:510" accessibilityRole="button" accessibilityLabel={"Link"} onPress={() => router.push("/")} style={styles.n_1_510}>
                  <View testID="1:511" style={styles.n_1_511}>
                    <View testID="1:512" style={styles.n_1_512}>
                      <View testID="1:513" style={styles.n_1_513}>
                        <Text testID="1:514" style={styles.n_1_514}>{"الدار (الجزائر)"}</Text>
                      </View>
                      <View testID="1:515" style={styles.n_1_515}>
                        <Text testID="1:516" style={styles.n_1_516}>{"6 أفراد"}</Text>
                      </View>
                    </View>
                    <View testID="1:517" style={styles.n_1_517}>
                      <Text testID="1:518" style={styles.n_1_518}>{"د"}</Text>
                    </View>
                  </View>
                </Pressable>
                <View testID="1:519" style={styles.n_1_519}></View>
                <Pressable testID="1:520" accessibilityRole="button" accessibilityLabel={"Link"} onPress={() => router.push("/")} style={styles.n_1_520}>
                  <View testID="1:521" style={styles.n_1_521}>
                    <View testID="1:522" style={styles.n_1_522}>
                      <View testID="1:523" style={styles.n_1_523}>
                        <Text testID="1:524" style={styles.n_1_524}>{"مجموعة العمرة (مكة)"}</Text>
                      </View>
                      <View testID="1:525" style={styles.n_1_525}>
                        <Text testID="1:526" style={styles.n_1_526}>{"8 أفراد"}</Text>
                      </View>
                    </View>
                    <View testID="1:527" style={styles.n_1_527}>
                      <Text testID="1:528" style={styles.n_1_528}>{"م"}</Text>
                    </View>
                  </View>
                </Pressable>
              </View>
              <View testID="1:529" style={styles.n_1_529}></View>
              <Pressable testID="1:530" accessibilityRole="button" accessibilityLabel={"Link - Add Group Action (Gmail \"Add another account\" style)"} onPress={() => router.push("/add-group")} style={styles.n_1_530}>
                <View testID="1:531" style={styles.n_1_531}>
                  <Text testID="1:532" style={styles.n_1_532}>{"إضافة مجموعة"}</Text>
                </View>
                <View testID="1:533" style={styles.n_1_533}>
                  <View testID="1:534" pointerEvents="none" style={styles.n_1_534}>
                    <SvgXml xml={FIGMA_ICONS["1:534"]} width={20} height={20} />
                  </View>
                </View>
              </Pressable>
            </View>
          </View>
          <View testID="1:537" style={styles.n_1_537}>
            <View testID="1:538" style={styles.n_1_538}>
              <Pressable testID="1:539" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/vpn")} style={styles.n_1_539}>
                <View testID="1:540" pointerEvents="none" style={styles.n_1_540}>
                  <SvgXml xml={FIGMA_ICONS["1:540"]} width={24} height={24} />
                </View>
                <View testID="1:543" style={styles.n_1_543}>
                  <Text testID="1:544" style={styles.n_1_544}>{"VPN"}</Text>
                </View>
              </Pressable>
              <Pressable testID="1:545" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/")} style={styles.n_1_545}>
                <View testID="1:546" pointerEvents="none" style={styles.n_1_546}>
                  <SvgXml xml={FIGMA_ICONS["1:546"]} width={24} height={24} />
                </View>
                <View testID="1:548" style={styles.n_1_548}>
                  <Text testID="1:549" style={styles.n_1_549}>{"الخريطة"}</Text>
                </View>
              </Pressable>
              <Pressable testID="1:550" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/settings")} style={styles.n_1_550}>
                <View testID="1:551" pointerEvents="none" style={styles.n_1_551}>
                  <SvgXml xml={FIGMA_ICONS["1:551"]} width={24} height={24} />
                </View>
                <View testID="1:553" style={styles.n_1_553}>
                  <Text testID="1:554" style={styles.n_1_554}>{"الإعدادات"}</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
        <View testID="1:555" pointerEvents="none" style={styles.n_1_555}></View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_465: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.white },
        n_1_466: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.surfaceMuted },
        n_1_467: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_468: { position: 'absolute', left: 0, top: 0, width: 390, height: 820, backgroundColor: T.colors.surfaceMuted },
        n_1_469: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_477: { position: 'absolute', left: 16, top: 16, width: 358, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_478: { position: 'absolute', left: 0, top: 0, width: 358, height: 56, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_479: { position: 'absolute', left: 9, top: 18, width: 36, height: 20 },
        n_1_480: { position: 'absolute', left: 8, top: 0, width: 20, height: 20 },
        n_1_481: { position: 'absolute', left: 0, top: 0, width: 20, height: 20 },
        n_1_484: { position: 'absolute', left: 53, top: 16, width: 240, height: 24 },
        n_1_485: { position: 'absolute', left: 104.89, top: 0, width: 135.11, height: 24, ...T.typography.body, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_486: { position: 'absolute', left: 301, top: 4, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_487: { position: 'absolute', left: 4, top: 4, width: 40, height: 40, backgroundColor: T.colors.black, borderRadius: T.radii.full },
        n_1_488: { position: 'absolute', left: 14.14, top: 6.5, width: 11.72, height: 27, ...T.typography.markerInitial, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_489: { position: 'absolute', left: 16, top: 84, width: 358, height: 358, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.xl, boxShadow: T.shadows.shadowLg },
        n_1_490: { position: 'absolute', left: 1, top: 1, width: 356, height: 61, backgroundColor: T.colors.surfaceMuted, borderColor: T.colors.line, borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_491: { position: 'absolute', left: 16, top: 12, width: 36, height: 36, borderRadius: T.radii.full },
        n_1_492: { position: 'absolute', left: 8, top: 8, width: 20, height: 20 },
        n_1_495: { position: 'absolute', left: 276.53, top: 22, width: 63.47, height: 16 },
        n_1_496: { position: 'absolute', left: 0, top: 0, width: 63.47, height: 16, ...T.typography.label, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_497: { position: 'absolute', left: 1, top: 62, width: 356, height: 80, backgroundColor: T.colors.white },
        n_1_498: { position: 'absolute', left: 16, top: 30, width: 20, height: 20 },
        n_1_500: { position: 'absolute', left: 183.25, top: 16, width: 156.75, height: 48 },
        n_1_501: { position: 'absolute', left: 0, top: 0, width: 96.75, height: 48 },
        n_1_502: { position: 'absolute', left: 0, top: 0, width: 96.75, height: 24 },
        n_1_503: { position: 'absolute', left: 16.52, top: 0, width: 80.23, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_504: { position: 'absolute', left: 0, top: 28, width: 96.75, height: 20 },
        n_1_505: { position: 'absolute', left: 0, top: 0, width: 96.75, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_506: { position: 'absolute', left: 108.75, top: 0, width: 48, height: 48, backgroundColor: T.colors.black, borderRadius: T.radii.full },
        n_1_507: { position: 'absolute', left: 18.14, top: 10.5, width: 11.72, height: 27, ...T.typography.markerInitial, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_508: { position: 'absolute', left: 1, top: 142, width: 356, height: 1, backgroundColor: T.colors.line },
        n_1_509: { position: 'absolute', left: 1, top: 143, width: 356, height: 145, backgroundColor: T.colors.white },
        n_1_510: { position: 'absolute', left: 0, top: 0, width: 356, height: 72 },
        n_1_511: { position: 'absolute', left: 205.28, top: 12, width: 134.72, height: 48 },
        n_1_512: { position: 'absolute', left: 0, top: 0, width: 78.72, height: 48 },
        n_1_513: { position: 'absolute', left: 0, top: 0, width: 78.72, height: 24 },
        n_1_514: { position: 'absolute', left: 0, top: 0, width: 78.72, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_515: { position: 'absolute', left: 0, top: 28, width: 78.72, height: 20 },
        n_1_516: { position: 'absolute', left: 43.39, top: 0, width: 35.33, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_517: { position: 'absolute', left: 90.72, top: 2, width: 44, height: 44, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.full },
        n_1_518: { position: 'absolute', left: 17.515, top: 8.5, width: 8.97, height: 27, ...T.typography.avatarLarge, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_519: { position: 'absolute', left: 16, top: 72, width: 324, height: 1, backgroundColor: T.colors.line },
        n_1_520: { position: 'absolute', left: 0, top: 73, width: 356, height: 72 },
        n_1_521: { position: 'absolute', left: 150.44, top: 12, width: 189.56, height: 48 },
        n_1_522: { position: 'absolute', left: 0, top: 0, width: 133.56, height: 48 },
        n_1_523: { position: 'absolute', left: 0, top: 0, width: 133.56, height: 24 },
        n_1_524: { position: 'absolute', left: 0, top: 0, width: 133.56, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_525: { position: 'absolute', left: 0, top: 28, width: 133.56, height: 20 },
        n_1_526: { position: 'absolute', left: 98.23, top: 0, width: 35.33, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_527: { position: 'absolute', left: 145.56, top: 2, width: 44, height: 44, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.full },
        n_1_528: { position: 'absolute', left: 16.625, top: 8.5, width: 10.75, height: 27, ...T.typography.avatarLarge, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_529: { position: 'absolute', left: 1, top: 288, width: 356, height: 1, backgroundColor: T.colors.line },
        n_1_530: { position: 'absolute', left: 1, top: 289, width: 356, height: 68 },
        n_1_531: { position: 'absolute', left: 189.3, top: 22, width: 94.7, height: 24 },
        n_1_532: { position: 'absolute', left: 0, top: 0, width: 94.7, height: 24, ...T.typography.bodyStrong, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_533: { position: 'absolute', left: 296, top: 12, width: 44, height: 44, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_534: { position: 'absolute', left: 12, top: 12, width: 20, height: 20 },
        n_1_537: { position: 'absolute', left: 0, top: 820, width: 390, height: 64, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_538: { position: 'absolute', left: 0, top: 1, width: 390, height: 63 },
        n_1_539: { position: 'absolute', left: 0, top: 0, width: 130, height: 63 },
        n_1_540: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_543: { position: 'absolute', left: 51.21, top: 37.5, width: 27.58, height: 16 },
        n_1_544: { position: 'absolute', left: 0, top: 0, width: 27.58, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'ltr', includeFontPadding: false },
        n_1_545: { position: 'absolute', left: 130, top: 0, width: 130, height: 63 },
        n_1_546: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_548: { position: 'absolute', left: 43.405, top: 37.5, width: 43.19, height: 16 },
        n_1_549: { position: 'absolute', left: 0, top: 0, width: 43.19, height: 16, ...T.typography.labelMedium, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_550: { position: 'absolute', left: 260, top: 0, width: 130, height: 63 },
        n_1_551: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_553: { position: 'absolute', left: 39.51, top: 37.5, width: 50.98, height: 16 },
        n_1_554: { position: 'absolute', left: 0, top: 0, width: 50.98, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_555: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.scrim },
});
