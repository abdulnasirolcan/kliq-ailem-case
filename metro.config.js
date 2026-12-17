const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer/expo');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

config.transformer.minifierConfig = {
  ...config.transformer.minifierConfig,
  mangle: { ...config.transformer.minifierConfig?.mangle, toplevel: true },
  compress: { ...config.transformer.minifierConfig?.compress, drop_console: true },
};

module.exports = config;
