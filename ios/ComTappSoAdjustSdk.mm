#import "ComTappSoAdjustSdk.h"
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

#import <TappAdjust/TappAdjust-Swift.h>

#import <Tapp/Tapp-Swift.h>

#import <TappNetworking/TappNetworking-Swift.h>

//
// For legacy builds, implement the renamed callback wrapper only in this file,
// so that its symbols are defined only once.
//
#if !defined(RCT_NEW_ARCH_ENABLED)
@implementation CTEventEmitterCallbackWrapper
// No additional implementation needed.
@end
#endif

//-------------------------------------------------------------
// MARK: - Internal EventEmitter
// This module sends events from native to JS.
//-------------------------------------------------------------
@interface EventEmitter : RCTEventEmitter <RCTBridgeModule>
+ (instancetype)shared;
@end

static NSString * const kOnDeferredLinkReceived = @"onDeferredLinkReceived";
static NSString * const kOnDidFailResolvingURL = @"onDidFailResolvingURL";
static EventEmitter *sharedInstance = nil;

@implementation EventEmitter

RCT_EXPORT_MODULE(EventEmitter);

- (instancetype)init {
  if ((self = [super init])) {
    sharedInstance = self;
    [self addListener:kOnDeferredLinkReceived];
    [self addListener:kOnDidFailResolvingURL];
  }
  return self;
}

+ (instancetype)shared {
  return sharedInstance;
}

+ (BOOL)requiresMainQueueSetup {
  return YES;
}

- (NSArray<NSString *> *)supportedEvents {
  return @[kOnDeferredLinkReceived, kOnDidFailResolvingURL];
}

- (void)startObserving {}
- (void)stopObserving {}

@end

//-------------------------------------------------------------
// MARK: - ComTappSoAdjustSdk Implementation
// This is your main native module bridging file.
//-------------------------------------------------------------
@implementation ComTappSoAdjustSdk

RCT_EXPORT_MODULE(ComTappSoAdjustSdk);

+ (BOOL)requiresMainQueueSetup {
#if defined(RCT_NEW_ARCH_ENABLED)
  NSLog(@"[ComTappSoAdjustSdk] Using **New Architecture** (TurboModule)");
#else
  NSLog(@"[ComTappSoAdjustSdk] Using **Old Architecture** (Classic Bridge)");
#endif
  return YES;
}

#if defined(RCT_NEW_ARCH_ENABLED)
- (std::shared_ptr<facebook::react::TurboModule>)
getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeComTappSoAdjustSdkSpecJSI>(params);
}
#endif

#if defined(RCT_NEW_ARCH_ENABLED)
- (NSNumber *)shouldProcess:(NSString *)deepLink {
  NSURL *url = [NSURL URLWithString:deepLink];
  if (!url) {
    NSLog(@"Invalid URL: %@", deepLink);
    return @(NO);
  }
  BOOL result = [Tapp shouldProcessWithUrl:url];
  NSLog(@"shouldProcess returned: %@ for URL: %@", result ? @"YES" : @"NO", deepLink);
  return @(result);
}
#else
RCT_EXPORT_METHOD(shouldProcess:(NSString *)deepLink
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
  NSLog(@"[ComTappSoAdjustSdk - OLD ARCH] shouldProcess called with deepLink: %@", deepLink);
  NSURL *url = [NSURL URLWithString:deepLink];
  if (!url) {
    NSLog(@"[ComTappSoAdjustSdk - OLD ARCH] Invalid URL => resolving false");
    resolve(@(NO));
    return;
  }
  BOOL result = [Tapp shouldProcessWithUrl:url];
  NSLog(@"[ComTappSoAdjustSdk - OLD ARCH] shouldProcess => %@", result ? @"YES" : @"NO");
  resolve(@(result));
}
#endif

RCT_EXPORT_METHOD(start:(NSString *)authToken
                  env:(NSString *)env
             tappToken:(NSString *)tappToken) {
  NSString *bundleId = [[NSBundle mainBundle] bundleIdentifier];
  TappConfiguration *config = [[TappConfiguration alloc]
                               initWithAuthToken:authToken
                                        env:env
                                  tappToken:tappToken
                               affiliateName:@"adjust"
                                    bundleID:bundleId];
  [Tapp startWithConfig:config delegate:self];
}

