const config = require('./app.json').expo;

module.exports = () => {
  const nativeAppKey = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;
  return {
    ...config,
    plugins: [
      ...config.plugins,
      'expo-secure-store',
      [
        'expo-build-properties',
        { android: { extraMavenRepos: ['https://devrepo.kakao.com/nexus/content/groups/public/'] } },
      ],
      ...(nativeAppKey
        ? [[
            '@react-native-kakao/core',
            {
              nativeAppKey,
              android: { authCodeHandlerActivity: true },
              ios: { handleKakaoOpenUrl: true },
            },
          ]]
        : []),
    ],
  };
};
