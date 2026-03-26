import { type ReactNode, useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  start,
  url,
  handleEvent,
  handleTappEvent,
  shouldProcess,
  adjustTrackAdRevenue,
  adjustVerifyAppStorePurchase,
  adjustSetPushToken,
  adjustGetAdid,
  adjustGetIdfa,
  adjustGdprForgetMe,
  getAdjustAttribution,
  adjustTrackThirdPartySharing,
  adjustTrackPlayStoreSubscription,
  adjustVerifyAndTrackPlayStorePurchase,
  adjustGetGoogleAdId,
  adjustGetAmazonAdId,
  adjustGetGooglePlayInstallReferrer,
  adjustOnResume,
  adjustOnPause,
  adjustEnable,
  adjustDisable,
  adjustIsEnabled,
  adjustSwitchToOfflineMode,
  adjustSwitchBackToOnlineMode,
  adjustAddGlobalCallbackParameter,
  adjustAddGlobalPartnerParameter,
  adjustRemoveGlobalCallbackParameter,
  adjustRemoveGlobalPartnerParameter,
  adjustRemoveGlobalCallbackParameters,
  adjustRemoveGlobalPartnerParameters,
  adjustTrackMeasurementConsent,
  adjustGetSdkVersion,
  adjustSetReferrer,
  adjustTrackAppStoreSubscription,
  adjustConvert,
  adjustRequestAppTrackingAuthorization,
  adjustAppTrackingAuthorizationStatus,
  adjustUpdateSkanConversionValue,
} from 'com-tapp-so-adjust-sdk';
import { EventAction, type AppStoreSubscription } from '../../src/Types';
import {
  addDeferredLinkListener,
  addDidFailResolvingURLListener,
} from '../../src/events';

function ActionButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionButton,
        disabled ? styles.actionButtonDisabled : null,
        pressed ? styles.actionButtonPressed : null,
      ]}
    >
      <Text style={styles.actionButtonText}>{label}</Text>
    </Pressable>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

