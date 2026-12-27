module.exports = {
  preset: 'react-native',
  // React Navigation は ESM で配布されているので Babel の変換対象に含める
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
};
