import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS, FIGMA_MAPS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 09-navigate-to-member.json (1:746, التوجه إلى الحاج محمد — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/navigate-to-member.json.
export function NavigateToMemberScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:746" style={styles.n_1_746}>
        <View testID="1:747" style={styles.n_1_747}>
          <View testID="1:748" style={styles.n_1_748}>
            <View testID="1:749" style={styles.n_1_749}>
              <SvgXml xml={FIGMA_MAPS["map-navigate"]} width={390} height={884} />
              <View testID="1:766" style={styles.n_1_766}>
                <Text testID="1:767" style={styles.n_1_767}>{"المسجد الحرام"}</Text>
              </View>
              <View testID="1:768" style={styles.n_1_768}>
                <Text testID="1:769" style={styles.n_1_769}>{"شارع إبراهيم الخليل"}</Text>
              </View>
              <View testID="1:770" style={styles.n_1_770}>
                <Text testID="1:771" style={styles.n_1_771}>{"أجياد"}</Text>
              </View>
              <View testID="1:772" style={styles.n_1_772}>
                <Text testID="1:773" style={styles.n_1_773}>{"طريق الملك فهد"}</Text>
              </View>
            </View>
            <View testID="1:774" style={styles.n_1_774}>
              <View testID="1:775" style={styles.n_1_775}></View>
              <View testID="1:776" style={styles.n_1_776}></View>
            </View>
            <View testID="1:777" style={styles.n_1_777}>
              <View testID="1:778" style={styles.n_1_778}>
                <View testID="1:779" style={styles.n_1_779}></View>
                <Text testID="1:780" style={styles.n_1_780}>{"م"}</Text>
              </View>
              <View testID="1:781" style={styles.n_1_781}>
                <View testID="1:782" style={styles.n_1_782}></View>
              </View>
            </View>
          </View>
          <View testID="1:783" style={styles.n_1_783}>
            <View testID="1:784" style={styles.n_1_784}>
              <View testID="1:785" style={styles.n_1_785}></View>
              <Pressable testID="1:786" accessibilityRole="button" accessibilityLabel={"Link - العودة إلى الخريطة"} onPress={() => router.push("/")} style={styles.n_1_786}>
                <View testID="1:787" pointerEvents="none" style={styles.n_1_787}>
                  <SvgXml xml={FIGMA_ICONS["1:787"]} width={20} height={20} />
                </View>
              </Pressable>
              <View testID="1:790" style={styles.n_1_790}>
                <View testID="1:791" style={styles.n_1_791}>
                  <View testID="1:792" style={styles.n_1_792}>
                    <Text testID="1:793" style={styles.n_1_793}>{"بعد 120 متر"}</Text>
                  </View>
                  <View testID="1:794" style={styles.n_1_794}>
                    <Text testID="1:795" style={styles.n_1_795}>{"اتجه يميناً نحو طريق الملك فهد"}</Text>
                  </View>
                </View>
                <View testID="1:796" style={styles.n_1_796}>
                  <View testID="1:797" pointerEvents="none" style={styles.n_1_797}>
                    <SvgXml xml={FIGMA_ICONS["1:797"]} width={28} height={28} />
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View testID="1:800" style={styles.n_1_800}>
            <View testID="1:801" style={styles.n_1_801}>
              <View testID="1:802" style={styles.n_1_802}>
                <View testID="1:803" style={styles.n_1_803}></View>
                <View testID="1:804" pointerEvents="none" style={styles.n_1_804}>
                  <SvgXml xml={FIGMA_ICONS["1:804"]} width={24} height={24} />
                </View>
              </View>
            </View>
            <View testID="1:811" style={styles.n_1_811}>
              <View testID="1:812" style={styles.n_1_812}></View>
              <View testID="1:813" style={styles.n_1_813}>
                <View testID="1:814" style={styles.n_1_814}>
                  <View testID="1:815" style={styles.n_1_815}>
                    <View testID="1:816" style={styles.n_1_816}>
                      <Text testID="1:817" style={styles.n_1_817}>{"320 متر سيراً"}</Text>
                    </View>
                    <View testID="1:818" style={styles.n_1_818}>
                      <Text testID="1:819" style={styles.n_1_819}>{"4 دقائق"}</Text>
                    </View>
                  </View>
                  <View testID="1:820" style={styles.n_1_820}>
                    <View testID="1:821" style={styles.n_1_821}>
                      <View testID="1:822" style={styles.n_1_822}>
                        <Text testID="1:823" style={styles.n_1_823}>{"متصل الآن"}</Text>
                      </View>
                      <View testID="1:824" pointerEvents="none" style={styles.n_1_824}>
                        <SvgXml xml={FIGMA_ICONS["1:824"]} width={16} height={16} />
                      </View>
                    </View>
                    <View testID="1:827" style={styles.n_1_827}>
                      <Text testID="1:828" style={styles.n_1_828}>{"التوجه إلى الحاج محمد"}</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View testID="1:829" style={styles.n_1_829}>
                <View testID="1:830" style={styles.n_1_830}>
                  <View testID="1:831" style={styles.n_1_831}>
                    <Text testID="1:832" style={styles.n_1_832}>{"خرائط"}</Text>
                  </View>
                  <View testID="1:833" pointerEvents="none" style={styles.n_1_833}>
                    <SvgXml xml={FIGMA_ICONS["1:833"]} width={20} height={20} />
                  </View>
                </View>
                <View testID="1:840" style={styles.n_1_840}>
                  <View testID="1:841" style={styles.n_1_841}>
                    <Text testID="1:842" style={styles.n_1_842}>{"اتصال"}</Text>
                  </View>
                  <View testID="1:843" pointerEvents="none" style={styles.n_1_843}>
                    <SvgXml xml={FIGMA_ICONS["1:843"]} width={20} height={20} />
                  </View>
                </View>
                <Pressable testID="1:845" accessibilityRole="button" accessibilityLabel={"Link"} onPress={() => router.push("/")} style={styles.n_1_845}>
                  <View testID="1:846" style={styles.n_1_846}>
                    <Text testID="1:847" style={styles.n_1_847}>{"إنهاء"}</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_746: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.surfaceMuted },
        n_1_747: { position: 'absolute', left: 0, top: 0, width: 390, height: 884 },
        n_1_748: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.surfaceMuted },
        n_1_749: { position: 'absolute', left: 0, top: 0, width: 390, height: 884 },
        n_1_766: { position: 'absolute', left: 145.111, top: 340.8, width: 99.778, height: 25 },
        n_1_767: { position: 'absolute', left: 0, top: 0, width: 99.778, height: 25, ...T.typography.mapLandmark, color: T.colors.black, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_768: { position: 'absolute', left: -45.891, top: 320.4, width: 109.981, height: 21 },
        n_1_769: { position: 'absolute', left: 0, top: 0, width: 109.981, height: 21, ...T.typography.mapDetail, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_770: { position: 'absolute', left: 364.222, top: 341.2, width: 28.157, height: 21 },
        n_1_771: { position: 'absolute', left: 0, top: 0, width: 28.157, height: 21, ...T.typography.mapDetail, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_772: { position: 'absolute', left: 153.146, top: 461.8, width: 83.707, height: 19 },
        n_1_773: { position: 'absolute', left: 0, top: 0, width: 83.707, height: 19, ...T.typography.mapCaption, color: T.colors.muted, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_774: { position: 'absolute', left: 173, top: 534.91, width: 44, height: 44 },
        n_1_775: { position: 'absolute', left: 0, top: 0, width: 44, height: 44, backgroundColor: T.colors.accentSoft, borderRadius: T.radii.full, opacity: 0.9 },
        n_1_776: { position: 'absolute', left: 14, top: 14, width: 16, height: 16, backgroundColor: T.colors.accent, borderColor: T.colors.white, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.full, boxShadow: T.shadows.shadowSm },
        n_1_777: { position: 'absolute', left: 221.69, top: 184.66, width: 48, height: 55 },
        n_1_778: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.success, borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3, borderRadius: T.radii.full },
        n_1_779: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_780: { position: 'absolute', left: 18.46, top: 10.5, width: 11.08, height: 27, ...T.typography.markerInitial, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_781: { position: 'absolute', left: 18, top: 48, width: 12, height: 7 },
        n_1_782: { position: 'absolute', left: 0, top: -1, width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderBottomWidth: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.colors.success },
        n_1_783: { position: 'absolute', left: 0, top: 0, width: 390, height: 96 },
        n_1_784: { position: 'absolute', left: 16, top: 16, width: 358, height: 80, backgroundColor: T.colors.black, borderRadius: T.radii.xl },
        n_1_785: { position: 'absolute', left: 0, top: 0, width: 358, height: 80, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.xl, boxShadow: T.shadows.shadowLg },
        n_1_786: { position: 'absolute', left: 16, top: 18, width: 44, height: 44, backgroundColor: T.colors.onPrimaryMuted, borderRadius: T.radii.full },
        n_1_787: { position: 'absolute', left: 12, top: 12, width: 20, height: 20 },
        n_1_790: { position: 'absolute', left: 96.64, top: 12, width: 245.37, height: 56 },
        n_1_791: { position: 'absolute', left: 0, top: 0, width: 185.38, height: 56 },
        n_1_792: { position: 'absolute', left: 0, top: 0, width: 185.38, height: 28 },
        n_1_793: { position: 'absolute', left: 88.97, top: 0, width: 96.41, height: 28, ...T.typography.appbarTitle, color: T.colors.white, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_794: { position: 'absolute', left: 0, top: 32, width: 185.38, height: 24 },
        n_1_795: { position: 'absolute', left: 0, top: 0, width: 185.38, height: 24, ...T.typography.body, color: T.colors.onPrimarySoft, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_796: { position: 'absolute', left: 197.37, top: 4, width: 48, height: 48, backgroundColor: T.colors.onPrimaryMuted, borderRadius: T.radii.full },
        n_1_797: { position: 'absolute', left: 10, top: 10, width: 28, height: 28 },
        n_1_800: { position: 'absolute', left: 0, top: 663, width: 390, height: 221 },
        n_1_801: { position: 'absolute', left: 0, top: 0, width: 390, height: 60 },
        n_1_802: { position: 'absolute', left: 16, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_803: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_804: { position: 'absolute', left: 12, top: 12, width: 24, height: 24 },
        n_1_811: { position: 'absolute', left: 0, top: 60, width: 390, height: 161, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_812: { position: 'absolute', left: 0, top: 0, width: 390, height: 161, backgroundColor: T.colors.shadowCarrier, boxShadow: T.shadows.shadowLg },
        n_1_813: { position: 'absolute', left: 16, top: 17, width: 358, height: 60 },
        n_1_814: { position: 'absolute', left: 133.98, top: 0, width: 224.02, height: 60 },
        n_1_815: { position: 'absolute', left: 0, top: 0, width: 224.02, height: 32 },
        n_1_816: { position: 'absolute', left: 61.91, top: 7, width: 78.06, height: 24 },
        n_1_817: { position: 'absolute', left: 0, top: 0, width: 78.06, height: 24, ...T.typography.body, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_818: { position: 'absolute', left: 147.97, top: 0, width: 76.05, height: 32 },
        n_1_819: { position: 'absolute', left: 0, top: 0, width: 76.05, height: 32, ...T.typography.heading, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_820: { position: 'absolute', left: 0, top: 36, width: 224.02, height: 24 },
        n_1_821: { position: 'absolute', left: 0, top: 4, width: 77.83, height: 16 },
        n_1_822: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16 },
        n_1_823: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_824: { position: 'absolute', left: 61.83, top: 0, width: 16, height: 16 },
        n_1_827: { position: 'absolute', left: 85.83, top: 0, width: 138.19, height: 24 },
        n_1_828: { position: 'absolute', left: 0, top: 0, width: 138.19, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_829: { position: 'absolute', left: 16, top: 93, width: 358, height: 48 },
        n_1_830: { position: 'absolute', left: 0, top: 0, width: 114, height: 48, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.sm },
        n_1_831: { position: 'absolute', left: 28.86, top: 16, width: 32.28, height: 16 },
        n_1_832: { position: 'absolute', left: 0, top: 0, width: 32.28, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_833: { position: 'absolute', left: 65.14, top: 14, width: 20, height: 20 },
        n_1_840: { position: 'absolute', left: 122, top: 0, width: 114, height: 48, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.sm },
        n_1_841: { position: 'absolute', left: 28.38, top: 16, width: 33.25, height: 16 },
        n_1_842: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_843: { position: 'absolute', left: 65.63, top: 14, width: 20, height: 20 },
        n_1_845: { position: 'absolute', left: 244, top: 0, width: 114, height: 48, backgroundColor: T.colors.dangerSoft, borderRadius: T.radii.sm },
        n_1_846: { position: 'absolute', left: 44.865, top: 16, width: 24.27, height: 16 },
        n_1_847: { position: 'absolute', left: 0, top: 0, width: 24.27, height: 16, ...T.typography.label, color: T.colors.dangerInk, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
});
