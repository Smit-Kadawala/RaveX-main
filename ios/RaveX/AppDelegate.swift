import UIKit
import UserNotifications
import FirebaseCore
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
class AppDelegate: UIResponder, UIApplicationDelegate, RNAppAuthAuthorizationFlowManager {
  var window: UIWindow?
  weak var authorizationFlowManagerDelegate: RNAppAuthAuthorizationFlowManagerDelegate?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // Push notifications (FCM). Skipped when GoogleService-Info.plist is
    // missing so builds without Firebase keep launching.
    if FirebaseApp.app() == nil,
       Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
      FirebaseApp.configure()
    }
    ChatNotificationActions.shared.install()

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory
    self.launchOptions = launchOptions

    // The window and React Native root are created by SceneDelegate: apps
    // built with the iOS 27 SDK must adopt the UIScene lifecycle or UIKit
    // traps on launch.
    return true
  }

  /// Kept for SceneDelegate, which starts React Native once the scene exists.
  var launchOptions: [UIApplication.LaunchOptionsKey: Any]?

  func application(
    _ application: UIApplication,
    configurationForConnecting connectingSceneSession: UISceneSession,
    options: UIScene.ConnectionOptions
  ) -> UISceneConfiguration {
    let configuration = UISceneConfiguration(
      name: "Default Configuration",
      sessionRole: connectingSceneSession.role
    )
    configuration.delegateClass = SceneDelegate.self
    return configuration
  }

  /// Google Sign-In and AppAuth redirect URLs. With scenes, UIKit delivers
  /// these to SceneDelegate, which forwards them here.
  @discardableResult
  func handleOpenURL(_ url: URL) -> Bool {
    if let authorizationFlowManagerDelegate,
       authorizationFlowManagerDelegate.resumeExternalUserAgentFlow(with: url) {
      return true
    }
    return GIDSignIn.sharedInstance.handle(url)
  }

  func application(
    _ app: UIApplication,
    open url: URL,
    options: [UIApplication.OpenURLOptionsKey: Any] = [:]
  ) -> Bool {
    handleOpenURL(url)
  }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
          let appDelegate = UIApplication.shared.delegate as? AppDelegate,
          let factory = appDelegate.reactNativeFactory
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // Libraries that look up the key window through the app delegate.
    appDelegate.window = window

    factory.startReactNative(
      withModuleName: "RaveX",
      in: window,
      launchOptions: appDelegate.launchOptions
    )

    // A URL that cold-launched the app (e.g. an auth redirect).
    for context in connectionOptions.urlContexts {
      appDelegate.handleOpenURL(context.url)
    }
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    guard let appDelegate = UIApplication.shared.delegate as? AppDelegate else { return }
    for context in URLContexts {
      appDelegate.handleOpenURL(context.url)
    }
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}

/// Adds Reply and Mark as read to chat notifications (APNs category
/// "chat_message") and passes those presses to JavaScript.
///
/// Firebase Messaging becomes the notification-center delegate when the app
/// finishes launching but ignores action buttons. This class wraps whichever
/// delegate is installed at that point: it handles the two chat actions and
/// forwards everything else (banners, taps) unchanged.
final class ChatNotificationActions: NSObject, UNUserNotificationCenterDelegate {
  static let shared = ChatNotificationActions()
  static let category = "chat_message"

  private var inner: UNUserNotificationCenterDelegate?
  private var installed = false

  func install() {
    guard !installed else { return }
    installed = true

    let reply = UNTextInputNotificationAction(
      identifier: "reply",
      title: "Reply",
      options: [],
      textInputButtonTitle: "Send",
      textInputPlaceholder: "Message"
    )
    let markRead = UNNotificationAction(identifier: "mark_read", title: "Mark as read", options: [])
    let chat = UNNotificationCategory(
      identifier: Self.category,
      actions: [reply, markRead],
      intentIdentifiers: [],
      options: []
    )
    UNUserNotificationCenter.current().setNotificationCategories([chat])

    // Observers run in the order they were added. Libraries register theirs
    // at load time, so this one runs after Firebase has set its delegate.
    NotificationCenter.default.addObserver(
      forName: UIApplication.didFinishLaunchingNotification,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      self?.wrapCurrentDelegate()
    }
  }

  private func wrapCurrentDelegate() {
    let center = UNUserNotificationCenter.current()
    guard center.delegate !== self else { return }
    inner = center.delegate
    center.delegate = self
  }

  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    willPresent notification: UNNotification,
    withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    let selector = #selector(UNUserNotificationCenterDelegate.userNotificationCenter(_:willPresent:withCompletionHandler:))
    if let inner, inner.responds(to: selector) {
      inner.userNotificationCenter?(center, willPresent: notification, withCompletionHandler: completionHandler)
    } else {
      completionHandler([])
    }
  }

  func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    didReceive response: UNNotificationResponse,
    withCompletionHandler completionHandler: @escaping () -> Void
  ) {
    let actionId = response.actionIdentifier
    let content = response.notification.request.content
    guard actionId == "reply" || actionId == "mark_read",
          let conversationId = content.userInfo["conversation_id"] as? String
    else {
      let selector = #selector(UNUserNotificationCenterDelegate.userNotificationCenter(_:didReceive:withCompletionHandler:))
      if let inner, inner.responds(to: selector) {
        inner.userNotificationCenter?(center, didReceive: response, withCompletionHandler: completionHandler)
      } else {
        completionHandler()
      }
      return
    }

    var action: [String: Any] = [
      "id": UUID().uuidString,
      "action": actionId,
      "conversationId": conversationId,
      "title": content.title,
    ]
    if let messageId = content.userInfo["message_id"] as? String {
      action["messageId"] = messageId
    }
    if let input = response as? UNTextInputNotificationResponse {
      action["text"] = input.userText
    }

    // Like WhatsApp, acting on a chat clears all of its notifications.
    center.getDeliveredNotifications { delivered in
      let ids = delivered
        .filter { $0.request.content.threadIdentifier == conversationId }
        .map { $0.request.identifier }
      center.removeDeliveredNotifications(withIdentifiers: ids)
    }

    RaveXNotificationActions.enqueueAction(action, completion: completionHandler)
  }

  func userNotificationCenter(_ center: UNUserNotificationCenter, openSettingsFor notification: UNNotification?) {
    if #available(iOS 12.0, *) {
      inner?.userNotificationCenter?(center, openSettingsFor: notification)
    }
  }
}
