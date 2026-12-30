import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 07-member-search.json (1:592, البحث عن فرد — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/member-search.json.
export function MemberSearchScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:592" style={styles.n_1_592}>
        <View testID="1:593" style={styles.n_1_593}>
          <View testID="1:594" style={styles.n_1_594}>
            <View testID="1:595" style={styles.n_1_595}>
              <View testID="1:596" style={styles.n_1_596}>
                <Text testID="1:597" style={styles.n_1_597}>{"ابحث عن فرد في العائلة"}</Text>
              </View>
              <View testID="1:598" style={styles.n_1_598}>
                <View testID="1:599" style={styles.n_1_599}></View>
                <View testID="1:600" style={styles.n_1_600}></View>
              </View>
            </View>
            <Pressable testID="1:601" accessibilityRole="button" accessibilityLabel={"Link - العودة إلى الخريطة"} onPress={() => router.push("/home-map-full")} style={styles.n_1_601}>
              <View testID="1:602" pointerEvents="none" style={styles.n_1_602}>
                <SvgXml xml={FIGMA_ICONS["1:602"]} width={20} height={20} />
              </View>
            </Pressable>
          </View>
        </View>
        <View testID="1:604" style={styles.n_1_604}>
          <View testID="1:605" style={styles.n_1_605}>
            <View testID="1:606" style={styles.n_1_606}>
              <Text testID="1:607" style={styles.n_1_607}>{"أفراد العائلة"}</Text>
            </View>
          </View>
          <View testID="1:608" style={styles.n_1_608}>
            <View testID="1:609" style={styles.n_1_609}>
              <View testID="1:610" style={styles.n_1_610}>
                <View testID="1:611" style={styles.n_1_611}>
                  <View testID="1:612" style={styles.n_1_612}>
                    <Text testID="1:613" style={styles.n_1_613}>{"اتصال"}</Text>
                  </View>
                  <View testID="1:614" pointerEvents="none" style={styles.n_1_614}>
                    <SvgXml xml={FIGMA_ICONS["1:614"]} width={20} height={20} />
                  </View>
                </View>
                <View testID="1:616" style={styles.n_1_616}>
                  <View testID="1:617" style={styles.n_1_617}>
                    <Text testID="1:618" style={styles.n_1_618}>{"الموقع"}</Text>
                  </View>
                  <View testID="1:619" pointerEvents="none" style={styles.n_1_619}>
                    <SvgXml xml={FIGMA_ICONS["1:619"]} width={20} height={20} />
                  </View>
                </View>
              </View>
              <View testID="1:626" style={styles.n_1_626}>
                <View testID="1:627" style={styles.n_1_627}>
                  <Text testID="1:628" style={styles.n_1_628}>{"الحاج محمد"}</Text>
                </View>
                <View testID="1:629" style={styles.n_1_629}>
                  <View testID="1:630" style={styles.n_1_630}>
                    <Text testID="1:631" style={styles.n_1_631}>{"منذ دقيقتين"}</Text>
                  </View>
                  <View testID="1:632" style={styles.n_1_632}>
                    <View testID="1:633" style={styles.n_1_633}>
                      <Text testID="1:634" style={styles.n_1_634}>{"متصل الآن"}</Text>
                    </View>
                    <View testID="1:635" pointerEvents="none" style={styles.n_1_635}>
                      <SvgXml xml={FIGMA_ICONS["1:635"]} width={16} height={16} />
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <View testID="1:638" style={styles.n_1_638}></View>
            <View testID="1:639" style={styles.n_1_639}>
              <View testID="1:640" style={styles.n_1_640}>
                <View testID="1:641" style={styles.n_1_641}>
                  <View testID="1:642" style={styles.n_1_642}>
                    <Text testID="1:643" style={styles.n_1_643}>{"اتصال"}</Text>
                  </View>
                  <View testID="1:644" pointerEvents="none" style={styles.n_1_644}>
                    <SvgXml xml={FIGMA_ICONS["1:644"]} width={20} height={20} />
                  </View>
                </View>
                <View testID="1:646" style={styles.n_1_646}>
                  <View testID="1:647" style={styles.n_1_647}>
                    <Text testID="1:648" style={styles.n_1_648}>{"الموقع"}</Text>
                  </View>
                  <View testID="1:649" pointerEvents="none" style={styles.n_1_649}>
                    <SvgXml xml={FIGMA_ICONS["1:649"]} width={20} height={20} />
                  </View>
                </View>
              </View>
              <View testID="1:656" style={styles.n_1_656}>
                <View testID="1:657" style={styles.n_1_657}>
                  <Text testID="1:658" style={styles.n_1_658}>{"الحاجة فاطمة"}</Text>
                </View>
                <View testID="1:659" style={styles.n_1_659}>
                  <View testID="1:660" style={styles.n_1_660}>
                    <Text testID="1:661" style={styles.n_1_661}>{"منذ 4 دقائق"}</Text>
                  </View>
                  <View testID="1:662" style={styles.n_1_662}>
                    <View testID="1:663" style={styles.n_1_663}>
                      <Text testID="1:664" style={styles.n_1_664}>{"متصل الآن"}</Text>
                    </View>
                    <View testID="1:665" pointerEvents="none" style={styles.n_1_665}>
                      <SvgXml xml={FIGMA_ICONS["1:665"]} width={16} height={16} />
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <View testID="1:668" style={styles.n_1_668}></View>
            <View testID="1:669" style={styles.n_1_669}>
              <View testID="1:670" style={styles.n_1_670}>
                <View testID="1:671" style={styles.n_1_671}>
                  <Text testID="1:672" style={styles.n_1_672}>{"اتصال"}</Text>
                </View>
                <View testID="1:673" pointerEvents="none" style={styles.n_1_673}>
                  <SvgXml xml={FIGMA_ICONS["1:673"]} width={20} height={20} />
                </View>
              </View>
              <View testID="1:675" style={styles.n_1_675}>
                <View testID="1:676" style={styles.n_1_676}>
                  <Text testID="1:677" style={styles.n_1_677}>{"يوسف"}</Text>
                </View>
                <View testID="1:678" style={styles.n_1_678}>
                  <View testID="1:679" style={styles.n_1_679}>
                    <Text testID="1:680" style={styles.n_1_680}>{"منذ 18 دقيقة"}</Text>
                  </View>
                  <View testID="1:681" style={styles.n_1_681}>
                    <View testID="1:682" style={styles.n_1_682}>
                      <Text testID="1:683" style={styles.n_1_683}>{"المشاركة متوقفة"}</Text>
                    </View>
                    <View testID="1:684" pointerEvents="none" style={styles.n_1_684}>
                      <SvgXml xml={FIGMA_ICONS["1:684"]} width={16} height={16} />
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <View testID="1:686" style={styles.n_1_686}></View>
            <View testID="1:687" style={styles.n_1_687}>
              <View testID="1:688" style={styles.n_1_688}>
                <View testID="1:689" style={styles.n_1_689}>
                  <Text testID="1:690" style={styles.n_1_690}>{"اتصال"}</Text>
                </View>
                <View testID="1:691" pointerEvents="none" style={styles.n_1_691}>
                  <SvgXml xml={FIGMA_ICONS["1:691"]} width={20} height={20} />
                </View>
              </View>
              <View testID="1:693" style={styles.n_1_693}>
                <View testID="1:694" style={styles.n_1_694}>
                  <Text testID="1:695" style={styles.n_1_695}>{"مريم"}</Text>
                </View>
                <View testID="1:696" style={styles.n_1_696}>
                  <View testID="1:697" style={styles.n_1_697}>
                    <Text testID="1:698" style={styles.n_1_698}>{"منذ ساعة"}</Text>
                  </View>
                  <View testID="1:699" style={styles.n_1_699}>
                    <View testID="1:700" style={styles.n_1_700}>
                      <Text testID="1:701" style={styles.n_1_701}>{"إذن الموقع متوقف"}</Text>
                    </View>
                    <View testID="1:702" pointerEvents="none" style={styles.n_1_702}>
                      <SvgXml xml={FIGMA_ICONS["1:702"]} width={16} height={16} />
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_592: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.white },
        n_1_593: { position: 'absolute', left: 0, top: 0, width: 390, height: 76, backgroundColor: T.colors.white },
        n_1_594: { position: 'absolute', left: 16, top: 16, width: 358, height: 48, backgroundColor: T.colors.surfaceMuted, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_595: { position: 'absolute', left: 5, top: 12, width: 300, height: 24, borderRadius: T.radii.sm },
        n_1_596: { position: 'absolute', left: 15, top: 0, width: 285, height: 24 },
        n_1_597: { position: 'absolute', left: 149.89, top: 0, width: 135.11, height: 24, ...T.typography.body, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_598: { position: 'absolute', left: 0, top: 0, width: 300, height: 24 },
        n_1_599: { position: 'absolute', left: 0, top: 6.5, width: 15, height: 11 },
        n_1_600: { position: 'absolute', left: 15, top: 0, width: 285, height: 24 },
        n_1_601: { position: 'absolute', left: 309, top: 2, width: 44, height: 44, borderRadius: T.radii.full },
        n_1_602: { position: 'absolute', left: 12, top: 12, width: 20, height: 20 },
        n_1_604: { position: 'absolute', left: 0, top: 76, width: 390, height: 808 },
        n_1_605: { position: 'absolute', left: 0, top: 0, width: 390, height: 28 },
        n_1_606: { position: 'absolute', left: 311.7, top: 4, width: 62.3, height: 16 },
        n_1_607: { position: 'absolute', left: 0, top: 0, width: 62.3, height: 16, ...T.typography.label, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_608: { position: 'absolute', left: 0, top: 28, width: 390, height: 309, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_609: { position: 'absolute', left: 0, top: 1, width: 390, height: 76 },
        n_1_610: { position: 'absolute', left: 16, top: 14, width: 154.59, height: 48 },
        n_1_611: { position: 'absolute', left: 0, top: 0, width: 73.25, height: 48, borderRadius: T.radii.sm },
        n_1_612: { position: 'absolute', left: 8, top: 16, width: 33.25, height: 16 },
        n_1_613: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_614: { position: 'absolute', left: 45.25, top: 14, width: 20, height: 20 },
        n_1_616: { position: 'absolute', left: 77.25, top: 0, width: 77.34, height: 48, borderRadius: T.radii.sm },
        n_1_617: { position: 'absolute', left: 8, top: 16, width: 37.34, height: 16 },
        n_1_618: { position: 'absolute', left: 0, top: 0, width: 37.34, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_619: { position: 'absolute', left: 49.34, top: 14, width: 20, height: 20 },
        n_1_626: { position: 'absolute', left: 225.02, top: 14, width: 148.98, height: 48 },
        n_1_627: { position: 'absolute', left: 0, top: 0, width: 148.98, height: 24 },
        n_1_628: { position: 'absolute', left: 74.2, top: 0, width: 74.78, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_629: { position: 'absolute', left: 0, top: 28, width: 148.98, height: 20 },
        n_1_630: { position: 'absolute', left: 0, top: 0, width: 63.16, height: 20 },
        n_1_631: { position: 'absolute', left: 0, top: 0, width: 63.16, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_632: { position: 'absolute', left: 71.15, top: 2, width: 77.83, height: 16 },
        n_1_633: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16 },
        n_1_634: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_635: { position: 'absolute', left: 61.83, top: 0, width: 16, height: 16 },
        n_1_638: { position: 'absolute', left: 16, top: 77, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_639: { position: 'absolute', left: 0, top: 78, width: 390, height: 76 },
        n_1_640: { position: 'absolute', left: 16, top: 14, width: 154.59, height: 48 },
        n_1_641: { position: 'absolute', left: 0, top: 0, width: 73.25, height: 48, borderRadius: T.radii.sm },
        n_1_642: { position: 'absolute', left: 8, top: 16, width: 33.25, height: 16 },
        n_1_643: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_644: { position: 'absolute', left: 45.25, top: 14, width: 20, height: 20 },
        n_1_646: { position: 'absolute', left: 77.25, top: 0, width: 77.34, height: 48, borderRadius: T.radii.sm },
        n_1_647: { position: 'absolute', left: 8, top: 16, width: 37.34, height: 16 },
        n_1_648: { position: 'absolute', left: 0, top: 0, width: 37.34, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_649: { position: 'absolute', left: 49.34, top: 14, width: 20, height: 20 },
        n_1_656: { position: 'absolute', left: 224.45, top: 14, width: 149.55, height: 48 },
        n_1_657: { position: 'absolute', left: 0, top: 0, width: 149.55, height: 24 },
        n_1_658: { position: 'absolute', left: 62.85, top: 0, width: 86.7, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_659: { position: 'absolute', left: 0, top: 28, width: 149.55, height: 20 },
        n_1_660: { position: 'absolute', left: 0, top: 0, width: 63.72, height: 20 },
        n_1_661: { position: 'absolute', left: 0, top: 0, width: 63.72, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_662: { position: 'absolute', left: 71.72, top: 2, width: 77.83, height: 16 },
        n_1_663: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16 },
        n_1_664: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_665: { position: 'absolute', left: 61.83, top: 0, width: 16, height: 16 },
        n_1_668: { position: 'absolute', left: 16, top: 154, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_669: { position: 'absolute', left: 0, top: 155, width: 390, height: 76 },
        n_1_670: { position: 'absolute', left: 16, top: 14, width: 81.25, height: 48, borderRadius: T.radii.sm },
        n_1_671: { position: 'absolute', left: 12, top: 16, width: 33.25, height: 16 },
        n_1_672: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_673: { position: 'absolute', left: 49.25, top: 14, width: 20, height: 20 },
        n_1_675: { position: 'absolute', left: 184.36, top: 14, width: 189.64, height: 48 },
        n_1_676: { position: 'absolute', left: 0, top: 0, width: 189.64, height: 24 },
        n_1_677: { position: 'absolute', left: 149.11, top: 0, width: 40.53, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_678: { position: 'absolute', left: 0, top: 28, width: 189.64, height: 20 },
        n_1_679: { position: 'absolute', left: 0, top: 0, width: 72.03, height: 20 },
        n_1_680: { position: 'absolute', left: 0, top: 0, width: 72.03, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_681: { position: 'absolute', left: 80.03, top: 2, width: 109.61, height: 16 },
        n_1_682: { position: 'absolute', left: 0, top: 0, width: 89.61, height: 16 },
        n_1_683: { position: 'absolute', left: 0, top: 0, width: 89.61, height: 16, ...T.typography.label, color: T.colors.warning, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_684: { position: 'absolute', left: 93.61, top: 0, width: 16, height: 16 },
        n_1_686: { position: 'absolute', left: 16, top: 231, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_687: { position: 'absolute', left: 0, top: 232, width: 390, height: 76 },
        n_1_688: { position: 'absolute', left: 16, top: 14, width: 81.25, height: 48, borderRadius: T.radii.sm },
        n_1_689: { position: 'absolute', left: 12, top: 16, width: 33.25, height: 16 },
        n_1_690: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_691: { position: 'absolute', left: 49.25, top: 14, width: 20, height: 20 },
        n_1_693: { position: 'absolute', left: 193.45, top: 14, width: 180.55, height: 48 },
        n_1_694: { position: 'absolute', left: 0, top: 0, width: 180.55, height: 24 },
        n_1_695: { position: 'absolute', left: 149.69, top: 0, width: 30.86, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_696: { position: 'absolute', left: 0, top: 28, width: 180.55, height: 20 },
        n_1_697: { position: 'absolute', left: 0, top: 0, width: 49.48, height: 20 },
        n_1_698: { position: 'absolute', left: 0, top: 0, width: 49.48, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_699: { position: 'absolute', left: 57.49, top: 2, width: 123.06, height: 16 },
        n_1_700: { position: 'absolute', left: 0, top: 0, width: 103.06, height: 16 },
        n_1_701: { position: 'absolute', left: 0, top: 0, width: 103.06, height: 16, ...T.typography.label, color: T.colors.danger, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_702: { position: 'absolute', left: 107.06, top: 0, width: 16, height: 16 },
});
