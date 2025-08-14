const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ensure vector icons are properly handled
config.resolver.assetExts.push('ttf', 'otf');

module.exports = config; 