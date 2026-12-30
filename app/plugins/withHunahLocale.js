const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Declares Arabic and French as supported Android locales so the app can sync
 * the system per-app language with the in-app language (RTL notifications on Android 13+).
 */
module.exports = function withHunahLocale(config) {
    config = withAndroidManifest(config, (cfg) => {
        const application = cfg.modResults.manifest.application && cfg.modResults.manifest.application[0];
        if (application) {
            application.$['android:localeConfig'] = '@xml/locales_config';
        }
        return cfg;
    });

    config = withDangerousMod(config, [
        'android',
        async (cfg) => {
            const dir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
            fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(
                path.join(dir, 'locales_config.xml'),
                `<?xml version="1.0" encoding="utf-8"?>\n<locale-config xmlns:android="http://schemas.android.com/apk/res/android">\n    <locale android:name="ar"/>\n    <locale android:name="fr"/>\n</locale-config>\n`,
            );
            return cfg;
        },
    ]);

    return config;
};
