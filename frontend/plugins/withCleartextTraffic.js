const { withAndroidManifest } = require('@expo/config-plugins');

// Allow plain HTTP so the app can reach a LAN backend during development.
module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];

    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
    }

    return config;
  });
};
