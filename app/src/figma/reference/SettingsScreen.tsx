import { StyleSheet, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_ICONS } from '@/figma/assets';
import { FigmaCanvas } from '@/ui/FigmaCanvas';

// Source: 03-settings.json (1:300, الإعدادات — هنا).
// Every Figma node in this frame is rendered below with its node id as testID and its spec in src/figma/specs/settings.json.
export function SettingsScreen() {
  const router = useRouter();
  return (
    <FigmaCanvas width={390} height={914}>
      <View testID="1:300" style={styles.n_1_300}>
        <View testID="1:301" style={styles.n_1_301}>
          <View testID="1:302" style={styles.n_1_302}>
            <Text testID="1:303" style={styles.n_1_303}>{"الإعدادات"}</Text>
          </View>
        </View>
        <View testID="1:304" style={styles.n_1_304}>
          <View testID="1:305" style={styles.n_1_305}>
            <View testID="1:306" style={styles.n_1_306}>
              <View testID="1:307" style={styles.n_1_307}>
                <Text testID="1:308" style={styles.n_1_308}>{"عائلة بن علي"}</Text>
              </View>
              <View testID="1:309" style={styles.n_1_309}>
                <View testID="1:310" style={styles.n_1_310}>
                  <View testID="1:311" style={styles.n_1_311}>
                    <Text testID="1:312" style={styles.n_1_312}>{"عمر بن علي"}</Text>
                  </View>
                  <View testID="1:313" style={styles.n_1_313}>
                    <Text testID="1:314" style={styles.n_1_314}>{"+213 555 01 48 92"}</Text>
                  </View>
                </View>
                <View testID="1:315" style={styles.n_1_315}>
                  <Text testID="1:316" style={styles.n_1_316}>{"ع"}</Text>
                </View>
              </View>
            </View>
          </View>
          <View testID="1:317" style={styles.n_1_317}>
            <View testID="1:318" style={styles.n_1_318}>
              <Text testID="1:319" style={styles.n_1_319}>{"الموقع والعائلة"}</Text>
            </View>
            <View testID="1:320" style={styles.n_1_320}>
              <View testID="1:321" style={styles.n_1_321}>
                <View testID="1:322" style={styles.n_1_322}>
                  <View testID="1:323" style={styles.n_1_323}></View>
                </View>
                <View testID="1:324" style={styles.n_1_324}>
                  <View testID="1:325" style={styles.n_1_325}>
                    <Text testID="1:326" style={styles.n_1_326}>{"مشاركة موقعي المباشر"}</Text>
                  </View>
                  <View testID="1:327" style={styles.n_1_327}>
                    <Text testID="1:328" style={styles.n_1_328}>{"ظاهر لأفراد عائلة بن علي"}</Text>
                  </View>
                </View>
              </View>
              <View testID="1:329" style={styles.n_1_329}></View>
              <View testID="1:330" style={styles.n_1_330}>
                <View testID="1:331" pointerEvents="none" style={styles.n_1_331}>
                  <SvgXml xml={FIGMA_ICONS["1:331"]} width={20} height={20} />
                </View>
                <View testID="1:333" style={styles.n_1_333}>
                  <View testID="1:334" style={styles.n_1_334}>
                    <Text testID="1:335" style={styles.n_1_335}>{"العائلات والمجموعات"}</Text>
                  </View>
                  <View testID="1:336" style={styles.n_1_336}>
                    <Text testID="1:337" style={styles.n_1_337}>{"3 مجموعات نشطة"}</Text>
                  </View>
                </View>
              </View>
              <View testID="1:338" style={styles.n_1_338}></View>
              <View testID="1:339" style={styles.n_1_339}>
                <View testID="1:340" style={styles.n_1_340}>
                  <View testID="1:341" style={styles.n_1_341}>
                    <Text testID="1:342" style={styles.n_1_342}>{"نسخ"}</Text>
                  </View>
                  <View testID="1:343" pointerEvents="none" style={styles.n_1_343}>
                    <SvgXml xml={FIGMA_ICONS["1:343"]} width={20} height={20} />
                  </View>
                </View>
                <View testID="1:346" style={styles.n_1_346}>
                  <View testID="1:347" style={styles.n_1_347}>
                    <View testID="1:348" style={styles.n_1_348}>
                      <Text testID="1:349" style={styles.n_1_349}>{"مشرف"}</Text>
                    </View>
                    <View testID="1:350" style={styles.n_1_350}>
                      <Text testID="1:351" style={styles.n_1_351}>{"رمز دعوة المجموعة"}</Text>
                    </View>
                  </View>
                  <View testID="1:352" style={styles.n_1_352}>
                    <Text testID="1:353" style={styles.n_1_353}>{"842 910"}</Text>
                  </View>
                </View>
              </View>
              <View testID="1:354" style={styles.n_1_354}></View>
              <View testID="1:355" style={styles.n_1_355}>
                <View testID="1:356" pointerEvents="none" style={styles.n_1_356}>
                  <SvgXml xml={FIGMA_ICONS["1:356"]} width={20} height={20} />
                </View>
                <View testID="1:358" style={styles.n_1_358}>
                  <View testID="1:359" style={styles.n_1_359}>
                    <Text testID="1:360" style={styles.n_1_360}>{"الخرائط دون اتصال"}</Text>
                  </View>
                  <View testID="1:361" style={styles.n_1_361}>
                    <Text testID="1:362" style={styles.n_1_362}>{"مكة المكرمة والمدينة المنورة"}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View testID="1:363" style={styles.n_1_363}>
            <View testID="1:364" style={styles.n_1_364}>
              <Text testID="1:365" style={styles.n_1_365}>{"اللغة والتنبيهات"}</Text>
            </View>
            <View testID="1:366" style={styles.n_1_366}>
              <View testID="1:367" style={styles.n_1_367}>
                <View testID="1:368" style={styles.n_1_368}>
                  <View testID="1:369" pointerEvents="none" style={styles.n_1_369}>
                    <SvgXml xml={FIGMA_ICONS["1:369"]} width={20} height={20} />
                  </View>
                  <View testID="1:371" style={styles.n_1_371}>
                    <Text testID="1:372" style={styles.n_1_372}>{"العربية"}</Text>
                  </View>
                </View>
                <View testID="1:373" style={styles.n_1_373}>
                  <Text testID="1:374" style={styles.n_1_374}>{"لغة التطبيق"}</Text>
                </View>
              </View>
              <View testID="1:375" style={styles.n_1_375}></View>
              <View testID="1:376" style={styles.n_1_376}>
                <View testID="1:377" style={styles.n_1_377}>
                  <View testID="1:378" style={styles.n_1_378}></View>
                </View>
                <View testID="1:379" style={styles.n_1_379}>
                  <View testID="1:380" style={styles.n_1_380}>
                    <Text testID="1:381" style={styles.n_1_381}>{"تنبيهات الوصول والمغادرة"}</Text>
                  </View>
                  <View testID="1:382" style={styles.n_1_382}>
                    <Text testID="1:383" style={styles.n_1_383}>{"إشعار عند وصول الوالدين"}</Text>
                  </View>
                </View>
              </View>
              <View testID="1:384" style={styles.n_1_384}></View>
              <View testID="1:385" style={styles.n_1_385}>
                <View testID="1:386" pointerEvents="none" style={styles.n_1_386}>
                  <SvgXml xml={FIGMA_ICONS["1:386"]} width={20} height={20} />
                </View>
                <View testID="1:388" style={styles.n_1_388}>
                  <Text testID="1:389" style={styles.n_1_389}>{"الدليل والمساعدة"}</Text>
                </View>
              </View>
            </View>
          </View>
          <View testID="1:390" style={styles.n_1_390}>
            <View testID="1:391" style={styles.n_1_391}>
              <View testID="1:392" style={styles.n_1_392}>
                <Text testID="1:393" style={styles.n_1_393}>{"تسجيل الخروج"}</Text>
              </View>
            </View>
          </View>
        </View>
        <View testID="1:394" style={styles.n_1_394}>
          <View testID="1:395" style={styles.n_1_395}>
            <Pressable testID="1:396" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/vpn")} style={styles.n_1_396}>
              <View testID="1:397" pointerEvents="none" style={styles.n_1_397}>
                <SvgXml xml={FIGMA_ICONS["1:397"]} width={24} height={24} />
              </View>
              <View testID="1:400" style={styles.n_1_400}>
                <Text testID="1:401" style={styles.n_1_401}>{"VPN"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:402" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/")} style={styles.n_1_402}>
              <View testID="1:403" pointerEvents="none" style={styles.n_1_403}>
                <SvgXml xml={FIGMA_ICONS["1:403"]} width={24} height={24} />
              </View>
              <View testID="1:407" style={styles.n_1_407}>
                <Text testID="1:408" style={styles.n_1_408}>{"الخريطة"}</Text>
              </View>
            </Pressable>
            <Pressable testID="1:409" accessibilityRole="button" accessibilityLabel={"Tab"} onPress={() => router.push("/settings")} style={styles.n_1_409}>
              <View testID="1:410" pointerEvents="none" style={styles.n_1_410}>
                <SvgXml xml={FIGMA_ICONS["1:410"]} width={24} height={24} />
              </View>
              <View testID="1:412" style={styles.n_1_412}>
                <Text testID="1:413" style={styles.n_1_413}>{"الإعدادات"}</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </FigmaCanvas>
  );
}