RCT_EXPORT_METHOD(url:(NSString *)influencer
                  adGroup:(NSString *)adGroup
                 creative:(NSString *)creative
                     data:(NSDictionary *)data
                 resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  AffiliateURLConfiguration *config = [[AffiliateURLConfiguration alloc]
                                       initWithInfluencer:influencer
                                              adgroup:adGroup
                                             creative:creative
                                                 data:data];
  [Tapp urlWithConfig:config completion:^(GeneratedURLResponse * _Nullable response, NSError * _Nullable error) {
    if (error) {
      reject(@"URL_ERROR", error.localizedDescription, error);
    } else if (response) {
      resolve(response.url.absoluteString);
    } else {
      reject(@"URL_ERROR", @"Unexpected error: response is nil", nil);
    }
  }];
}

RCT_EXPORT_METHOD(handleEvent:(NSString *)eventToken
                     resolve:(RCTPromiseResolveBlock)resolve
                      reject:(RCTPromiseRejectBlock)reject) {
  EventConfig *config = [[EventConfig alloc] initWithEventToken:eventToken];
  [Tapp handleEventWithConfig:config];
  resolve(@"Event handled successfully");
}

RCT_EXPORT_METHOD(handleTappEvent:(double)eventAction
                  customValue:(NSString *)customValue
                     resolve:(RCTPromiseResolveBlock)resolve
                      reject:(RCTPromiseRejectBlock)reject) {
  @try {
    NSString *eventActionName = nil;
    if (eventAction == 0) {
      eventActionName = (customValue.length > 0 ? customValue : @"custom_event_autogenerated");
    } else {
      eventActionName = [self mapEventAction:eventAction];
    }
    if (!eventActionName) {
      reject(@"INVALID_ACTION", [NSString stringWithFormat:@"Invalid event action: %.2f", eventAction], nil);
      return;
    }
    TappEvent *event = [[TappEvent alloc] initWithEventActionName:eventActionName];
    NSLog(@"handleTappEvent => %@", eventActionName);
    [Tapp handleTappEventWithEvent:event];
    resolve([NSString stringWithFormat:@"Tapp event handled: %f", eventAction]);
  }
  @catch (NSException *exception) {
    reject(@"HANDLE_EVENT_ERROR", exception.reason, nil);
  }
}

RCT_EXPORT_METHOD(adjustGetAdid:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [Tapp adjustGetAdidWithCompletion:^(NSString * _Nullable adid) {
    if (adid) {
      resolve(adid);
    } else {
      reject(@"ADID_ERROR", @"Failed to fetch Adjust Ad ID", nil);
    }
  }];
}

RCT_EXPORT_METHOD(adjustGetIdfa:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [Tapp adjustGetIdfaWithCompletion:^(NSString * _Nullable idfa) {
    if (idfa) {
      resolve(idfa);
    } else {
      reject(@"IDFA_ERROR", @"Failed to fetch IDFA", nil);
    }
  }];
}

RCT_EXPORT_METHOD(adjustSetPushToken:(NSString *)token) {
  [Tapp adjustSetPushTokenWithToken:token];
  NSLog(@"Push token set successfully: %@", token);
}

RCT_EXPORT_METHOD(adjustTrackAdRevenue:(NSString *)source
                       revenue:(double)revenue
                      currency:(NSString *)currency) {
  [Tapp adjustTrackAdRevenueWithSource:source revenue:revenue currency:currency];
  NSLog(@"Ad revenue tracked. Source: %@, Revenue: %f, Currency: %@", source, revenue, currency);
}

RCT_EXPORT_METHOD(adjustVerifyAppStorePurchase:(NSString *)transactionId
                                     productId:(NSString *)productId
                                    completion:(RCTResponseSenderBlock)completion) {
  [Tapp adjustVerifyAppStorePurchaseWithTransactionId:transactionId
                                            productId:productId
                                           completion:^(AdjustPurchaseVerificationResult * _Nullable result) {
    completion(@[]);
  }];
}

RCT_EXPORT_METHOD(fetchLinkData:(NSString *)deepLink
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  NSURL *url = [NSURL URLWithString:deepLink];
  if (!url) {
    reject(@"INVALID_URL", @"The provided deepLink is not a valid URL", nil);
    return;
  }
  [Tapp fetchLinkDataFor:url completion:^(TappDeferredLinkData * _Nullable linkData, NSError * _Nullable error) {
    if (error) {
      NSLog(@"iOS fetchLinkData error: %@", error);
      reject(@"FETCH_LINK_DATA_ERROR", error.localizedDescription, error);
    } else if (linkData) {
      resolve(linkData);
    } else {
      reject(@"NO_DATA", @"No link data returned", nil);
    }
  }];
}

