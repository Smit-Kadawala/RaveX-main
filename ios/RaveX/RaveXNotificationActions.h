#import <React/RCTEventEmitter.h>

/// Passes Reply / Mark as read presses on chat notifications to JavaScript.
/// AppDelegate's notification delegate calls +enqueueAction:completion:; the
/// completion handler is held until JavaScript reports the API call finished
/// (or 25 seconds pass), so iOS keeps the app awake while it runs.
@interface RaveXNotificationActions : RCTEventEmitter

+ (void)enqueueAction:(NSDictionary *)action completion:(void (^)(void))completion;

@end
