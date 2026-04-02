const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Stub out native-only modules on web so Metro doesn't crash
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Skip these modules entirely on web
  if (platform === 'web') {
    const nativeOnly = [
      'expo-sqlite',
      'expo-asset',
      'expo-file-system',
      'expo-constants',
    ];
    if (nativeOnly.includes(moduleName)) {
      return {
        type: 'sourceFile',
        filePath: require.resolve('./web-stubs/empty.js'),
      };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;