RCT_EXPORT_METHOD(fetchOriginLinkData:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [Tapp fetchOriginLinkDataWithCompletion:^(TappDeferredLinkData * _Nullable linkData, NSError * _Nullable error) {
    if (error) {
      reject(@"FETCH_ORIGIN_ERROR", error.localizedDescription, error);
    } else if (linkData) {
      resolve(linkData);
    } else {
      reject(@"NO_DATA", @"No origin link data returned", nil);
    }
  }];
}

RCT_EXPORT_METHOD(adjustGdprForgetMe) {
  [Tapp adjustGdprForgetMe];
  NSLog(@"adjustGdprForgetMe called");
}

RCT_EXPORT_METHOD(adjustTrackThirdPartySharing:(BOOL)enabled
                  completion:(RCTResponseSenderBlock)completion) {
  [Tapp adjustTrackThirdPartySharingWithIsEnabled:enabled];
  NSLog(@"adjustTrackThirdPartySharing called");
  completion(@[]);
}

RCT_EXPORT_METHOD(getAdjustAttribution:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  [Tapp getAdjustAttributionWithCompletion:^(AdjustAttribution * _Nullable attribution) {
    if (!attribution) {
      resolve(@{});
      return;
    }
    NSMutableDictionary *attrMap = [NSMutableDictionary dictionary];
    NSString *trackerToken = [attribution valueForKey:@"trackerToken"] ?: @"";
    NSString *trackerName  = [attribution valueForKey:@"trackerName"] ?: @"";
    NSString *network      = [attribution valueForKey:@"network"] ?: @"";
    NSString *campaign     = [attribution valueForKey:@"campaign"] ?: @"";
    NSString *adGroup      = [attribution valueForKey:@"adGroup"] ?: @"";
    NSString *creative     = [attribution valueForKey:@"creative"] ?: @"";
    NSString *clickLabel   = [attribution valueForKey:@"clickLabel"] ?: @"";
    NSString *costType     = [attribution valueForKey:@"costType"] ?: @"";
    NSNumber *costAmount   = [attribution valueForKey:@"costAmount"] ?: @(0.0);
    NSString *costCurrency = [attribution valueForKey:@"costCurrency"] ?: @"";
    
    attrMap[@"trackerToken"] = trackerToken;
    attrMap[@"trackerName"]  = trackerName;
    attrMap[@"network"]      = network;
    attrMap[@"campaign"]     = campaign;
    attrMap[@"adgroup"]      = adGroup;
    attrMap[@"creative"]     = creative;
    attrMap[@"clickLabel"]   = clickLabel;
    attrMap[@"costType"]     = costType;
    attrMap[@"costAmount"]   = costAmount;
    attrMap[@"costCurrency"] = costCurrency;
    
    // Additional placeholders
    attrMap[@"adid"]             = @"";
    attrMap[@"fbInstallReferrer"] = @"";
    attrMap[@"costInUsd"]        = @(0.0);
    attrMap[@"callbackParams"]   = @{};
    attrMap[@"partnerParams"]    = @{};
    
    resolve(@{ @"attribution": attrMap });
  }];
}

RCT_EXPORT_METHOD(adjustVerifyAndTrackPlayStorePurchase:(NSString *)eventToken
                  completion:(RCTResponseSenderBlock)completion) {
  NSLog(@"adjustVerifyAndTrackPlayStorePurchase is not supported on iOS");
}

RCT_EXPORT_METHOD(adjustGetAmazonAdId:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  NSLog(@"adjustGetAmazonAdId is not supported on iOS");
}

RCT_EXPORT_METHOD(adjustGetGooglePlayInstallReferrer:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject) {
  NSLog(@"adjustGetGooglePlayInstallReferrer is not supported on iOS");
}

RCT_EXPORT_METHOD(adjustAddGlobalCallbackParameter:(NSString *)key value:(NSString *)value) {
  NSLog(@"adjustAddGlobalCallbackParameter called with key: %@, value: %@", key, value);
  [Tapp adjustAddGlobalCallbackParameter:value key:key];
}

