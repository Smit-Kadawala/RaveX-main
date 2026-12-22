#import "RaveXNotificationActions.h"

#import <UserNotifications/UserNotifications.h>

static NSString *const kActionEvent = @"RaveXNotificationAction";
static const int64_t kActionTimeoutSeconds = 25;

// All state is touched on the main queue only (the delegate callbacks and this
// module's methodQueue are both main).
static NSMutableArray<NSDictionary *> *pendingActions;
static NSMutableDictionary<NSString *, NSDictionary *> *runningActions;
static NSMutableDictionary<NSString *, void (^)(void)> *completions;
static __weak RaveXNotificationActions *listeningInstance;

static void EnsureState(void)
{
  if (pendingActions == nil) {
    pendingActions = [NSMutableArray array];
    runningActions = [NSMutableDictionary dictionary];
    completions = [NSMutableDictionary dictionary];
  }
}

static void ShowReplyFailed(NSDictionary *action)
{
  UNMutableNotificationContent *content = [UNMutableNotificationContent new];
  NSString *title = action[@"title"];
  content.title = title.length > 0 ? title : @"RaveX";
  content.body = @"Couldn't send your reply. Open the chat to try again.";
  content.sound = UNNotificationSound.defaultSound;
  NSString *conversationId = action[@"conversationId"];
  if (conversationId != nil) {
    content.threadIdentifier = conversationId;
  }
  UNNotificationRequest *request =
      [UNNotificationRequest requestWithIdentifier:[NSUUID UUID].UUIDString content:content trigger:nil];
  [UNUserNotificationCenter.currentNotificationCenter addNotificationRequest:request withCompletionHandler:nil];
}

static void FinishAction(NSString *actionId, BOOL succeeded)
{
  EnsureState();
  NSDictionary *action = runningActions[actionId];
  void (^completion)(void) = completions[actionId];
  [runningActions removeObjectForKey:actionId];
  [completions removeObjectForKey:actionId];
  if (action == nil) {
    return;
  }
  if (!succeeded && [action[@"action"] isEqualToString:@"reply"]) {
    ShowReplyFailed(action);
  }
  if (completion != nil) {
    completion();
  }
}

@implementation RaveXNotificationActions

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

- (NSArray<NSString *> *)supportedEvents
{
  return @[ kActionEvent ];
}

- (void)startObserving
{
  listeningInstance = self;
}

- (void)stopObserving
{
  if (listeningInstance == self) {
    listeningInstance = nil;
  }
}

+ (void)enqueueAction:(NSDictionary *)action completion:(void (^)(void))completion
{
  dispatch_async(dispatch_get_main_queue(), ^{
    EnsureState();
    NSString *actionId = action[@"id"];
    runningActions[actionId] = action;
    if (completion != nil) {
      completions[actionId] = [completion copy];
    }
    // Never keep iOS waiting forever if JavaScript cannot finish.
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, kActionTimeoutSeconds * NSEC_PER_SEC),
                   dispatch_get_main_queue(), ^{
                     FinishAction(actionId, NO);
                   });

    RaveXNotificationActions *listener = listeningInstance;
    if (listener != nil) {
      [listener sendEventWithName:kActionEvent body:action];
    } else {
      [pendingActions addObject:action];
    }
  });
}

RCT_EXPORT_METHOD(takePendingActions : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  EnsureState();
  NSArray *items = [pendingActions copy];
  [pendingActions removeAllObjects];
  resolve(items);
}

RCT_EXPORT_METHOD(finishAction : (NSString *)actionId succeeded : (BOOL)succeeded)
{
  FinishAction(actionId, succeeded);
}

RCT_EXPORT_METHOD(clearConversation : (NSString *)conversationId)
{
  UNUserNotificationCenter *center = UNUserNotificationCenter.currentNotificationCenter;
  [center getDeliveredNotificationsWithCompletionHandler:^(NSArray<UNNotification *> *notifications) {
    NSMutableArray<NSString *> *ids = [NSMutableArray array];
    for (UNNotification *notification in notifications) {
      if ([notification.request.content.threadIdentifier isEqualToString:conversationId]) {
        [ids addObject:notification.request.identifier];
      }
    }
    if (ids.count > 0) {
      [center removeDeliveredNotificationsWithIdentifiers:ids];
    }
  }];
}

@end
