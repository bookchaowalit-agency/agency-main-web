const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// The bundled price list is the site's own public/offers.json, so there is one copy of every price.
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, '../public')];
module.exports = config;