RCT_EXPORT_METHOD(adjustAddGlobalPartnerParameter:(NSString *)key value:(NSString *)value) {
  NSLog(@"adjustAddGlobalPartnerParameter called with key: %@, value: %@", key, value);
  // Note: Swap the order here; 'value' maps to the parameter and 'key' stays the same.
  [Tapp adjustAddGlobalPartnerParameter:value key:key];
}

RCT_EXPORT_METHOD(adjustDisable) {
  NSLog(@"adjustDisable called");
  [Tapp adjustDisable];
}

RCT_EXPORT_METHOD(adjustEnable) {
  NSLog(@"adjustEnable called");
  [Tapp adjustEnable];
}

RCT_EXPORT_METHOD(adjustGetGoogleAdId:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  NSLog(@"adjustGetGoogleAdId is not supported on iOS");
  resolve(nil);
}

RCT_EXPORT_METHOD(adjustGetSdkVersion:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  [Tapp adjustSdkVersionWithCompletion:^(NSString * _Nullable version) {
    if (version != nil) {
      resolve(version);
    } else {
      reject(@"SDK_VERSION_ERROR", @"SDK version not available", nil);
    }
  }];
}

RCT_EXPORT_METHOD(adjustIsEnabled:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject) {
  NSLog(@"adjustIsEnabled called");
  [Tapp adjustIsEnabledWithCompletion:^(NSNumber *result) {
    if (result) {
      resolve(result);
    } else {
      reject(@"IS_ENABLED_ERROR", @"Could not retrieve Adjust enabled state", nil);
    }
  }];
}

RCT_EXPORT_METHOD(adjustOnPause) {
  NSLog(@"adjustOnPause is not supported on iOS");
}

RCT_EXPORT_METHOD(adjustOnResume) {
  NSLog(@"adjustOnResume is not supported on iOS");
}
RCT_EXPORT_METHOD(adjustRemoveGlobalCallbackParameter:(NSString *)key) {
  NSLog(@"adjustRemoveGlobalCallbackParameter called with key: %@", key);
  [Tapp adjustRemoveGlobalCallbackParameterFor:key];
}

RCT_EXPORT_METHOD(adjustRemoveGlobalCallbackParameters) {
  NSLog(@"adjustRemoveGlobalCallbackParameters called");
  [Tapp adjustRemoveGlobalCallbackParameters];
}

RCT_EXPORT_METHOD(adjustRemoveGlobalPartnerParameter:(NSString *)key) {
  NSLog(@"adjustRemoveGlobalPartnerParameter called with key: %@", key);
  [Tapp adjustRemoveGlobalPartnerParameterFor:key];
}

RCT_EXPORT_METHOD(adjustRemoveGlobalPartnerParameters) {
  NSLog(@"adjustRemoveGlobalPartnerParameters called");
  [Tapp adjustRemoveGlobalPartnerParameters];
}

RCT_EXPORT_METHOD(adjustSetReferrer:(NSString *)referrer) {
  NSLog(@"adjustSetReferrer is not supported on iOS");
}

RCT_EXPORT_METHOD(adjustSwitchBackToOnlineMode) {
  NSLog(@"adjustSwitchBackToOnlineMode called");
  [Tapp adjustSwitchBackToOnlineMode];
}

RCT_EXPORT_METHOD(adjustSwitchToOfflineMode) {
  NSLog(@"adjustSwitchToOfflineMode called");
  [Tapp adjustSwitchToOfflineMode];
}

RCT_EXPORT_METHOD(adjustTrackMeasurementConsent:(BOOL)consent) {
  NSLog(@"adjustTrackMeasurementConsent called with consent: %@", consent ? @"YES" : @"NO");
  [Tapp adjustTrackMeasurementConsent:consent];
}

RCT_EXPORT_METHOD(adjustTrackPlayStoreSubscription:(double)price
                  currency:(NSString *)currency
                  sku:(NSString *)sku
                  orderId:(NSString *)orderId
                  signature:(NSString *)signature
                  purchaseToken:(NSString *)purchaseToken
                  purchaseTime:(nullable NSNumber *)purchaseTime) {
  NSLog(@"adjustTrackPlayStoreSubscription is not supported on iOS");
}


