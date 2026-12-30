import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 06-group-pin.json (1:556, الانضمام برمز PIN — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/group-pin.json.
export function GroupPinScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:556" style={styles.n_1_556}>
        <View testID="1:557" style={styles.n_1_557}>
          <View testID="1:558" style={styles.n_1_558}>
            <View testID="1:559" pointerEvents="none" style={styles.n_1_559}>
              <SvgXml xml={FIGMA_ICONS["1:559"]} width={32} height={32} />
            </View>
          </View>
          <View testID="1:562" style={styles.n_1_562}>
            <View testID="1:563" style={styles.n_1_563}>
              <Text testID="1:564" style={styles.n_1_564}>{"أدخل رمز PIN"}</Text>
            </View>
            <View testID="1:565" style={styles.n_1_565}>
              <Text testID="1:566" style={styles.n_1_566}>{"اطلب الرمز المكوّن من 6 أرقام من مدير العائلة\nللانضمام"}</Text>
            </View>
          </View>
          <View testID="1:567" style={styles.n_1_567}>
            <View testID="1:568" style={styles.n_1_568}>
              <View testID="1:569" style={styles.n_1_569}>
                <Text testID="1:570" style={styles.n_1_570}>{"4"}</Text>
              </View>
            </View>
            <View testID="1:571" style={styles.n_1_571}>
              <View testID="1:572" style={styles.n_1_572}>
                <Text testID="1:573" style={styles.n_1_573}>{"8"}</Text>
              </View>
            </View>
            <View testID="1:574" style={styles.n_1_574}>
              <View testID="1:575" style={styles.n_1_575}>
                <Text testID="1:576" style={styles.n_1_576}>{"2"}</Text>
              </View>
            </View>
            <View testID="1:577" style={styles.n_1_577}>
              <View testID="1:578" style={styles.n_1_578}>
                <Text testID="1:579" style={styles.n_1_579}>{"0"}</Text>
              </View>
            </View>
            <View testID="1:580" style={styles.n_1_580}>
              <View testID="1:581" style={styles.n_1_581}>
                <Text testID="1:582" style={styles.n_1_582}>{"0"}</Text>
              </View>
            </View>
            <View testID="1:583" style={styles.n_1_583}>
              <View testID="1:584" style={styles.n_1_584}>
                <Text testID="1:585" style={styles.n_1_585}>{"0"}</Text>
              </View>
            </View>
          </View>
          <View testID="1:586" style={styles.n_1_586}>
            <View testID="1:587" style={styles.n_1_587}>
              <View testID="1:588" style={styles.n_1_588}>
                <Text testID="1:589" style={styles.n_1_589}>{"انضمام للمجموعة"}</Text>
              </View>
              <Pressable testID="1:590" accessibilityRole="button" accessibilityLabel={"Link"} onPress={() => router.push("/add-group")} style={styles.n_1_590}>
                <Text testID="1:591" style={styles.n_1_591}>{"إلغاء"}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_556: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.white },
        n_1_557: { position: 'absolute', left: 16, top: 252, width: 358, height: 380 },
        n_1_558: { position: 'absolute', left: 147, top: 0, width: 64, height: 64, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.full },
        n_1_559: { position: 'absolute', left: 16, top: 16, width: 32, height: 32 },
        n_1_562: { position: 'absolute', left: 44.22, top: 80, width: 269.56, height: 84 },
        n_1_563: { position: 'absolute', left: 0, top: 0, width: 269.56, height: 32 },
        n_1_564: { position: 'absolute', left: 67.485, top: 0, width: 134.59, height: 32, ...T.typography.heading, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_565: { position: 'absolute', left: 0, top: 36, width: 269.56, height: 48 },
        n_1_566: { position: 'absolute', left: 0, top: 0, width: 269.56, height: 48, ...T.typography.body, color: T.colors.muted, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_567: { position: 'absolute', left: 15, top: 180, width: 328, height: 64 },
        n_1_568: { position: 'absolute', left: 0, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.black, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.sm },
        n_1_569: { position: 'absolute', left: 14, top: 10, width: 20, height: 36 },
        n_1_570: { position: 'absolute', left: 2.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.black, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_571: { position: 'absolute', left: 56, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.black, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.sm },
        n_1_572: { position: 'absolute', left: 14, top: 10, width: 20, height: 36 },
        n_1_573: { position: 'absolute', left: 2.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.black, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_574: { position: 'absolute', left: 112, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.black, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.sm },
        n_1_575: { position: 'absolute', left: 14, top: 10, width: 20, height: 36 },
        n_1_576: { position: 'absolute', left: 2.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.black, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_577: { position: 'absolute', left: 168, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.lineStrong, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.sm },
        n_1_578: { position: 'absolute', left: 13, top: 10, width: 22, height: 36 },
        n_1_579: { position: 'absolute', left: 3.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.neutral500, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_580: { position: 'absolute', left: 224, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.lineStrong, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.sm },
        n_1_581: { position: 'absolute', left: 13, top: 10, width: 22, height: 36 },
        n_1_582: { position: 'absolute', left: 3.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.neutral500, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_583: { position: 'absolute', left: 280, top: 8, width: 48, height: 56, backgroundColor: T.colors.white, borderColor: T.colors.lineStrong, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.sm },
        n_1_584: { position: 'absolute', left: 13, top: 10, width: 22, height: 36 },
        n_1_585: { position: 'absolute', left: 3.795, top: 0, width: 14.41, height: 36, ...T.typography.pinDigit, color: T.colors.neutral500, textAlign: 'center', writingDirection: 'ltr', includeFontPadding: false },
        n_1_586: { position: 'absolute', left: 0, top: 260, width: 358, height: 120 },
        n_1_587: { position: 'absolute', left: 0, top: 8, width: 358, height: 112 },
        n_1_588: { position: 'absolute', left: 0, top: 0, width: 358, height: 56, backgroundColor: T.colors.black, borderRadius: T.radii.sm },
        n_1_589: { position: 'absolute', left: 129.28, top: 19.5, width: 99.44, height: 16, ...T.typography.label, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_590: { position: 'absolute', left: 0, top: 64, width: 358, height: 48, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.sm },
        n_1_591: { position: 'absolute', left: 166.835, top: 15.5, width: 24.33, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
});
