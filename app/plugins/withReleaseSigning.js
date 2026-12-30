const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Signs release builds with a release keystore when the HUNAH_RELEASE_* variables are set.
 */
module.exports = function withReleaseSigning(config) {
  const storeFile = process.env.HUNAH_RELEASE_KEYSTORE;
  const storePassword = process.env.HUNAH_RELEASE_KEYSTORE_PASS;
  const keyAlias = process.env.HUNAH_RELEASE_KEY_ALIAS;
  const keyPassword = process.env.HUNAH_RELEASE_KEY_PASS;

  if (!storeFile || !storePassword || !keyAlias || !keyPassword) {
    return config;
  }

  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withReleaseSigning expects a Groovy app/build.gradle');
    }

    let contents = cfg.modResults.contents;

    const releaseConfig = `        release {
            storeFile file(project.property('hunahReleaseStoreFile'))
            storePassword project.property('hunahReleaseStorePassword')
            keyAlias project.property('hunahReleaseKeyAlias')
            keyPassword project.property('hunahReleaseKeyPassword')
            enableV1Signing true
            enableV2Signing true
            enableV3Signing true
        }
`;

    if (!contents.includes('hunahReleaseStoreFile')) {
      contents = contents.replace(/(signingConfigs \{\n)/, `$1${releaseConfig}`);
    }

    contents = contents.replace(
      /(buildTypes \{[\s\S]*?release \{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig signingConfigs.release',
    );

    cfg.modResults.contents = contents;
    return cfg;
  });
};
