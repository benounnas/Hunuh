import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 04-vpn.json (1:414, VPN — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/vpn.json.
export function VpnScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:414" style={styles.n_1_414}>
        <View testID="1:415" style={styles.n_1_415}>
          <View testID="1:416" style={styles.n_1_416}>
            <View testID="1:417" style={styles.n_1_417}>
              <Text testID="1:418" style={styles.n_1_418}>{"نحن متصلون"}</Text>
            </View>
            <View testID="1:419" style={styles.n_1_419}>
              <View testID="1:420" style={styles.n_1_420}>
                <View testID="1:421" style={styles.n_1_421}>
                  <View testID="1:422" pointerEvents="none" style={styles.n_1_422}>
                    <SvgXml xml={FIGMA_ICONS["1:422"]} width={48} height={48} />
                  </View>
                </View>
              </View>
            </View>
            <View testID="1:425" style={styles.n_1_425}>
              <Text testID="1:426" style={styles.n_1_426}>{"اضغط على الزر لإيقاف الاتصال"}</Text>
            </View>
          </View>
          <View testID="1:427" style={styles.n_1_427}>
            <View testID="1:428" style={styles.n_1_428}>
              <View testID="1:429" style={styles.n_1_429}>
                <View testID="1:430" style={styles.n_1_430}>
                  <Text testID="1:431" style={styles.n_1_431}>{"الرفع"}</Text>
                </View>
                <View testID="1:432" pointerEvents="none" style={styles.n_1_432}>
                  <SvgXml xml={FIGMA_ICONS["1:432"]} width={16} height={16} />
                </View>
              </View>
              <View testID="1:435" style={styles.n_1_435}>
                <Text testID="1:436" style={styles.n_1_436}>{"102.9 KB"}</Text>
              </View>
            </View>
            <View testID="1:437" style={styles.n_1_437}>
              <View testID="1:438" style={styles.n_1_438}>
                <View testID="1:439" style={styles.n_1_439}>
                  <Text testID="1:440" style={styles.n_1_440}>{"التنزيل"}</Text>
                </View>
                <View testID="1:441" pointerEvents="none" style={styles.n_1_441}>
                  <SvgXml xml={FIGMA_ICONS["1:441"]} width={16} height={16} />
                </View>
              </View>
              <View testID="1:444" style={styles.n_1_444}>
                <Text testID="1:445" style={styles.n_1_445}>{"356.4 KB"}</Text>
              </View>
            </View>
          </View>
        </View>
        <View testID="1:446" style={styles.n_1_446}>
          <View testID="1:447" style={styles.n_1_447}>
            <Pressable testID="1:448" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/vpn")} style={styles.n_1_448}>
              <View testID="1:449" pointerEvents="none" style={styles.n_1_449}>
                <SvgXml xml={FIGMA_ICONS["1:449"]} width={24} height={24} />
              </View>
              <View testID="1:451" style={styles.n_1_451}>
                <Text testID="1:452" style={styles.n_1_452}>{"VPN"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:453" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/")} style={styles.n_1_453}>
              <View testID="1:454" pointerEvents="none" style={styles.n_1_454}>
                <SvgXml xml={FIGMA_ICONS["1:454"]} width={24} height={24} />
              </View>
              <View testID="1:458" style={styles.n_1_458}>
                <Text testID="1:459" style={styles.n_1_459}>{"الخريطة"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:460" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/settings")} style={styles.n_1_460}>
              <View testID="1:461" pointerEvents="none" style={styles.n_1_461}>
                <SvgXml xml={FIGMA_ICONS["1:461"]} width={24} height={24} />
              </View>
              <View testID="1:463" style={styles.n_1_463}>
                <Text testID="1:464" style={styles.n_1_464}>{"الإعدادات"}</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_414: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.white },
        n_1_415: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_416: { position: 'absolute', left: 16, top: 16, width: 358, height: 719 },
        n_1_417: { position: 'absolute', left: 84.905, top: 199.5, width: 188.19, height: 44 },
        n_1_418: { position: 'absolute', left: 0, top: 0, width: 188.19, height: 44, ...T.typography.wordmark, color: T.colors.success, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_419: { position: 'absolute', left: 67, top: 259.5, width: 224, height: 224, backgroundColor: T.colors.successTint, borderColor: T.colors.successAt30, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_420: { position: 'absolute', left: 32, top: 32, width: 160, height: 160, backgroundColor: T.colors.successSoft, borderRadius: T.radii.full },
        n_1_421: { position: 'absolute', left: 24, top: 24, width: 112, height: 112, backgroundColor: T.colors.success, borderRadius: T.radii.full, boxShadow: T.shadows.shadowSm },
        n_1_422: { position: 'absolute', left: 32, top: 32, width: 48, height: 48 },
        n_1_425: { position: 'absolute', left: 101.795, top: 499.5, width: 154.41, height: 20 },
        n_1_426: { position: 'absolute', left: 0, top: 0, width: 154.41, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_427: { position: 'absolute', left: 16, top: 735, width: 358, height: 69, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_428: { position: 'absolute', left: 0, top: 13, width: 179, height: 44 },
        n_1_429: { position: 'absolute', left: 65.91, top: 0, width: 47.18, height: 16 },
        n_1_430: { position: 'absolute', left: 0, top: 0, width: 27.19, height: 16 },
        n_1_431: { position: 'absolute', left: 0, top: 0, width: 27.19, height: 16, ...T.typography.label, color: T.colors.warning, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_432: { position: 'absolute', left: 31.18, top: 0, width: 16, height: 16 },
        n_1_435: { position: 'absolute', left: 55.295, top: 20, width: 68.41, height: 24 },
        n_1_436: { position: 'absolute', left: 0, top: 0, width: 68.41, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'left', writingDirection: 'ltr', includeFontPadding: false },
        n_1_437: { position: 'absolute', left: 179, top: 13, width: 179, height: 44, borderColor: T.colors.line, borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 1 },
        n_1_438: { position: 'absolute', left: 62.06, top: 0, width: 55.88, height: 16 },
        n_1_439: { position: 'absolute', left: 0, top: 0, width: 35.88, height: 16 },
        n_1_440: { position: 'absolute', left: 0, top: 0, width: 35.88, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_441: { position: 'absolute', left: 39.88, top: 0, width: 16, height: 16 },
        n_1_444: { position: 'absolute', left: 55.795, top: 20, width: 68.41, height: 24 },
        n_1_445: { position: 'absolute', left: 0, top: 0, width: 68.41, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'left', writingDirection: 'ltr', includeFontPadding: false },
        n_1_446: { position: 'absolute', left: 0, top: 820, width: 390, height: 64, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_447: { position: 'absolute', left: 0, top: 1, width: 390, height: 63 },
        n_1_448: { position: 'absolute', left: 0, top: 0, width: 130, height: 63 },
        n_1_449: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_451: { position: 'absolute', left: 51.21, top: 37.5, width: 27.58, height: 16 },
        n_1_452: { position: 'absolute', left: 0, top: 0, width: 27.58, height: 16, ...T.typography.labelMedium, color: T.colors.accent, textAlign: 'right', writingDirection: 'ltr', includeFontPadding: false },
        n_1_453: { position: 'absolute', left: 130, top: 0, width: 130, height: 63 },
        n_1_454: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_458: { position: 'absolute', left: 43.405, top: 37.5, width: 43.19, height: 16 },
        n_1_459: { position: 'absolute', left: 0, top: 0, width: 43.19, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_460: { position: 'absolute', left: 260, top: 0, width: 130, height: 63 },
        n_1_461: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_463: { position: 'absolute', left: 39.51, top: 37.5, width: 50.98, height: 16 },
        n_1_464: { position: 'absolute', left: 0, top: 0, width: 50.98, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
});
