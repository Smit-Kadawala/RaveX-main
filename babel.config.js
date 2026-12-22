module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '$api': './src/shared/api',
          '$analytics': './src/shared/analytics',
          '$components': './src/components',
          '$constants': './src/shared/constants',
          '$provider': './src/shared/provider',
          '$storage': './src/shared/storage',
          '$theme': './src/theme',
          '$zustand': './src/zustand',
        },
      },
    ],
  ],
};