const styles = StyleSheet.create({
        n_1_300: { position: 'absolute', left: 0, top: 0, width: 390, height: 914, backgroundColor: T.colors.white },
        n_1_301: { position: 'absolute', left: 0, top: 0, width: 390, height: 65, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 0, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_302: { position: 'absolute', left: 16, top: 20, width: 358, height: 32 },
        n_1_303: { position: 'absolute', left: 266.39, top: 0, width: 91.61, height: 32, ...T.typography.heading, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_304: { position: 'absolute', left: 0, top: 65, width: 390, height: 785 },
        n_1_305: { position: 'absolute', left: 0, top: 16, width: 390, height: 86, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_306: { position: 'absolute', left: 0, top: 1, width: 390, height: 84 },
        n_1_307: { position: 'absolute', left: 16, top: 34, width: 70.2, height: 16 },
        n_1_308: { position: 'absolute', left: 0, top: 0, width: 70.2, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_309: { position: 'absolute', left: 191.58, top: 18, width: 182.42, height: 48 },
        n_1_310: { position: 'absolute', left: 0, top: 0, width: 122.42, height: 48 },
        n_1_311: { position: 'absolute', left: 0, top: 0, width: 122.42, height: 24 },
        n_1_312: { position: 'absolute', left: 49.83, top: 0, width: 72.59, height: 24, ...T.typography.bodyStrong, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_313: { position: 'absolute', left: 0, top: 28, width: 122.42, height: 20 },
        n_1_314: { position: 'absolute', left: 0, top: 0, width: 122.42, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'left', writingDirection: 'ltr', includeFontPadding: false },
        n_1_315: { position: 'absolute', left: 134.42, top: 0, width: 48, height: 48, backgroundColor: T.colors.black, borderRadius: T.radii.full },
        n_1_316: { position: 'absolute', left: 18.14, top: 10.5, width: 11.72, height: 27, ...T.typography.markerInitial, color: T.colors.white, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_317: { position: 'absolute', left: 0, top: 122, width: 390, height: 317 },
        n_1_318: { position: 'absolute', left: 0, top: 0, width: 390, height: 24 },
        n_1_319: { position: 'absolute', left: 292.86, top: 0, width: 81.14, height: 16, ...T.typography.label, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_320: { position: 'absolute', left: 0, top: 24, width: 390, height: 293, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_321: { position: 'absolute', left: 0, top: 1, width: 390, height: 72 },
        n_1_322: { position: 'absolute', left: 16, top: 20, width: 56, height: 32, backgroundColor: T.colors.success, borderRadius: T.radii.full },
        n_1_323: { position: 'absolute', left: 28, top: 4, width: 24, height: 24, backgroundColor: T.colors.white, borderRadius: T.radii.full },
        n_1_324: { position: 'absolute', left: 242.52, top: 12, width: 131.48, height: 48 },
        n_1_325: { position: 'absolute', left: 0, top: 0, width: 131.48, height: 24 },
        n_1_326: { position: 'absolute', left: 0, top: 0, width: 131.48, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_327: { position: 'absolute', left: 0, top: 28, width: 131.48, height: 20 },
        n_1_328: { position: 'absolute', left: 4.67, top: 0, width: 126.81, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_329: { position: 'absolute', left: 16, top: 73, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_330: { position: 'absolute', left: 0, top: 74, width: 390, height: 72 },
        n_1_331: { position: 'absolute', left: 16, top: 26, width: 20, height: 20 },
        n_1_333: { position: 'absolute', left: 248.72, top: 12, width: 125.28, height: 48 },
        n_1_334: { position: 'absolute', left: 0, top: 0, width: 125.28, height: 24 },
        n_1_335: { position: 'absolute', left: 0, top: 0, width: 125.28, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_336: { position: 'absolute', left: 0, top: 28, width: 125.28, height: 20 },
        n_1_337: { position: 'absolute', left: 26.92, top: 0, width: 98.36, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_338: { position: 'absolute', left: 16, top: 146, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_339: { position: 'absolute', left: 0, top: 147, width: 390, height: 72 },
        n_1_340: { position: 'absolute', left: 16, top: 12, width: 72.83, height: 48, backgroundColor: T.colors.surfaceMuted, borderRadius: T.radii.sm },
        n_1_341: { position: 'absolute', left: 12, top: 16, width: 24.83, height: 16 },
        n_1_342: { position: 'absolute', left: 0, top: 0, width: 24.83, height: 16, ...T.typography.label, color: T.colors.black, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_343: { position: 'absolute', left: 40.83, top: 14, width: 20, height: 20 },
        n_1_346: { position: 'absolute', left: 218.77, top: 12, width: 155.23, height: 48 },
        n_1_347: { position: 'absolute', left: 0, top: 0, width: 155.23, height: 24 },
        n_1_348: { position: 'absolute', left: 0, top: 4, width: 35.34, height: 16 },
        n_1_349: { position: 'absolute', left: 0, top: 0, width: 35.34, height: 16, ...T.typography.label, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_350: { position: 'absolute', left: 43.34, top: 0, width: 111.89, height: 24 },
        n_1_351: { position: 'absolute', left: 0, top: 0, width: 111.89, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_352: { position: 'absolute', left: 0, top: 28, width: 155.23, height: 20 },
        n_1_353: { position: 'absolute', left: 0, top: 0, width: 53.72, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'left', writingDirection: 'ltr', includeFontPadding: false },
        n_1_354: { position: 'absolute', left: 16, top: 219, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_355: { position: 'absolute', left: 0, top: 220, width: 390, height: 72 },
        n_1_356: { position: 'absolute', left: 16, top: 26, width: 20, height: 20 },
        n_1_358: { position: 'absolute', left: 228.42, top: 12, width: 145.58, height: 48 },
        n_1_359: { position: 'absolute', left: 0, top: 0, width: 145.58, height: 24 },
        n_1_360: { position: 'absolute', left: 32.69, top: 0, width: 112.89, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_361: { position: 'absolute', left: 0, top: 28, width: 145.58, height: 20 },
        n_1_362: { position: 'absolute', left: 0, top: 0, width: 145.58, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_363: { position: 'absolute', left: 0, top: 459, width: 390, height: 228 },
        n_1_364: { position: 'absolute', left: 0, top: 0, width: 390, height: 24 },
        n_1_365: { position: 'absolute', left: 289.55, top: 0, width: 84.45, height: 16, ...T.typography.label, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_366: { position: 'absolute', left: 0, top: 24, width: 390, height: 204, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_367: { position: 'absolute', left: 0, top: 1, width: 390, height: 64 },
        n_1_368: { position: 'absolute', left: 16, top: 22, width: 61.17, height: 20 },
        n_1_369: { position: 'absolute', left: 0, top: 0, width: 20, height: 20 },
        n_1_371: { position: 'absolute', left: 28, top: 0, width: 33.17, height: 20 },
        n_1_372: { position: 'absolute', left: 0, top: 0, width: 33.17, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_373: { position: 'absolute', left: 305.47, top: 20, width: 68.53, height: 24 },
        n_1_374: { position: 'absolute', left: 0, top: 0, width: 68.53, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_375: { position: 'absolute', left: 16, top: 65, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_376: { position: 'absolute', left: 0, top: 66, width: 390, height: 72 },
        n_1_377: { position: 'absolute', left: 16, top: 20, width: 56, height: 32, backgroundColor: T.colors.success, borderRadius: T.radii.full },
        n_1_378: { position: 'absolute', left: 28, top: 4, width: 24, height: 24, backgroundColor: T.colors.white, borderRadius: T.radii.full },
        n_1_379: { position: 'absolute', left: 221.42, top: 12, width: 152.58, height: 48 },
        n_1_380: { position: 'absolute', left: 0, top: 0, width: 152.58, height: 24 },
        n_1_381: { position: 'absolute', left: 0, top: 0, width: 152.58, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_382: { position: 'absolute', left: 0, top: 28, width: 152.58, height: 20 },
        n_1_383: { position: 'absolute', left: 21.49, top: 0, width: 131.09, height: 20, ...T.typography.bodySmall, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_384: { position: 'absolute', left: 16, top: 138, width: 358, height: 1, backgroundColor: T.colors.line },
        n_1_385: { position: 'absolute', left: 0, top: 139, width: 390, height: 64 },
        n_1_386: { position: 'absolute', left: 16, top: 22, width: 20, height: 20 },
        n_1_388: { position: 'absolute', left: 268.91, top: 20, width: 105.09, height: 24 },
        n_1_389: { position: 'absolute', left: 0, top: 0, width: 105.09, height: 24, ...T.typography.body, color: T.colors.black, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_390: { position: 'absolute', left: 0, top: 707, width: 390, height: 62 },
        n_1_391: { position: 'absolute', left: 0, top: 0, width: 390, height: 62, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 1, borderLeftWidth: 0 },
        n_1_392: { position: 'absolute', left: 0, top: 1, width: 390, height: 60 },
        n_1_393: { position: 'absolute', left: 154.955, top: 21.5, width: 80.09, height: 16, ...T.typography.label, color: T.colors.danger, textAlign: 'center', writingDirection: 'rtl', includeFontPadding: false },
        n_1_394: { position: 'absolute', left: 0, top: 850, width: 390, height: 64, backgroundColor: T.colors.white, borderColor: T.colors.line, borderTopWidth: 1, borderRightWidth: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
        n_1_395: { position: 'absolute', left: 0, top: 1, width: 390, height: 63 },
        n_1_396: { position: 'absolute', left: 0, top: 0, width: 130, height: 63 },
        n_1_397: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_400: { position: 'absolute', left: 51.21, top: 37.5, width: 27.58, height: 16 },
        n_1_401: { position: 'absolute', left: 0, top: 0, width: 27.58, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'ltr', includeFontPadding: false },
        n_1_402: { position: 'absolute', left: 130, top: 0, width: 130, height: 63 },
        n_1_403: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_407: { position: 'absolute', left: 43.405, top: 37.5, width: 43.19, height: 16 },
        n_1_408: { position: 'absolute', left: 0, top: 0, width: 43.19, height: 16, ...T.typography.labelMedium, color: T.colors.muted, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
        n_1_409: { position: 'absolute', left: 260, top: 0, width: 130, height: 63 },
        n_1_410: { position: 'absolute', left: 53, top: 9.5, width: 24, height: 24 },
        n_1_412: { position: 'absolute', left: 39.51, top: 37.5, width: 50.98, height: 16 },
        n_1_413: { position: 'absolute', left: 0, top: 0, width: 50.98, height: 16, ...T.typography.labelMedium, color: T.colors.accent, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
});
