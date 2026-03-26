import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';
import type { UnsafeObject } from 'react-native/Libraries/Types/CodegenTypes';
// import type { InqitConfig } from './AndroidTypes';

export interface Spec extends TurboModule {
  start(
    authToken: string,
    env: string,
    tappToken: string
    //affiliate: string
  ): void;

  url(
    influencer: string,
    adGroup?: string,
    creative?: string,
    data?: { [key: string]: string }
  ): Promise<string>;

  handleEvent(eventToken: string): Promise<string>;

  handleTappEvent(
    eventAction: number,
    customValue?: string,
    metadata?: UnsafeObject
  ): Promise<string>;

  shouldProcess(deepLink: string): boolean;

  fetchLinkData(deepLink: string): Promise<{
    error: boolean;
    message?: string;
    tappUrl?: string;
    attrTappUrl?: string;
    influencer?: string;
    data?: { [key: string]: string };
    isFirstSession?: boolean;
  }>;

  adjustTrackAdRevenue(source: string, revenue: number, currency: string): void;

  adjustVerifyAppStorePurchase(
    transactionId: string,
    productId: string,
    completion?: (result: {
      verificationStatus: string;
      code: number;
      message: string;
    }) => void
  ): void;

  adjustSetPushToken(token: string): void;

  adjustGetAdid(): Promise<string>;

  adjustGetIdfa(): Promise<string>;

  adjustGdprForgetMe(): void;

  getAdjustAttribution(): Promise<{
    attribution: {
      adid: string;
      trackerToken: string;
      trackerName: string;
      network: string;
      campaign: string;
      adgroup: string;
      creative: string;
      clickLabel: string;
      costType: string;
      costAmount: number;
      costCurrency: string;
      fbInstallReferrer: string;
      costInUsd: number;
      callbackParams: { [key: string]: string };
      partnerParams: { [key: string]: string };
    };
  }>;

  adjustTrackThirdPartySharing(
    enabled: boolean,
    completion?: (result: { success: boolean; error?: string }) => void
  ): void;

  fetchOriginLinkData(): Promise<{
    error: boolean;
    message?: string;
    tappUrl?: string;
    attrTappUrl?: string;
    influencer?: string;
    data?: { [key: string]: string };
    isFirstSession?: boolean;
  }>;

  adjustTrackAppStoreSubscription(subscription: {
    price: number;
    currency: string;
    transactionId: string;
    transactionDate?: number;
    salesRegion?: string;
    callbackParameters?: { [key: string]: string };
    partnerParameters?: { [key: string]: string };
  }): void;

  // Subscription & Purchase Tracking
  adjustTrackPlayStoreSubscription(subscription: {
    price: number;
    currency: string;
    sku: string;
    orderId: string;
    signature: string;
    purchaseToken: string;
    purchaseTime?: number;
  }): void;

  adjustVerifyAndTrackPlayStorePurchase(
    eventToken: string,
    completion?: (result: {
      verificationStatus: string;
      code: number;
      message: string;
    }) => void
  ): void;

  // Advertising IDs and Install Referrer
  adjustGetGoogleAdId(): Promise<string>;

  adjustGetAmazonAdId(): Promise<string>;

  adjustGetGooglePlayInstallReferrer(): Promise<string>;

  // SDK Lifecycle and State
  adjustOnResume(): void;

  adjustOnPause(): void;

  adjustEnable(): void;

  adjustDisable(): void;

  adjustIsEnabled(): Promise<boolean>;

  adjustSwitchToOfflineMode(): void;

  adjustSwitchBackToOnlineMode(): void;

  // Global Parameters
  adjustAddGlobalCallbackParameter(key: string, value: string): void;

  adjustAddGlobalPartnerParameter(key: string, value: string): void;

  adjustRemoveGlobalCallbackParameter(key: string): void;

  adjustRemoveGlobalPartnerParameter(key: string): void;

  adjustRemoveGlobalCallbackParameters(): void;

  adjustRemoveGlobalPartnerParameters(): void;

  // Measurement Consent and SDK Version
  adjustTrackMeasurementConsent(consent: boolean): void;

  adjustGetSdkVersion(): Promise<string>;

  adjustSetReferrer(referrer: string): void;

  adjustConvert(universalLink: string, scheme: string): Promise<string | null>;

  adjustRequestAppTrackingAuthorization(): Promise<number | null>;

  adjustAppTrackingAuthorizationStatus(): number;

  adjustUpdateSkanConversionValue(param: {
    value: number;
    coarseValue?: string;
    lockWindow?: number;
  }): Promise<void>;

  adjustVerifyPlayStorePurchase(
    param: { transactionId: string; productId: string },
    completion?: (result: {
      verificationStatus: string;
      code: number;
      message: string;
    }) => void
  ): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('ComTappSoAdjustSdk');
