import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 08-add-group.json (1:705, إضافة مجموعة — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/add-group.json.
export function AddGroupScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:705" style={styles.n_1_705}>
        <View testID="1:706" style={styles.n_1_706}>
          <View testID="1:707" style={styles.n_1_707}>
            <Text testID="1:708" style={styles.n_1_708}>{"إضافة مجموعة"}</Text>
          </View>
          <Pressable testID="1:709" accessibilityRole="button" accessibilityLabel={"Link - رجوع"} onPress={() => router.push("/")} style={styles.n_1_709}>
            <View testID="1:710" pointerEvents="none" style={styles.n_1_710}>
              <SvgXml xml={FIGMA_ICONS["1:710"]} width={24} height={24} />
            </View>
          </Pressable>
        </View>
        <View testID="1:712" style={styles.n_1_712}>
          <View testID="1:713" style={styles.n_1_713}>
            <View testID="1:714" style={styles.n_1_714}>
              <View testID="1:715" style={styles.n_1_715}>
                <View testID="1:716" pointerEvents="none" style={styles.n_1_716}>
                  <SvgXml xml={FIGMA_ICONS["1:716"]} width={32} height={32} />
                </View>
              </View>
              <View testID="1:721" style={styles.n_1_721}>
                <View testID="1:722" style={styles.n_1_722}>
                  <Text testID="1:723" style={styles.n_1_723}>{"إنشاء مجموعة جديدة"}</Text>
                </View>
                <View testID="1:724" style={styles.n_1_724}>
                  <Text testID="1:725" style={styles.n_1_725}>{"اختر اسماً للمجموعة لتصبح مشرفها وتتمكن من دعوة\nأفراد العائلة"}</Text>
                </View>
              </View>
            </View>
            <View testID="1:726" style={styles.n_1_726}>
              <View testID="1:727" style={styles.n_1_727}>
                <Text testID="1:728" style={styles.n_1_728}>{"اسم المجموعة"}</Text>
              </View>
              <View testID="1:729" style={styles.n_1_729}>
                <View testID="1:730" style={styles.n_1_730}>
                  <Text testID="1:731" style={styles.n_1_731}>{"مثال: رحلة المدينة"}</Text>
                </View>
              </View>
            </View>
            <View testID="1:732" style={styles.n_1_732}>
              <Text testID="1:733" style={styles.n_1_733}>{"إنشاء المجموعة"}</Text>
            </View>
          </View>
          <View testID="1:734" style={styles.n_1_734}>
            <View testID="1:735" style={styles.n_1_735}>
              <View testID="1:736" style={styles.n_1_736}>
                <Text testID="1:737" style={styles.n_1_737}>{"هل لديك رمز دعوة؟"}</Text>
              </View>
              <View testID="1:738" style={styles.n_1_738}>
                <Text testID="1:739" style={styles.n_1_739}>{"انضم إلى مجموعة قائمة باستخدام رمز PIN من 6 أرقام"}</Text>
              </View>
            </View>
            <Pressable testID="1:740" accessibilityRole="button" accessibilityLabel={"Link"} onPress={() => router.push("/group-pin")} style={styles.n_1_740}>
              <View testID="1:741" style={styles.n_1_741}>
                <Text testID="1:742" style={styles.n_1_742}>{"انضمام برمز PIN"}</Text>
              </View>
              <View testID="1:743" pointerEvents="none" style={styles.n_1_743}>
                <SvgXml xml={FIGMA_ICONS["1:743"]} width={20} height={20} />
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_705: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.white },
        n_1_706: { position: 'absolute', left: 0, top: 0, width: 390, height: 77, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_707: { position: 'absolute', left: 192.86, top: 26, width: 121.14, height: 28 },
        n_1_708: { position: 'absolute', left: 0, top: 0, width: 121.14, height: 28, ...T.typography.appbarTitle, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_709: { position: 'absolute', left: 326, top: 16, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_710: { position: 'absolute', left: 12, top: 12, width: 24, height: 24 },
        n_1_712: { position: 'absolute', left: 0, top: 77, width: 390, height: 807 },
        n_1_713: { position: 'absolute', left: 16, top: 20, width: 358, height: 344 },
        n_1_714: { position: 'absolute', left: 0, top: 12, width: 358, height: 160 },
        n_1_715: { position: 'absolute', left: 147, top: 0, width: 64, height: 64, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.full },
        n_1_716: { position: 'absolute', left: 16, top: 16, width: 32, height: 32 },
        n_1_721: { position: 'absolute', left: 23.85, top: 76, width: 310.3, height: 84 },
        n_1_722: { position: 'absolute', left: 0, top: 0, width: 310.3, height: 32 },
        n_1_723: { position: 'absolute', left: 51.72, top: 0, width: 206.86, height: 32, ...T.typography.heading, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_724: { position: 'absolute', left: 0, top: 36, width: 310.3, height: 48 },
        n_1_725: { position: 'absolute', left: 0, top: 0, width: 310.3, height: 48, ...T.typography.body, color: T.colors.muted, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_726: { position: 'absolute', left: 0, top: 188, width: 358, height: 84 },
        n_1_727: { position: 'absolute', left: 0, top: 8, width: 358, height: 16 },
        n_1_728: { position: 'absolute', left: 276.69, top: 0, width: 81.31, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_729: { position: 'absolute', left: 0, top: 32, width: 358, height: 52, backgroundColor: T.colors.white, borderColor: T.colors.lineStrong, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.sm },
        n_1_730: { position: 'absolute', left: 13, top: 14, width: 332, height: 24 },
        n_1_731: { position: 'absolute', left: 224.5, top: 0, width: 107.5, height: 24, ...T.typography.body, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_732: { position: 'absolute', left: 0, top: 288, width: 358, height: 56, backgroundColor: T.colors.black, borderRadius: T.radii.sm },
        n_1_733: { position: 'absolute', left: 135.57, top: 19.5, width: 86.86, height: 16, ...T.typography.label, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_734: { position: 'absolute', left: 16, top: 662, width: 358, height: 125, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_735: { position: 'absolute', left: 0, top: 17, width: 358, height: 48 },
        n_1_736: { position: 'absolute', left: 0, top: 0, width: 358, height: 24 },
        n_1_737: { position: 'absolute', left: 116.655, top: 0, width: 124.69, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_738: { position: 'absolute', left: 0, top: 28, width: 358, height: 20 },
        n_1_739: { position: 'absolute', left: 38.955, top: 0, width: 280.09, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_740: { position: 'absolute', left: 0, top: 77, width: 358, height: 48, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.sm },
        n_1_741: { position: 'absolute', left: 118.775, top: 16, width: 92.45, height: 16 },
        n_1_742: { position: 'absolute', left: 0, top: 0, width: 92.45, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_743: { position: 'absolute', left: 219.225, top: 14, width: 20, height: 20 },
});