export default function App() {
  const [influencer, setInfluencer] = useState('');
  const [eventToken, setEventToken] = useState('');
  const [deepLink, setDeepLink] = useState(
    'https://dayloom.go.link?adj_t=1npu4lbu'
  );
  const [adid, setAdid] = useState('');
  const [idfa, setIdfa] = useState('');
  const [lastResult, setLastResult] = useState('Ready to test SDK calls.');

  useEffect(() => {
    start({
      authToken: 'authToken',
      env: 'SANDBOX',
      tappToken: 'tappToken',
    });

    const deferredLinkSubscription = addDeferredLinkListener((linkData) => {
      console.log('Deferred link data received:', linkData);
      setLastResult(`Deferred link received: ${JSON.stringify(linkData)}`);
    });

    const failResolvingURLSubscription = addDidFailResolvingURLListener(
      (data) => {
        Alert.alert('Fail Resolving URL', data.error);
        setLastResult(`Fail resolving URL: ${data.error}`);
      }
    );

    return () => {
      deferredLinkSubscription.remove();
      failResolvingURLSubscription.remove();
    };
  }, []);

  const handleStart = () => {
    start({
      authToken: '8|V4HFnaoyGE5PJ5u6721bAHV2PFkpN8QUq5Mm3xG1276c116c',
      env: 'SANDBOX',
      tappToken: 'mu5ZdN6h6o',
    });
    setLastResult('SDK start(...) called with sandbox config.');
  };

  const handleGenerateUrl = async () => {
    if (!influencer.trim()) {
      Alert.alert('Error', 'Please enter an influencer name.');
      return;
    }

    try {
      const result = await url(influencer);
      Alert.alert('Success', `Generated URL: ${result}`);
      setLastResult(`Generated URL: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
      setLastResult(
        `Generate URL failed: ${error?.message || 'Unknown error'}`
      );
    }
  };

  const handleCheckShouldProcess = () => {
    if (!deepLink.trim()) {
      Alert.alert('Error', 'Please enter a deep link URL.');
      return;
    }

    try {
      const result = shouldProcess(deepLink);
      const formatted = `shouldProcess("${deepLink}") => ${String(result)}`;
      Alert.alert('shouldProcess', formatted);
      setLastResult(formatted);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to call shouldProcess.');
      setLastResult(
        `shouldProcess failed: ${error?.message || 'Unknown error'}`
      );
    }
  };

  const handleTestEvent = async () => {
    if (!eventToken.trim()) {
      Alert.alert('Error', 'Please enter an event token.');
      return;
    }

    try {
      const result = await handleEvent(eventToken);
      Alert.alert('Success', result);
      setLastResult(result);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
      setLastResult(`handleEvent failed: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleTestTappEvent = async () => {
    try {
      const result = await handleTappEvent({
        eventAction: EventAction.TAPP_ADD_TO_WISHLIST,
        metadata: {
          source: 'example_app',
          screen: 'sdk_playground',
          isTester: true,
          productCount: 3,
        },
      });
      Alert.alert('Success', result);
      setLastResult(`handleTappEvent success: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
      setLastResult(
        `handleTappEvent failed: ${error?.message || 'Unknown error'}`
      );
    }
  };

  const handleCustomTestTappEvent = async () => {
    try {
      const result = await handleTappEvent({
        eventAction: EventAction.CUSTOM,
        customValue: 'custom_value_example_sdk',
        metadata: {
          source: 'example_app',
          variant: 'custom_event',
          confidence: 0.97,
          fromButton: true,
        },
      });
      Alert.alert('Success', result);
      setLastResult(`Custom tapp event success: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
      setLastResult(
        `Custom tapp event failed: ${error?.message || 'Unknown error'}`
      );
    }
  };

  const handleAdjustTrackAdRevenue = () => {
    adjustTrackAdRevenue({ source: 'Google', revenue: 10.5, currency: 'USD' });
    setLastResult('adjustTrackAdRevenue called.');
  };

  const handleAdjustVerifyAppStorePurchase = () => {
    adjustVerifyAppStorePurchase('transaction123', 'product456', (result) => {
      setLastResult(
        `adjustVerifyAppStorePurchase callback: ${JSON.stringify(result)}`
      );
      Alert.alert('Verify App Store Purchase', JSON.stringify(result));
    });
  };

  const handleAdjustSetPushToken = () => {
    adjustSetPushToken('example-push-token');
    setLastResult('adjustSetPushToken called.');
  };

  const handleAdjustGetAdid = async () => {
    try {
      const result = await adjustGetAdid();
      setAdid(result);
      setLastResult(`Adid: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to get Adid.');
    }
  };

  const handleAdjustGetIdfa = async () => {
    try {
      const result = await adjustGetIdfa();
      setIdfa(result);
      setLastResult(`Idfa: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to get Idfa.');
    }
  };

  const handleAdjustGdprForgetMe = () => {
    adjustGdprForgetMe();
    setLastResult('adjustGdprForgetMe called.');
  };

  const handleGetAdjustAttribution = async () => {
    try {
      const result = await getAdjustAttribution();
      const formatted = `Attribution: ${JSON.stringify(result.attribution)}`;
      setLastResult(formatted);
      Alert.alert('Adjust Attribution', formatted);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to get Adjust Attribution.'
      );
    }
  };

  const handleAdjustTrackThirdPartySharing = () => {
    adjustTrackThirdPartySharing(true, (result) => {
      setLastResult(
        `adjustTrackThirdPartySharing callback: ${JSON.stringify(result)}`
      );
      Alert.alert('Third Party Sharing', JSON.stringify(result));
    });
  };

  const handleAdjustTrackPlayStoreSubscription = () => {
    adjustTrackPlayStoreSubscription({
      price: 999,
      currency: 'USD',
      sku: 'test_sku',
      orderId: 'order123',
      signature: 'dummySignature',
      purchaseToken: 'dummyToken',
      purchaseTime: Date.now(),
    });
    setLastResult('adjustTrackPlayStoreSubscription called.');
  };

  const handleAdjustVerifyAndTrackPlayStorePurchase = () => {
    adjustVerifyAndTrackPlayStorePurchase('eventToken123', (result) => {
      const message = `verificationStatus: ${result.verificationStatus}, code: ${result.code}, message: ${result.message}`;
      Alert.alert('Verify & Track Play Store Purchase', message);
      setLastResult(message);
    });
  };

  const handleAdjustGetGoogleAdId = async () => {
    try {
      const result = await adjustGetGoogleAdId();
      setLastResult(`Google Ad ID: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustGetGoogleAdId');
    }
  };

  const handleAdjustGetAmazonAdId = async () => {
    try {
      const result = await adjustGetAmazonAdId();
      setLastResult(`Amazon Ad ID: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustGetAmazonAdId');
    }
  };

  const handleAdjustGetGooglePlayInstallReferrer = async () => {
    try {
      const result = await adjustGetGooglePlayInstallReferrer();
      setLastResult(`Install Referrer: ${result}`);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustGetGooglePlayInstallReferrer'
      );
    }
  };

  const handleAdjustOnResume = () => {
    adjustOnResume();
    setLastResult('adjustOnResume called.');
  };

  const handleAdjustOnPause = () => {
    adjustOnPause();
    setLastResult('adjustOnPause called.');
  };

  const handleAdjustEnable = () => {
    adjustEnable();
    setLastResult('adjustEnable called.');
  };

  const handleAdjustDisable = () => {
    adjustDisable();
    setLastResult('adjustDisable called.');
  };

  const handleAdjustIsEnabled = async () => {
    try {
      const result = await adjustIsEnabled();
      setLastResult(`adjustIsEnabled => ${String(result)}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustIsEnabled');
    }
  };

  const handleAdjustSwitchToOfflineMode = () => {
    adjustSwitchToOfflineMode();
    setLastResult('adjustSwitchToOfflineMode called.');
  };

  const handleAdjustSwitchBackToOnlineMode = () => {
    adjustSwitchBackToOnlineMode();
    setLastResult('adjustSwitchBackToOnlineMode called.');
  };

  const handleAdjustAddGlobalCallbackParameter = () => {
    adjustAddGlobalCallbackParameter('sampleKey', 'sampleValue');
    setLastResult('adjustAddGlobalCallbackParameter called.');
  };

  const handleAdjustAddGlobalPartnerParameter = () => {
    adjustAddGlobalPartnerParameter('partnerKey', 'partnerValue');
    setLastResult('adjustAddGlobalPartnerParameter called.');
  };

  const handleAdjustRemoveGlobalCallbackParameter = () => {
    adjustRemoveGlobalCallbackParameter('sampleKey');
    setLastResult('adjustRemoveGlobalCallbackParameter called.');
  };

  const handleAdjustRemoveGlobalPartnerParameter = () => {
    adjustRemoveGlobalPartnerParameter('partnerKey');
    setLastResult('adjustRemoveGlobalPartnerParameter called.');
  };

  const handleAdjustRemoveGlobalCallbackParameters = () => {
    adjustRemoveGlobalCallbackParameters();
    setLastResult('adjustRemoveGlobalCallbackParameters called.');
  };

  const handleAdjustRemoveGlobalPartnerParameters = () => {
    adjustRemoveGlobalPartnerParameters();
    setLastResult('adjustRemoveGlobalPartnerParameters called.');
  };

  const handleAdjustTrackMeasurementConsent = () => {
    adjustTrackMeasurementConsent(true);
    setLastResult('adjustTrackMeasurementConsent(true) called.');
  };

  const handleAdjustGetSdkVersion = async () => {
    try {
      const result = await adjustGetSdkVersion();
      setLastResult(`SDK Version: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustGetSdkVersion');
    }
  };

  const handleAdjustSetReferrer = () => {
    adjustSetReferrer('https://example.com/?ref=example');
    setLastResult('adjustSetReferrer called.');
  };

  const handleAdjustTrackAppStoreSubscription = () => {
    const subscription: AppStoreSubscription = {
      price: 9.99,
      currency: 'USD',
      transactionId: 'test_transaction_id',
    };
    adjustTrackAppStoreSubscription(subscription);
    setLastResult('adjustTrackAppStoreSubscription called (iOS).');
  };

  const handleAdjustConvert = async () => {
    try {
      const result = await adjustConvert(
        'https://dayloom.go.link?adj_t=1npu4lbu',
        'dayloom'
      );
      setLastResult(`adjustConvert => ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustConvert');
    }
  };

  const handleAdjustRequestAppTrackingAuthorization = async () => {
    try {
      const result = await adjustRequestAppTrackingAuthorization();
      setLastResult(`ATT request result: ${result}`);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustRequestAppTrackingAuthorization'
      );
    }
  };

  const handleAdjustAppTrackingAuthorizationStatus = () => {
    const status = adjustAppTrackingAuthorizationStatus();
    setLastResult(`ATT status: ${status}`);
  };

  const handleAdjustUpdateSkanConversionValue = async () => {
    try {
      await adjustUpdateSkanConversionValue({
        value: 3,
        coarseValue: 'coarse_example',
        lockWindow: 0,
      });
      setLastResult('adjustUpdateSkanConversionValue called.');
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustUpdateSkanConversionValue'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundOrbOne} />
      <View style={styles.backgroundOrbTwo} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>TAPP + ADJUST SDK PLAYGROUND</Text>
          <Text style={styles.title}>com-tapp-so-adjust-sdk Example</Text>
          <Text style={styles.heroDescription}>
            Quickly validate core flows, deep-link checks, Tapp events, and
            Adjust helper APIs from one test surface.
          </Text>
          <ActionButton label="Start SDK" onPress={handleStart} />
        </View>

        <SectionCard
          title="Link & Routing"
          subtitle="Generate URLs and validate shouldProcess() in-app"
        >
          <TextInput
            style={styles.textInput}
            placeholder="Influencer (e.g. nikos_athens)"
            placeholderTextColor="#7a8a82"
            value={influencer}
            onChangeText={setInfluencer}
          />
          <ActionButton
            label="Generate Affiliate URL"
            onPress={handleGenerateUrl}
          />

          <TextInput
            style={styles.textInput}
            placeholder="Deep link URL for shouldProcess"
            placeholderTextColor="#7a8a82"
            value={deepLink}
            onChangeText={setDeepLink}
            autoCapitalize="none"
          />
          <ActionButton
            label="Check shouldProcess"
            onPress={handleCheckShouldProcess}
          />
        </SectionCard>

        <SectionCard
          title="Event Testing"
          subtitle="Includes metadata payloads for updated Tapp event API"
        >
          <TextInput
            style={styles.textInput}
            placeholder="Event token"
            placeholderTextColor="#7a8a82"
            value={eventToken}
            onChangeText={setEventToken}
          />
          <ActionButton label="Handle Event" onPress={handleTestEvent} />
          <ActionButton
            label="Test Tapp Event (with metadata)"
            onPress={handleTestTappEvent}
          />
          <ActionButton
            label="Test Custom Tapp Event (with metadata)"
            onPress={handleCustomTestTappEvent}
          />
        </SectionCard>

        <SectionCard
          title="Adjust Basics"
          subtitle="Identity and attribution sanity checks"
        >
          <ActionButton label="Get Adid" onPress={handleAdjustGetAdid} />
          <ActionButton label="Get Idfa" onPress={handleAdjustGetIdfa} />
          <ActionButton
            label="Get Adjust Attribution"
            onPress={handleGetAdjustAttribution}
          />
          <ActionButton
            label="Set Push Token"
            onPress={handleAdjustSetPushToken}
          />
          <ActionButton
            label="Track Ad Revenue"
            onPress={handleAdjustTrackAdRevenue}
          />
          <ActionButton
            label="Verify App Store Purchase"
            onPress={handleAdjustVerifyAppStorePurchase}
          />
        </SectionCard>

        <SectionCard
          title="Adjust Control Panel"
          subtitle="Advanced helper methods"
        >
          <ActionButton
            label="GDPR Forget Me"
            onPress={handleAdjustGdprForgetMe}
          />
          <ActionButton
            label="Track Third Party Sharing"
            onPress={handleAdjustTrackThirdPartySharing}
          />
          <ActionButton
            label="Track Play Store Subscription"
            onPress={handleAdjustTrackPlayStoreSubscription}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="Verify & Track Play Store Purchase"
            onPress={handleAdjustVerifyAndTrackPlayStorePurchase}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="Get Google Ad ID"
            onPress={handleAdjustGetGoogleAdId}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="Get Amazon Ad ID"
            onPress={handleAdjustGetAmazonAdId}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="Get Install Referrer"
            onPress={handleAdjustGetGooglePlayInstallReferrer}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="On Resume"
            onPress={handleAdjustOnResume}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton
            label="On Pause"
            onPress={handleAdjustOnPause}
            disabled={Platform.OS !== 'android'}
          />
          <ActionButton label="Enable" onPress={handleAdjustEnable} />
          <ActionButton label="Disable" onPress={handleAdjustDisable} />
          <ActionButton label="Is Enabled" onPress={handleAdjustIsEnabled} />
          <ActionButton
            label="Switch To Offline Mode"
            onPress={handleAdjustSwitchToOfflineMode}
          />
          <ActionButton
            label="Switch Back To Online Mode"
            onPress={handleAdjustSwitchBackToOnlineMode}
          />
          <ActionButton
            label="Add Global Callback Parameter"
            onPress={handleAdjustAddGlobalCallbackParameter}
          />
          <ActionButton
            label="Add Global Partner Parameter"
            onPress={handleAdjustAddGlobalPartnerParameter}
          />
          <ActionButton
            label="Remove Global Callback Parameter"
            onPress={handleAdjustRemoveGlobalCallbackParameter}
          />
          <ActionButton
            label="Remove Global Partner Parameter"
            onPress={handleAdjustRemoveGlobalPartnerParameter}
          />
          <ActionButton
            label="Remove All Callback Parameters"
            onPress={handleAdjustRemoveGlobalCallbackParameters}
          />
          <ActionButton
            label="Remove All Partner Parameters"
            onPress={handleAdjustRemoveGlobalPartnerParameters}
          />
          <ActionButton
            label="Track Measurement Consent"
            onPress={handleAdjustTrackMeasurementConsent}
          />
          <ActionButton
            label="Get SDK Version"
            onPress={handleAdjustGetSdkVersion}
          />
          <ActionButton
            label="Set Referrer"
            onPress={handleAdjustSetReferrer}
          />
        </SectionCard>

        <SectionCard
          title="iOS Tools"
          subtitle="Only enabled when running on iOS"
        >
          <ActionButton
            label="Track App Store Subscription"
            onPress={handleAdjustTrackAppStoreSubscription}
            disabled={Platform.OS !== 'ios'}
          />
          <ActionButton
            label="Convert Universal Link"
            onPress={handleAdjustConvert}
            disabled={Platform.OS !== 'ios'}
          />
          <ActionButton
            label="Request ATT Authorization"
            onPress={handleAdjustRequestAppTrackingAuthorization}
            disabled={Platform.OS !== 'ios'}
          />
          <ActionButton
            label="ATT Authorization Status"
            onPress={handleAdjustAppTrackingAuthorizationStatus}
            disabled={Platform.OS !== 'ios'}
          />
          <ActionButton
            label="Update SKAd Conversion Value"
            onPress={handleAdjustUpdateSkanConversionValue}
            disabled={Platform.OS !== 'ios'}
          />
        </SectionCard>

        <SectionCard title="Debug Output" subtitle="Latest action response">
          <Text style={styles.resultText}>{lastResult}</Text>
          {adid ? <Text style={styles.metaText}>Adid: {adid}</Text> : null}
          {idfa ? <Text style={styles.metaText}>Idfa: {idfa}</Text> : null}
        </SectionCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const fontFamily = Platform.select({
  ios: 'AvenirNext-Regular',
  android: 'sans-serif',
  default: 'System',
});

const fontFamilyStrong = Platform.select({
  ios: 'AvenirNext-DemiBold',
  android: 'sans-serif-medium',
  default: 'System',
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#eef4ef',
  },
  backgroundOrbOne: {
    position: 'absolute',
    top: -80,
    right: -50,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(232, 120, 51, 0.16)',
  },
  backgroundOrbTwo: {
    position: 'absolute',
    top: 220,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(22, 120, 110, 0.15)',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#10201b',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1f3a32',
  },
  eyebrow: {
    color: '#ffb38a',
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 8,
    fontFamily: fontFamilyStrong,
  },
  title: {
    color: '#f8fffb',
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 10,
    fontFamily: fontFamilyStrong,
  },
  heroDescription: {
    color: '#d7e7de',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
    fontFamily,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#d8e2dc',
    shadowColor: '#1b2c24',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    color: '#152922',
    fontSize: 18,
    marginBottom: 4,
    fontFamily: fontFamilyStrong,
  },
  sectionSubtitle: {
    color: '#5f726a',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
    fontFamily,
  },
  sectionContent: {
    gap: 10,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#c7d3cc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f8fcf9',
    color: '#1a2f28',
    fontSize: 14,
    fontFamily,
  },
  actionButton: {
    backgroundColor: '#173f34',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#224f42',
  },
  actionButtonPressed: {
    opacity: 0.85,
  },
  actionButtonDisabled: {
    backgroundColor: '#9db3aa',
    borderColor: '#9db3aa',
  },
  actionButtonText: {
    color: '#f3fff8',
    fontSize: 13,
    textAlign: 'center',
    fontFamily: fontFamilyStrong,
  },
  resultText: {
    color: '#173229',
    fontSize: 14,
    lineHeight: 20,
    fontFamily,
  },
  metaText: {
    color: '#2a493f',
    fontSize: 12,
    marginTop: 6,
    fontFamily,
  },
});
