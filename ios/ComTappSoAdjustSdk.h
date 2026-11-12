//#import <ComTappSoAdjustSdkSpec/ComTappSoAdjustSdkSpec.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
//#import <TappAdjust/TappAdjust-Swift.h>
//#import <TappAdjust/Tapp-Adjust-umbrella.h>

#import <Tapp/Tapp-Swift.h>
#import <Tapp/Tapp-umbrella.h>

#import <TappNetworking/TappNetworking-Swift.h>
#import <TappNetworking/Tapp-Networking-umbrella.h>

//
// Legacy definitions for RN versions before the new architecture.
// These legacy types are only needed when RCT_NEW_ARCH_ENABLED is NOT defined.
// We also guard the declarations so they’re only declared once.
//
#if !defined(RCT_NEW_ARCH_ENABLED)
#ifndef COMTAPPSOADJUSTSDK_LEGACY_TYPES
#define COMTAPPSOADJUSTSDK_LEGACY_TYPES

#import <functional>
namespace facebook {
  namespace react {
    // Define the callback type that accepts an event name as std::string and a payload.
    using EventEmitterCallback = std::function<void(const std::string&, NSDictionary*)>;
  }
}

// Rename the wrapper class to avoid conflicts:
@interface CTEventEmitterCallbackWrapper : NSObject
@property (nonatomic, copy) void (^eventEmitterCallback)(NSString *eventName, NSDictionary *payload);
@end

// Inline helper function to convert an Objective-C block to a std::function.
static inline facebook::react::EventEmitterCallback CTConvertBlockToStdFunction(void (^block)(NSString *, NSDictionary *)) {
  if (!block) return nullptr;
  // Copy the block so it lives long enough.
  void (^copiedBlock)(NSString *, NSDictionary *) = [block copy];
  return [=](const std::string &eventName, NSDictionary *payload) {
    NSString *nsEventName = [NSString stringWithUTF8String:eventName.c_str()];
    copiedBlock(nsEventName, payload);
  };
}

#endif // COMTAPPSOADJUST_LEGACY_TYPES
#endif // !RCT_NEW_ARCH_ENABLED

//
// For new architecture builds, import the generated Codegen header:
#if defined(RCT_NEW_ARCH_ENABLED)
#if __has_include(<ComTappSoAdjustSdkSpec/ComTappSoAdjustSdkSpec.h>)
  #import <ComTappSoAdjustSdkSpec/ComTappSoAdjustSdkSpec.h>
#elif __has_include("ComTappSoAdjustSdkSpec.h")
  #import "ComTappSoAdjustSdkSpec.h"
#else
  #error "ComTappSoAdjustSdkSpec.h not found. Ensure codegen ran during pod install."
#endif
#endif

//
// Declare the main interface. For new architecture, adopt <NativeComTappSoAdjustSdkSpec, TappDelegate, RCTTurboModule>,
// and for legacy, adopt <RCTBridgeModule, TappDelegate>.
#if defined(RCT_NEW_ARCH_ENABLED)
@interface ComTappSoAdjustSdk : RCTEventEmitter <NativeComTappSoAdjustSdkSpec, TappDelegate, RCTTurboModule>
#else
@interface ComTappSoAdjustSdk : RCTEventEmitter <RCTBridgeModule, TappDelegate>
#endif

@end