#if defined(RCT_NEW_ARCH_ENABLED)
- (void)adjustTrackAppStoreSubscription:(JS::NativeComTappSoAdjustSdk::SpecAdjustTrackAppStoreSubscriptionSubscription &)subscription {

  double price = subscription.price();
  NSString *currency = subscription.currency();
  NSString *transactionId = subscription.transactionId();

  NSDecimalNumber *priceDecimal = [[NSDecimalNumber alloc] initWithDouble:price];

  AdjustAppStoreSubscription *adjustSubscription = [[AdjustAppStoreSubscription alloc]
    initWithPrice:priceDecimal
          currency:currency
     transactionId:transactionId];

  [Tapp adjustTrackAppStoreSubscription:adjustSubscription];
}
#else
RCT_EXPORT_METHOD(adjustTrackAppStoreSubscription:(NSDictionary *)subscription) {
  NSLog(@"[OLD ARCH] adjustTrackAppStoreSubscription called with subscription: %@", subscription);

  NSNumber *priceNumber = subscription[@"price"];
  NSString *currency = subscription[@"currency"];
  NSString *transactionId = subscription[@"transactionId"];

  if (!priceNumber || !currency || !transactionId) {
    NSLog(@"Missing required fields");
    return;
  }

  NSDecimalNumber *priceDecimal = [NSDecimalNumber decimalNumberWithDecimal:[priceNumber decimalValue]];
  AdjustAppStoreSubscription *adjustSubscription = [[AdjustAppStoreSubscription alloc]
                                                    initWithPrice:priceDecimal
                                                    currency:currency
                                                    transactionId:transactionId];
  [Tapp adjustTrackAppStoreSubscription:adjustSubscription];
}
#endif


RCT_EXPORT_METHOD(adjustConvert:(NSString *)universalLink
                  scheme:(NSString *)scheme
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  NSLog(@"adjustConvert called with universalLink: %@, scheme: %@", universalLink, scheme);
  
  NSURL *url = [NSURL URLWithString:universalLink];
  if (!url) {
    reject(@"INVALID_URL", @"The provided universalLink is not valid.", nil);
    return;
  }
  
  NSURL *convertedURL = [Tapp adjustConvertWithUniversalLink:url with:scheme];
  if (convertedURL) {
    resolve(convertedURL.absoluteString);
  } else {
    // You can either resolve with null or reject, depending on your design:
    resolve(nil);
  }
}

RCT_EXPORT_METHOD(adjustRequestAppTrackingAuthorization:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  NSLog(@"adjustRequestAppTrackingAuthorization called");
  [Tapp adjustRequestAppTrackingAuthorizationWithCompletionHandler:^(NSNumber * _Nullable value) {
    if (value) {
      resolve(value);
    } else {
      resolve(nil);
    }
  }];
}

#if defined(RCT_NEW_ARCH_ENABLED)
- (void)adjustVerifyPlayStorePurchase:(JS::NativeComTappSoAdjustSdk::SpecAdjustVerifyPlayStorePurchaseParam &)param
                            completion:(RCTResponseSenderBlock)completion
{
  NSLog(@"[NEW ARCH] adjustVerifyPlayStorePurchase is not supported on iOS");
}
#else
// Old architecture method signature
RCT_EXPORT_METHOD(adjustVerifyPlayStorePurchase:(NSDictionary *)param
                  completion:(RCTResponseSenderBlock)completion)
{
  NSLog(@"[OLD ARCH] adjustVerifyPlayStorePurchase is not supported on iOS");
}
#endif

#if defined(RCT_NEW_ARCH_ENABLED)
- (void)adjustUpdateSkanConversionValue:(JS::NativeComTappSoAdjustSdk::SpecAdjustUpdateSkanConversionValueParam &)param
                                resolve:(RCTPromiseResolveBlock)resolve
                                 reject:(RCTPromiseRejectBlock)reject
{
  NSInteger value = param.value();
  NSString *coarseValue = param.coarseValue();

  NSNumber *lockWindow = nil;
  if (param.lockWindow().has_value()) {
    lockWindow = @(param.lockWindow().value());
  }

  [Tapp adjustUpdateSkanConversionValue:value
                             coarseValue:coarseValue
                              lockWindow:lockWindow
                              completion:^(NSError * _Nullable error) {
    if (error) {
      reject(@"SKAN_ERROR", error.localizedDescription, error);
    } else {
      resolve(nil);
    }
  }];
}
#else
RCT_EXPORT_METHOD(adjustUpdateSkanConversionValue:(NSDictionary *)params
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  NSLog(@"[OLD ARCH] adjustUpdateSkanConversionValue called with params: %@", params);

  double value = [params[@"value"] doubleValue];
  NSString *coarseValue = params[@"coarseValue"];
  NSNumber *lockWindow = params[@"lockWindow"];

  [Tapp adjustUpdateSkanConversionValue:value
                             coarseValue:coarseValue
                              lockWindow:lockWindow
                              completion:^(NSError * _Nullable error) {
    if (error) {
      reject(@"SKAN_ERROR", error.localizedDescription, error);
    } else {
      resolve(nil);
    }
  }];
}
#endif


