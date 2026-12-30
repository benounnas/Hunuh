import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS, FIGMA_MAPS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 01-home-map.json (1:2, الخريطة الرئيسية — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/home-map.json.
export function HomeMapScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={884}>
      <View testID="1:2" style={styles.n_1_2}>
        <View testID="1:3" style={styles.n_1_3}>
          <View testID="1:4" style={styles.n_1_4}>
            <View testID="1:5" style={styles.n_1_5}>
              <SvgXml xml={FIGMA_MAPS["map-home"]} width={390} height={820} />
              <View testID="1:21" style={styles.n_1_21}>
                <Text testID="1:22" style={styles.n_1_22}>{"المسجد الحرام"}</Text>
              </View>
              <View testID="1:23" style={styles.n_1_23}>
                <Text testID="1:24" style={styles.n_1_24}>{"شارع إبراهيم الخليل"}</Text>
              </View>
              <View testID="1:25" style={styles.n_1_25}>
                <Text testID="1:26" style={styles.n_1_26}>{"أجياد"}</Text>
              </View>
              <View testID="1:27" style={styles.n_1_27}>
                <Text testID="1:28" style={styles.n_1_28}>{"طريق الملك فهد"}</Text>
              </View>
            </View>
            <View testID="1:29" style={styles.n_1_29}>
              <View testID="1:30" style={styles.n_1_30}></View>
              <View testID="1:31" style={styles.n_1_31}></View>
            </View>
            <Pressable testID="1:32" accessibilityRole="button" accessibilityLabel={"Button - موقع الحاج محمد: متصل الآن"} onPress={() => router.push("/navigate-to-member")} style={styles.n_1_32}>
              <View testID="1:33" style={styles.n_1_33}>
                <View testID="1:34" style={styles.n_1_34}></View>
                <Text testID="1:35" style={styles.n_1_35}>{"م"}</Text>
              </View>
              <View testID="1:36" style={styles.n_1_36}>
                <View testID="1:37" style={styles.n_1_37}></View>
              </View>
            </Pressable>
            <Pressable testID="1:38" accessibilityRole="button" accessibilityLabel={"Button - موقع الحاجة فاطمة: متصل الآن"} onPress={() => router.push("/navigate-to-member")} style={styles.n_1_38}>
              <View testID="1:39" style={styles.n_1_39}>
                <View testID="1:40" style={styles.n_1_40}></View>
                <Text testID="1:41" style={styles.n_1_41}>{"ف"}</Text>
              </View>
              <View testID="1:42" style={styles.n_1_42}>
                <View testID="1:43" style={styles.n_1_43}></View>
              </View>
            </Pressable>
          </View>
          <View testID="1:44" style={styles.n_1_44}>
            <View testID="1:45" style={styles.n_1_45}>
              <View testID="1:46" style={styles.n_1_46}>
                <View testID="1:47" style={styles.n_1_47}></View>
                <View testID="1:48" pointerEvents="none" style={styles.n_1_48}>
                  <SvgXml xml={FIGMA_ICONS["1:48"]} width={24} height={24} />
                </View>
              </View>
              <View testID="1:55" style={styles.n_1_55}>
                <View testID="1:56" pointerEvents="none" style={styles.n_1_56}>
                  <SvgXml xml={FIGMA_ICONS["1:56"]} width={16} height={16} />
                </View>
              </View>
            </View>
          </View>
          <View testID="1:61" style={styles.n_1_61}>
            <View testID="1:62" style={styles.n_1_62}></View>
            <View testID="1:63" style={styles.n_1_63}>
              <View testID="1:64" style={styles.n_1_64}></View>
            </View>
            <View testID="1:65" style={styles.n_1_65}>
              <View testID="1:66" style={styles.n_1_66}>
                <Pressable testID="1:67" accessibilityRole="button" accessibilityLabel={"Button - إغلاق القائمة لعرض الخريطة كاملة"} onPress={() => router.push("/home-map-full")} style={styles.n_1_67}>
                  <View testID="1:68" pointerEvents="none" style={styles.n_1_68}>
                    <SvgXml xml={FIGMA_ICONS["1:68"]} width={20} height={20} />
                  </View>
                </Pressable>
                <Pressable testID="1:71" accessibilityRole="button" accessibilityLabel={"Button - توسيع القائمة لملء الشاشة"} onPress={() => router.push("/home-map-full")} style={styles.n_1_71}>
                  <View testID="1:72" pointerEvents="none" style={styles.n_1_72}>
                    <SvgXml xml={FIGMA_ICONS["1:72"]} width={20} height={20} />
                  </View>
                </Pressable>
              </View>
            </View>
            <View testID="1:74" style={styles.n_1_74}>
              <View testID="1:75" style={styles.n_1_75}>
                <View testID="1:76" style={styles.n_1_76}>
                  <View testID="1:77" style={styles.n_1_77}>
                    <View testID="1:78" style={styles.n_1_78}>
                      <View testID="1:79" style={styles.n_1_79}>
                        <Text testID="1:80" style={styles.n_1_80}>{"اتصال"}</Text>
                      </View>
                      <View testID="1:81" pointerEvents="none" style={styles.n_1_81}>
                        <SvgXml xml={FIGMA_ICONS["1:81"]} width={20} height={20} />
                      </View>
                    </View>
                    <View testID="1:83" style={styles.n_1_83}>
                      <View testID="1:84" style={styles.n_1_84}>
                        <Text testID="1:85" style={styles.n_1_85}>{"الموقع"}</Text>
                      </View>
                      <View testID="1:86" pointerEvents="none" style={styles.n_1_86}>
                        <SvgXml xml={FIGMA_ICONS["1:86"]} width={20} height={20} />
                      </View>
                    </View>
                  </View>
                  <View testID="1:93" style={styles.n_1_93}>
                    <View testID="1:94" style={styles.n_1_94}>
                      <Text testID="1:95" style={styles.n_1_95}>{"الحاج محمد"}</Text>
                    </View>
                    <View testID="1:96" style={styles.n_1_96}>
                      <View testID="1:97" style={styles.n_1_97}>
                        <Text testID="1:98" style={styles.n_1_98}>{"منذ دقيقتين"}</Text>
                      </View>
                      <View testID="1:99" style={styles.n_1_99}>
                        <View testID="1:100" style={styles.n_1_100}>
                          <Text testID="1:101" style={styles.n_1_101}>{"متصل الآن"}</Text>
                        </View>
                        <View testID="1:102" pointerEvents="none" style={styles.n_1_102}>
                          <SvgXml xml={FIGMA_ICONS["1:102"]} width={16} height={16} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
                <View testID="1:105" style={styles.n_1_105}></View>
                <View testID="1:106" style={styles.n_1_106}>
                  <View testID="1:107" style={styles.n_1_107}>
                    <View testID="1:108" style={styles.n_1_108}>
                      <View testID="1:109" style={styles.n_1_109}>
                        <Text testID="1:110" style={styles.n_1_110}>{"اتصال"}</Text>
                      </View>
                      <View testID="1:111" pointerEvents="none" style={styles.n_1_111}>
                        <SvgXml xml={FIGMA_ICONS["1:111"]} width={20} height={20} />
                      </View>
                    </View>
                    <View testID="1:113" style={styles.n_1_113}>
                      <View testID="1:114" style={styles.n_1_114}>
                        <Text testID="1:115" style={styles.n_1_115}>{"الموقع"}</Text>
                      </View>
                      <View testID="1:116" pointerEvents="none" style={styles.n_1_116}>
                        <SvgXml xml={FIGMA_ICONS["1:116"]} width={20} height={20} />
                      </View>
                    </View>
                  </View>
                  <View testID="1:123" style={styles.n_1_123}>
                    <View testID="1:124" style={styles.n_1_124}>
                      <Text testID="1:125" style={styles.n_1_125}>{"الحاجة فاطمة"}</Text>
                    </View>
                    <View testID="1:126" style={styles.n_1_126}>
                      <View testID="1:127" style={styles.n_1_127}>
                        <Text testID="1:128" style={styles.n_1_128}>{"منذ 4 دقائق"}</Text>
                      </View>
                      <View testID="1:129" style={styles.n_1_129}>
                        <View testID="1:130" style={styles.n_1_130}>
                          <Text testID="1:131" style={styles.n_1_131}>{"متصل الآن"}</Text>
                        </View>
                        <View testID="1:132" pointerEvents="none" style={styles.n_1_132}>
                          <SvgXml xml={FIGMA_ICONS["1:132"]} width={16} height={16} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
                <View testID="1:135" style={styles.n_1_135}></View>
                <View testID="1:136" style={styles.n_1_136}>
                  <View testID="1:137" style={styles.n_1_137}>
                    <View testID="1:138" style={styles.n_1_138}>
                      <Text testID="1:139" style={styles.n_1_139}>{"اتصال"}</Text>
                    </View>
                    <View testID="1:140" pointerEvents="none" style={styles.n_1_140}>
                      <SvgXml xml={FIGMA_ICONS["1:140"]} width={20} height={20} />
                    </View>
                  </View>
                  <View testID="1:142" style={styles.n_1_142}>
                    <View testID="1:143" style={styles.n_1_143}>
                      <Text testID="1:144" style={styles.n_1_144}>{"يوسف"}</Text>
                    </View>
                    <View testID="1:145" style={styles.n_1_145}>
                      <View testID="1:146" style={styles.n_1_146}>
                        <Text testID="1:147" style={styles.n_1_147}>{"منذ 18 دقيقة"}</Text>
                      </View>
                      <View testID="1:148" style={styles.n_1_148}>
                        <View testID="1:149" style={styles.n_1_149}>
                          <Text testID="1:150" style={styles.n_1_150}>{"المشاركة متوقفة"}</Text>
                        </View>
                        <View testID="1:151" pointerEvents="none" style={styles.n_1_151}>
                          <SvgXml xml={FIGMA_ICONS["1:151"]} width={16} height={16} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
                <View testID="1:153" style={styles.n_1_153}></View>
                <View testID="1:154" style={styles.n_1_154}>
                  <View testID="1:155" style={styles.n_1_155}>
                    <View testID="1:156" style={styles.n_1_156}>
                      <Text testID="1:157" style={styles.n_1_157}>{"اتصال"}</Text>
                    </View>
                    <View testID="1:158" pointerEvents="none" style={styles.n_1_158}>
                      <SvgXml xml={FIGMA_ICONS["1:158"]} width={20} height={20} />
                    </View>
                  </View>
                  <View testID="1:160" style={styles.n_1_160}>
                    <View testID="1:161" style={styles.n_1_161}>
                      <Text testID="1:162" style={styles.n_1_162}>{"مريم"}</Text>
                    </View>
                    <View testID="1:163" style={styles.n_1_163}>
                      <View testID="1:164" style={styles.n_1_164}>
                        <Text testID="1:165" style={styles.n_1_165}>{"منذ ساعة"}</Text>
                      </View>
                      <View testID="1:166" style={styles.n_1_166}>
                        <View testID="1:167" style={styles.n_1_167}>
                          <Text testID="1:168" style={styles.n_1_168}>{"إذن الموقع متوقف"}</Text>
                        </View>
                        <View testID="1:169" pointerEvents="none" style={styles.n_1_169}>
                          <SvgXml xml={FIGMA_ICONS["1:169"]} width={16} height={16} />
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <View testID="1:172" style={styles.n_1_172}>
                <View testID="1:173" style={styles.n_1_173}>
                  <View testID="1:174" style={styles.n_1_174}>
                    <Text testID="1:175" style={styles.n_1_175}>{"إيقاف مشاركة موقعي"}</Text>
                  </View>
                  <View testID="1:176" pointerEvents="none" style={styles.n_1_176}>
                    <SvgXml xml={FIGMA_ICONS["1:176"]} width={20} height={20} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
        <View testID="1:180" style={styles.n_1_180}>
          <View testID="1:181" style={styles.n_1_181}>
            <Pressable testID="1:182" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/vpn")} style={styles.n_1_182}>
              <View testID="1:183" pointerEvents="none" style={styles.n_1_183}>
                <SvgXml xml={FIGMA_ICONS["1:183"]} width={24} height={24} />
              </View>
              <View testID="1:186" style={styles.n_1_186}>
                <Text testID="1:187" style={styles.n_1_187}>{"VPN"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:188" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/")} style={styles.n_1_188}>
              <View testID="1:189" pointerEvents="none" style={styles.n_1_189}>
                <SvgXml xml={FIGMA_ICONS["1:189"]} width={24} height={24} />
              </View>
              <View testID="1:191" style={styles.n_1_191}>
                <Text testID="1:192" style={styles.n_1_192}>{"الخريطة"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:193" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/settings")} style={styles.n_1_193}>
              <View testID="1:194" pointerEvents="none" style={styles.n_1_194}>
                <SvgXml xml={FIGMA_ICONS["1:194"]} width={24} height={24} />
              </View>
              <View testID="1:196" style={styles.n_1_196}>
                <Text testID="1:197" style={styles.n_1_197}>{"الإعدادات"}</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_2: { position: 'absolute', left: 0, top: 0, width: 390, height: 884, backgroundColor: T.colors.surfaceMuted },
        n_1_3: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_4: { position: 'absolute', left: 0, top: 0, width: 390, height: 820, backgroundColor: T.colors.surfaceMuted },
        n_1_5: { position: 'absolute', left: 0, top: 0, width: 390, height: 820 },
        n_1_21: { position: 'absolute', left: 120.075, top: 327.333, width: 149.849, height: 38 },
        n_1_22: { position: 'absolute', left: 0, top: 0, width: 149.849, height: 38, ...T.typography.mapLandmarkLarge, color: T.colors.black, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_23: { position: 'absolute', left: -166.777, top: 305, width: 165.173, height: 32 },
        n_1_24: { position: 'absolute', left: 0, top: 0, width: 165.173, height: 32, ...T.typography.mapDistrict, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_25: { position: 'absolute', left: 449.142, top: 336.238, width: 42.287, height: 32 },
        n_1_26: { position: 'absolute', left: 0, top: 0, width: 42.287, height: 32, ...T.typography.mapDistrict, color: T.colors.inkSoft, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_27: { position: 'absolute', left: 132.143, top: 451.476, width: 125.714, height: 29 },
        n_1_28: { position: 'absolute', left: 0, top: 0, width: 125.714, height: 29, ...T.typography.mapRoadTitle, color: T.colors.muted, textAlign: 'left', writingDirection: 'rtl', includeFontPadding: false },
        n_1_29: { position: 'absolute', left: 162, top: 172, width: 40, height: 40 },
        n_1_30: { position: 'absolute', left: 0, top: 0, width: 40, height: 40, backgroundColor: T.colors.accentSoft, borderRadius: T.radii.full, opacity: 0.8 },
        n_1_31: { position: 'absolute', left: 12, top: 12, width: 16, height: 16, backgroundColor: T.colors.accent, borderColor: T.colors.white, borderTopWidth: 2, borderRightWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2, borderRadius: T.radii.full, boxShadow: T.shadows.shadowSm },
        n_1_32: { position: 'absolute', left: 222, top: 84.5, width: 48, height: 55 },
        n_1_33: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.success, borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3, borderRadius: T.radii.full },
        n_1_34: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_35: { position: 'absolute', left: 18.46, top: 10.5, width: 11.08, height: 27, ...T.typography.markerInitial, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_36: { position: 'absolute', left: 18, top: 48, width: 12, height: 7 },
        n_1_37: { position: 'absolute', left: 0, top: -1, width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderBottomWidth: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.colors.success },
        n_1_38: { position: 'absolute', left: 78, top: 104.5, width: 48, height: 55 },
        n_1_39: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.success, borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3, borderRadius: T.radii.full },
        n_1_40: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_41: { position: 'absolute', left: 15.5, top: 10.5, width: 17, height: 27, ...T.typography.markerInitial, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_42: { position: 'absolute', left: 18, top: 48, width: 12, height: 7 },
        n_1_43: { position: 'absolute', left: 0, top: -1, width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderBottomWidth: 0, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.colors.success },
        n_1_44: { position: 'absolute', left: 0, top: 290, width: 390, height: 92 },
        n_1_45: { position: 'absolute', left: 16, top: 0, width: 48, height: 76 },
        n_1_46: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_47: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, backgroundColor: T.colors.shadowCarrier, borderRadius: T.radii.full, boxShadow: T.shadows.shadowMd },
        n_1_48: { position: 'absolute', left: 12, top: 12, width: 24, height: 24 },
        n_1_55: { position: 'absolute', left: 12, top: 52, width: 24, height: 24, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 1, borderRadius: T.radii.full },
        n_1_56: { position: 'absolute', left: 4, top: 4, width: 16, height: 16 },
        n_1_61: { position: 'absolute', left: 0, top: 382, width: 390, height: 438, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_62: { position: 'absolute', left: 0, top: 0, width: 390, height: 438, backgroundColor: T.colors.shadowCarrier, boxShadow: T.shadows.shadowLg },
        n_1_63: { position: 'absolute', left: 0, top: 1, width: 390, height: 16 },
        n_1_64: { position: 'absolute', left: 175, top: 8, width: 40, height: 4, backgroundColor: T.colors.line, borderRadius: T.radii.full },
        n_1_65: { position: 'absolute', left: 0, top: 17, width: 390, height: 56 },
        n_1_66: { position: 'absolute', left: 16, top: 4, width: 100, height: 48 },
        n_1_67: { position: 'absolute', left: 0, top: 0, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_68: { position: 'absolute', left: 14, top: 14, width: 20, height: 20 },
        n_1_71: { position: 'absolute', left: 52, top: 0, width: 48, height: 48, borderRadius: T.radii.full },
        n_1_72: { position: 'absolute', left: 14, top: 14, width: 20, height: 20 },
        n_1_74: { position: 'absolute', left: 0, top: 73, width: 390, height: 365 },
        n_1_75: { position: 'absolute', left: 0, top: 0, width: 390, height: 309, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_76: { position: 'absolute', left: 0, top: 1, width: 390, height: 76 },
        n_1_77: { position: 'absolute', left: 16, top: 14, width: 154.59, height: 48 },
        n_1_78: { position: 'absolute', left: 0, top: 0, width: 73.25, height: 48, borderRadius: T.radii.sm },
        n_1_79: { position: 'absolute', left: 8, top: 16, width: 33.25, height: 16 },
        n_1_80: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_81: { position: 'absolute', left: 45.25, top: 14, width: 20, height: 20 },
        n_1_83: { position: 'absolute', left: 77.25, top: 0, width: 77.34, height: 48, borderRadius: T.radii.sm },
        n_1_84: { position: 'absolute', left: 8, top: 16, width: 37.34, height: 16 },
        n_1_85: { position: 'absolute', left: 0, top: 0, width: 37.34, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_86: { position: 'absolute', left: 49.34, top: 14, width: 20, height: 20 },
        n_1_93: { position: 'absolute', left: 225.02, top: 14, width: 148.98, height: 48 },
        n_1_94: { position: 'absolute', left: 0, top: 0, width: 148.98, height: 24 },
        n_1_95: { position: 'absolute', left: 74.2, top: 0, width: 74.78, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_96: { position: 'absolute', left: 0, top: 28, width: 148.98, height: 20 },
        n_1_97: { position: 'absolute', left: 0, top: 0, width: 63.16, height: 20 },
        n_1_98: { position: 'absolute', left: 0, top: 0, width: 63.16, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_99: { position: 'absolute', left: 71.15, top: 2, width: 77.83, height: 16 },
        n_1_100: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16 },
        n_1_101: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_102: { position: 'absolute', left: 61.83, top: 0, width: 16, height: 16 },
        n_1_105: { position: 'absolute', left: 16, top: 77, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_106: { position: 'absolute', left: 0, top: 78, width: 390, height: 76 },
        n_1_107: { position: 'absolute', left: 16, top: 14, width: 154.59, height: 48 },
        n_1_108: { position: 'absolute', left: 0, top: 0, width: 73.25, height: 48, borderRadius: T.radii.sm },
        n_1_109: { position: 'absolute', left: 8, top: 16, width: 33.25, height: 16 },
        n_1_110: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_111: { position: 'absolute', left: 45.25, top: 14, width: 20, height: 20 },
        n_1_113: { position: 'absolute', left: 77.25, top: 0, width: 77.34, height: 48, borderRadius: T.radii.sm },
        n_1_114: { position: 'absolute', left: 8, top: 16, width: 37.34, height: 16 },
        n_1_115: { position: 'absolute', left: 0, top: 0, width: 37.34, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_116: { position: 'absolute', left: 49.34, top: 14, width: 20, height: 20 },
        n_1_123: { position: 'absolute', left: 224.45, top: 14, width: 149.55, height: 48 },
        n_1_124: { position: 'absolute', left: 0, top: 0, width: 149.55, height: 24 },
        n_1_125: { position: 'absolute', left: 62.85, top: 0, width: 86.7, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_126: { position: 'absolute', left: 0, top: 28, width: 149.55, height: 20 },
        n_1_127: { position: 'absolute', left: 0, top: 0, width: 63.72, height: 20 },
        n_1_128: { position: 'absolute', left: 0, top: 0, width: 63.72, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_129: { position: 'absolute', left: 71.72, top: 2, width: 77.83, height: 16 },
        n_1_130: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16 },
        n_1_131: { position: 'absolute', left: 0, top: 0, width: 57.83, height: 16, ...T.typography.label, color: T.colors.success, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_132: { position: 'absolute', left: 61.83, top: 0, width: 16, height: 16 },
        n_1_135: { position: 'absolute', left: 16, top: 154, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_136: { position: 'absolute', left: 0, top: 155, width: 390, height: 76 },
        n_1_137: { position: 'absolute', left: 16, top: 14, width: 81.25, height: 48, borderRadius: T.radii.sm },
        n_1_138: { position: 'absolute', left: 12, top: 16, width: 33.25, height: 16 },
        n_1_139: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_140: { position: 'absolute', left: 49.25, top: 14, width: 20, height: 20 },
        n_1_142: { position: 'absolute', left: 184.36, top: 14, width: 189.64, height: 48 },
        n_1_143: { position: 'absolute', left: 0, top: 0, width: 189.64, height: 24 },
        n_1_144: { position: 'absolute', left: 149.11, top: 0, width: 40.53, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_145: { position: 'absolute', left: 0, top: 28, width: 189.64, height: 20 },
        n_1_146: { position: 'absolute', left: 0, top: 0, width: 72.03, height: 20 },
        n_1_147: { position: 'absolute', left: 0, top: 0, width: 72.03, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_148: { position: 'absolute', left: 80.03, top: 2, width: 109.61, height: 16 },
        n_1_149: { position: 'absolute', left: 0, top: 0, width: 89.61, height: 16 },
        n_1_150: { position: 'absolute', left: 0, top: 0, width: 89.61, height: 16, ...T.typography.label, color: T.colors.warning, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_151: { position: 'absolute', left: 93.61, top: 0, width: 16, height: 16 },
        n_1_153: { position: 'absolute', left: 16, top: 231, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_154: { position: 'absolute', left: 0, top: 232, width: 390, height: 76 },
        n_1_155: { position: 'absolute', left: 16, top: 14, width: 81.25, height: 48, borderRadius: T.radii.sm },
        n_1_156: { position: 'absolute', left: 12, top: 16, width: 33.25, height: 16 },
        n_1_157: { position: 'absolute', left: 0, top: 0, width: 33.25, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_158: { position: 'absolute', left: 49.25, top: 14, width: 20, height: 20 },
        n_1_160: { position: 'absolute', left: 193.45, top: 14, width: 180.55, height: 48 },
        n_1_161: { position: 'absolute', left: 0, top: 0, width: 180.55, height: 24 },
        n_1_162: { position: 'absolute', left: 149.69, top: 0, width: 30.86, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_163: { position: 'absolute', left: 0, top: 28, width: 180.55, height: 20 },
        n_1_164: { position: 'absolute', left: 0, top: 0, width: 49.48, height: 20 },
        n_1_165: { position: 'absolute', left: 0, top: 0, width: 49.48, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_166: { position: 'absolute', left: 57.49, top: 2, width: 123.06, height: 16 },
        n_1_167: { position: 'absolute', left: 0, top: 0, width: 103.06, height: 16 },
        n_1_168: { position: 'absolute', left: 0, top: 0, width: 103.06, height: 16, ...T.typography.label, color: T.colors.danger, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_169: { position: 'absolute', left: 107.06, top: 0, width: 16, height: 16 },
        n_1_172: { position: 'absolute', left: 0, top: 309, width: 390, height: 56 },
        n_1_173: { position: 'absolute', left: 111.96, top: 4, width: 166.08, height: 48, borderRadius: T.radii.sm },
        n_1_174: { position: 'absolute', left: 12, top: 16, width: 114.08, height: 16 },
        n_1_175: { position: 'absolute', left: 0, top: 0, width: 114.08, height: 16, ...T.typography.label, color: T.colors.muted, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_176: { position: 'absolute', left: 134.08, top: 14, width: 20, height: 20 },
        n_1_180: { position: 'absolute', left: 0, top: 820, width: 390, height: 64, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_181: { position: 'absolute', left: 0, top: 1, width: 390, height: 63 },
        n_1_182: { position: 'absolute', left: 0, top: 0, width: 130, height: 63 },
        n_1_183: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_186: { position: 'absolute', left: 51.21, top: 37.5, width: 27.58, height: 16 },
        n_1_187: { position: 'absolute', left: 0, top: 0, width: 27.58, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'ltr', includeFontPadding: false },
        n_1_188: { position: 'absolute', left: 130, top: 0, width: 130, height: 63 },
        n_1_189: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_191: { position: 'absolute', left: 43.405, top: 37.5, width: 43.19, height: 16 },
        n_1_192: { position: 'absolute', left: 0, top: 0, width: 43.19, height: 16, ...T.typography.labelMedium, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_193: { position: 'absolute', left: 260, top: 0, width: 130, height: 63 },
        n_1_194: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_196: { position: 'absolute', left: 39.51, top: 37.5, width: 50.98, height: 16 },
        n_1_197: { position: 'absolute', left: 0, top: 0, width: 50.98, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
});
