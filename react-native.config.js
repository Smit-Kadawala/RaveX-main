module.exports = {
  dependencies: {
    // Notifee draws Android notifications (app icon, Reply, Mark as read).
    // iOS shows the APNs alert itself and handles those buttons natively in
    // AppDelegate, so Notifee stays out of the iOS notification delegate chain.
    '@notifee/react-native': {
      platforms: { ios: null },
    },
  },
};