#if defined(RCT_NEW_ARCH_ENABLED)
- (NSNumber *)adjustAppTrackingAuthorizationStatus {
  NSLog(@"[NEW ARCH] adjustAppTrackingAuthorizationStatus called");
  int status = [Tapp adjustAppTrackingAuthorizationStatus];
  return @(status);
}

- (void)adjustTrackPlayStoreSubscription:(JS::NativeComTappSoAdjustSdk::SpecAdjustTrackPlayStoreSubscriptionSubscription &)subscription {
  NSLog(@"adjustTrackPlayStoreSubscription not supported IOS");
}


#else
RCT_EXPORT_METHOD(adjustAppTrackingAuthorizationStatus:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)
{
  NSLog(@"[OLD ARCH] adjustAppTrackingAuthorizationStatus called");
  int status = [Tapp adjustAppTrackingAuthorizationStatus];
  resolve(@(status)); // also wrapped in NSNumber
}
#endif


// ----------------------------------------------------------------------
// (Keep all existing methods below unchanged.)
// ----------------------------------------------------------------------


#pragma mark - TappDelegate Methods

- (void)didOpenApplicationWith:(TappDeferredLinkData *)data {
  NSDictionary *result = @{
    @"tappUrl": data.tappURL.absoluteString ?: @"",
    @"attrTappUrl": data.attributedTappURL.absoluteString ?: @"",
    @"influencer": data.influencer ?: @"",
    @"data": data.data ?: @{},
    @"isFirstSession": @(data.isFirstSession)
  };
  [[EventEmitter shared] sendEventWithName:@"onDeferredLinkReceived" body:result];
}

- (void)didFailResolvingURLWithUrl:(NSURL *)url error:(NSError *)error {
  NSDictionary *result = @{
    @"url": url.absoluteString ?: @"",
    @"error": error.localizedDescription ?: @""
  };
  [[EventEmitter shared] sendEventWithName:@"onDidFailResolvingURL" body:result];
}

- (NSString *)mapEventAction:(double)eventAction {
  switch ((int)eventAction) {
    case 1: return @"tapp_add_payment_info";
    case 2: return @"tapp_add_to_cart";
    case 3: return @"tapp_add_to_wishlist";
    case 4: return @"tapp_complete_registration";
    case 5: return @"tapp_contact";
    case 6: return @"tapp_customize_product";
    case 7: return @"tapp_donate";
    case 8: return @"tapp_find_location";
    case 9: return @"tapp_initiate_checkout";
    case 10: return @"tapp_generate_lead";
    case 11: return @"tapp_purchase";
    case 12: return @"tapp_schedule";
    case 13: return @"tapp_search";
    case 14: return @"tapp_start_trial";
    case 15: return @"tapp_submit_application";
    case 16: return @"tapp_subscribe";
    case 17: return @"tapp_view_content";
    case 18: return @"tapp_click_button";
    case 19: return @"tapp_download_file";
    case 20: return @"tapp_join_group";
    case 21: return @"tapp_achieve_level";
    case 22: return @"tapp_create_group";
    case 23: return @"tapp_create_role";
    case 24: return @"tapp_link_click";
    case 25: return @"tapp_link_impression";
    case 26: return @"tapp_apply_for_loan";
    case 27: return @"tapp_loan_approval";
    case 28: return @"tapp_loan_disbursal";
    case 29: return @"tapp_login";
    case 30: return @"tapp_rate";
    case 31: return @"tapp_spend_credits";
    case 32: return @"tapp_unlock_achievement";
    case 33: return @"tapp_add_shipping_info";
    case 34: return @"tapp_earn_virtual_currency";
    case 35: return @"tapp_start_level";
    case 36: return @"tapp_complete_level";
    case 37: return @"tapp_post_score";
    case 38: return @"tapp_select_content";
    case 39: return @"tapp_begin_tutorial";
    case 40: return @"tapp_complete_tutorial";
    default: return nil;
  }
}

@end
