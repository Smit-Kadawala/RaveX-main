module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|@react-native-community|@react-native-async-storage|@react-navigation|react-native-config|react-native-image-picker|react-native-linear-gradient|react-native-paper|react-native-safe-area-context|react-native-screens|react-native-sse|react-native-vector-icons|react-native-video)/)',
  ],
  moduleNameMapper: {
    '^react-native-config$': '<rootDir>/__mocks__/react-native-config.ts',
    '^react-native-mmkv$': '<rootDir>/__mocks__/react-native-mmkv.ts',
    '^mixpanel-react-native$': '<rootDir>/__mocks__/mixpanel-react-native.ts',
  },
};
