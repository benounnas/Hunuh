LOCAL_IP := $(shell ip route get 1 2>/dev/null | awk '{print $$7; exit}')
API_URL ?= http://$(LOCAL_IP):8060
PRODUCTION_API_URL := https://api.example.com
APK_DIR := $(CURDIR)/build
DEVICE_SERIAL ?= $(shell adb devices | awk 'NR > 1 && $$2 == "device" { print $$1; exit }')
TEST_ABI ?= $(shell if [ -n "$(DEVICE_SERIAL)" ]; then adb -s "$(DEVICE_SERIAL)" shell getprop ro.product.cpu.abi 2>/dev/null | tr -d '\r'; fi)
TEST_ABI := $(if $(TEST_ABI),$(TEST_ABI),arm64-v8a)
JAVA_HOME ?= $(shell dirname $$(dirname $$(readlink -f $$(command -v java))))
ANDROID_HOME ?= $(HOME)/android-sdk
ANDROID_SDK_ROOT ?= $(ANDROID_HOME)
APKSIGNER ?= $(ANDROID_HOME)/build-tools/36.0.0/apksigner

export JAVA_HOME
export ANDROID_HOME
export ANDROID_SDK_ROOT

.PHONY: backend mobile serve fresh test apk-local prod prod-verify

backend:
	docker compose -f backend/docker-compose.yml up -d app
	@echo "API : http://localhost:8060/api/v1/health"

mobile:
	cd app && EXPO_PUBLIC_API_URL=$(API_URL) bunx expo start

adb-reverse:
	adb reverse tcp:8060 tcp:8060
	adb reverse tcp:8081 tcp:8081

serve: backend adb-reverse mobile

fresh:
	docker compose -f backend/docker-compose.yml run --rm -T app php artisan migrate:fresh --seed

test:
	docker compose -f backend/docker-compose.yml run --rm -T app php artisan test --compact
	cd app && bun run typecheck && bun run test && bun run lint

apk-local:
	@mkdir -p "$(APK_DIR)"
	@echo "API: $(API_URL) ABI: $(TEST_ABI)"
	cd app && HUNAH_ALLOW_CLEARTEXT=1 EXPO_PUBLIC_API_URL=$(API_URL) bunx expo prebuild --platform android --clean
	cd app/android && ORG_GRADLE_PROJECT_reactNativeArchitectures=$(TEST_ABI) EXPO_PUBLIC_API_URL=$(API_URL) ./gradlew assembleRelease
	cp app/android/app/build/outputs/apk/release/app-release.apk "$(APK_DIR)/hunah-local.apk"
	@echo "APK ready -> $(APK_DIR)/hunah-local.apk"

prod:
	@test -n "$$HUNAH_RELEASE_KEYSTORE" || (echo "Refusing to build: no release keystore. Set HUNAH_RELEASE_KEYSTORE, _KEYSTORE_PASS, _KEY_ALIAS and _KEY_PASS." && exit 1)
	@test -f "$$HUNAH_RELEASE_KEYSTORE" || (echo "Refusing to build: HUNAH_RELEASE_KEYSTORE does not point at a file." && exit 1)
	@mkdir -p "$(APK_DIR)"
	cd app && bunx expo prebuild --platform android --clean
	cd app/android && EXPO_PUBLIC_API_URL=$(PRODUCTION_API_URL) ./gradlew assembleRelease \
		-PhunahReleaseStoreFile="$$HUNAH_RELEASE_KEYSTORE" \
		-PhunahReleaseStorePassword="$$HUNAH_RELEASE_KEYSTORE_PASS" \
		-PhunahReleaseKeyAlias="$$HUNAH_RELEASE_KEY_ALIAS" \
		-PhunahReleaseKeyPassword="$$HUNAH_RELEASE_KEY_PASS"
	cp app/android/app/build/outputs/apk/release/app-release.apk "$(APK_DIR)/hunah-production.apk"
	@echo "APK ready -> $(APK_DIR)/hunah-production.apk"

prod-verify:
	@test -f "$(APK_DIR)/hunah-production.apk" || (echo "No production APK built yet." && exit 1)
	@$(APKSIGNER) verify --print-certs "$(APK_DIR)/hunah-production.apk" | grep -E "Signer #1 certificate DN|SHA-256"
	@unzip -p "$(APK_DIR)/hunah-production.apk" assets/index.android.bundle | grep -qa "$(PRODUCTION_API_URL)" \
		&& echo "OK embedded origin $(PRODUCTION_API_URL)" || (echo "FAIL embedded origin missing" && exit 1)
	@unzip -p "$(APK_DIR)/hunah-production.apk" AndroidManifest.xml | grep -qa "usesCleartextTraffic" \
		&& (echo "FAIL cleartext enabled" && exit 1) || echo "OK cleartext disabled"
	@for abi in armeabi-v7a arm64-v8a x86 x86_64; do \
		unzip -l "$(APK_DIR)/hunah-production.apk" | grep -q "lib/$$abi/" \
			&& echo "OK native code for $$abi" \
			|| (echo "FAIL no native code for $$abi" && exit 1); \
	done
