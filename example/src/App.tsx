import { useState, useEffect } from 'react';
import {
  Text,
  StyleSheet,
  Button,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import {
  start,
  url,
  handleEvent,
  handleTappEvent,
  adjustTrackAdRevenue,
  adjustVerifyAppStorePurchase,
  adjustSetPushToken,
  adjustGetAdid,
  adjustGetIdfa,
  adjustGdprForgetMe,
  getAdjustAttribution,
  adjustTrackThirdPartySharing,
  // New methods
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

export default function App() {
  const [influencer, setInfluencer] = useState('');
  const [eventToken, setEventToken] = useState('');
  const [adid, setAdid] = useState('');
  const [idfa, setIdfa] = useState('');

  useEffect(() => {
    start({
      affiliate: 'ADJUST',
      authToken: '16|UH7onZ80DAC6AuIHLNGGYy80kFAViP5TELjVbWJT11134e3c',
      env: 'SANDBOX',
      tappToken: 'A6zwAAy6EW',
    });

    const subscription = addDeferredLinkListener((linkData) => {
      console.log('Deferred link data received:', linkData);
      // Handle the link data, e.g. navigate based on linkData.tappUrl
    });

    const didFailResolvingURLSubscription = addDidFailResolvingURLListener(
      (data) => {
        Alert.alert('Fail Resolving URL:', data.error);
      }
    );

    return () => {
      subscription.remove();
      didFailResolvingURLSubscription.remove();
    };
  }, []);

  const handleStart = () => {
    start({
      affiliate: 'ADJUST',
      authToken: '8|V4HFnaoyGE5PJ5u6721bAHV2PFkpN8QUq5Mm3xG1276c116c',
      env: 'SANDBOX',
      tappToken: 'mu5ZdN6h6o',
    });
  };

  const handleGenerateUrl = async () => {
    if (!influencer.trim()) {
      Alert.alert('Error', 'Please enter an influencer name.');
      return;
    }
    try {
      const result = await url(influencer);
      Alert.alert('Success', `Generated URL: ${result}`);
    } catch (error: any) {
      console.error('Error generating URL:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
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
    } catch (error: any) {
      console.error('Error handling event:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
    }
  };

  const handleTestTappEvent = async () => {
    try {
      const result = await handleTappEvent({
        eventAction: EventAction.TAPP_ADD_TO_WISHLIST,
      });
      Alert.alert('Success', result);
    } catch (error: any) {
      console.error('Error handling Tapp event:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
    }
  };

  const handleCustomTestTappEvent = async () => {
    try {
      const result = await handleTappEvent({
        eventAction: EventAction.CUSTOM,
        customValue: 'custom_value_example_sdk',
      });
      Alert.alert('Success', result);
    } catch (error: any) {
      console.error('Error handling Tapp event:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred.');
    }
  };

  const handleAdjustTrackAdRevenue = () => {
    adjustTrackAdRevenue({ source: 'Google', revenue: 10.5, currency: 'USD' });
    Alert.alert('Info', 'Ad revenue tracked.');
  };

  const handleAdjustVerifyAppStorePurchase = () => {
    adjustVerifyAppStorePurchase('transaction123', 'product456', (result) => {
      console.log('Verify App Store Purchase result:', result);
      // if (result.success) {
      //   Alert.alert('Success', 'Purchase verified successfully.');
      // } else {
      //   Alert.alert('Error', result.error || 'Unknown error.');
      // }
    });
  };

  const handleAdjustSetPushToken = () => {
    adjustSetPushToken('example-push-token');
    Alert.alert('Info', 'Push token set.');
  };

  const handleAdjustGetAdid = async () => {
    try {
      const result = await adjustGetAdid();
      setAdid(result);
      Alert.alert('Success', `Adid: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to get Adid.');
    }
  };

  const handleAdjustGetIdfa = async () => {
    try {
      const result = await adjustGetIdfa();
      setIdfa(result);
      Alert.alert('Success', `Idfa: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to get Idfa.');
    }
  };

  const handleAdjustGdprForgetMe = () => {
    try {
      adjustGdprForgetMe();
      Alert.alert('Info', 'GDPR Forget Me called.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to call GDPR Forget Me.');
    }
  };

  const handleGetAdjustAttribution = async () => {
    try {
      const result = await getAdjustAttribution();
      Alert.alert(
        'Success',
        `Attribution: ${JSON.stringify(result.attribution)}`
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Failed to get Adjust Attribution.'
      );
    }
  };

  const handleAdjustTrackThirdPartySharing = () => {
    adjustTrackThirdPartySharing(true, (result) => {
      if (result && result.success) {
        Alert.alert('Success', 'Third Party Sharing tracked successfully.');
      } else {
        Alert.alert(
          'Error',
          result ? result.error : 'Unknown error tracking Third Party Sharing.'
        );
      }
    });
  };

  // --- New Adjust Methods Handlers ---

  const handleAdjustTrackPlayStoreSubscription = () => {
    const subscription = {
      price: 999,
      currency: 'USD',
      sku: 'test_sku',
      orderId: 'order123',
      signature: 'dummySignature',
      purchaseToken: 'dummyToken',
      purchaseTime: Date.now(),
    };
    // Using sample values for testing.
    adjustTrackPlayStoreSubscription(subscription);
    Alert.alert('Info', 'Called adjustTrackPlayStoreSubscription');
  };

  const handleAdjustVerifyAndTrackPlayStorePurchase = () => {
    adjustVerifyAndTrackPlayStorePurchase('eventToken123', (result) => {
      Alert.alert(
        `verificationStatus: ${result.verificationStatus}, code: ${result.code}, message: ${result.message}`
      );
    });
  };

  const handleAdjustGetGoogleAdId = async () => {
    try {
      const result = await adjustGetGoogleAdId();
      Alert.alert('Success', `Google Ad ID: ${result}`);
    } catch (error: any) {
      console.log('Error in adjustGetGoogleAdId:', error);
      Alert.alert('Error', error || 'Error in adjustGetGoogleAdId');
    }
  };

  const handleAdjustGetAmazonAdId = async () => {
    try {
      const result = await adjustGetAmazonAdId();
      Alert.alert('Success', `Amazon Ad ID: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustGetAmazonAdId');
    }
  };

  const handleAdjustGetGooglePlayInstallReferrer = async () => {
    try {
      const result = await adjustGetGooglePlayInstallReferrer();
      Alert.alert('Success', `Install Referrer: ${result}`);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustGetGooglePlayInstallReferrer'
      );
    }
  };

  const handleAdjustOnResume = () => {
    adjustOnResume();
    Alert.alert('Info', 'Called adjustOnResume');
  };

  const handleAdjustOnPause = () => {
    adjustOnPause();
    Alert.alert('Info', 'Called adjustOnPause');
  };

  const handleAdjustEnable = () => {
    adjustEnable();
    Alert.alert('Info', 'Called adjustEnable');
  };

  const handleAdjustDisable = () => {
    adjustDisable();
    Alert.alert('Info', 'Called adjustDisable');
  };

  const handleAdjustIsEnabled = async () => {
    try {
      const result = await adjustIsEnabled();
      Alert.alert('Info', `Adjust is enabled: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustIsEnabled');
    }
  };

  const handleAdjustSwitchToOfflineMode = () => {
    adjustSwitchToOfflineMode();
    Alert.alert('Info', 'Called adjustSwitchToOfflineMode');
  };

  const handleAdjustSwitchBackToOnlineMode = () => {
    adjustSwitchBackToOnlineMode();
    Alert.alert('Info', 'Called adjustSwitchBackToOnlineMode');
  };

  const handleAdjustAddGlobalCallbackParameter = () => {
    adjustAddGlobalCallbackParameter('sampleKey', 'sampleValue');
    Alert.alert('Info', 'Called adjustAddGlobalCallbackParameter');
  };

  const handleAdjustAddGlobalPartnerParameter = () => {
    adjustAddGlobalPartnerParameter('partnerKey', 'partnerValue');
    Alert.alert('Info', 'Called adjustAddGlobalPartnerParameter');
  };

  const handleAdjustRemoveGlobalCallbackParameter = () => {
    adjustRemoveGlobalCallbackParameter('sampleKey');
    Alert.alert('Info', 'Called adjustRemoveGlobalCallbackParameter');
  };

  const handleAdjustRemoveGlobalPartnerParameter = () => {
    adjustRemoveGlobalPartnerParameter('partnerKey');
    Alert.alert('Info', 'Called adjustRemoveGlobalPartnerParameter');
  };

  const handleAdjustRemoveGlobalCallbackParameters = () => {
    adjustRemoveGlobalCallbackParameters();
    Alert.alert('Info', 'Called adjustRemoveGlobalCallbackParameters');
  };

  const handleAdjustRemoveGlobalPartnerParameters = () => {
    adjustRemoveGlobalPartnerParameters();
    Alert.alert('Info', 'Called adjustRemoveGlobalPartnerParameters');
  };

  const handleAdjustTrackMeasurementConsent = () => {
    adjustTrackMeasurementConsent(true);
    Alert.alert('Info', 'Called adjustTrackMeasurementConsent(true)');
  };

  const handleAdjustGetSdkVersion = async () => {
    try {
      const result = await adjustGetSdkVersion();
      Alert.alert('Info', `SDK Version: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustGetSdkVersion');
    }
  };

  const handleAdjustSetReferrer = () => {
    adjustSetReferrer('https://example.com/?ref=example');
    Alert.alert('Info', 'Called adjustSetReferrer');
  };

  const handleAdjustTrackAppStoreSubscription = () => {
    const subscription: AppStoreSubscription = {
      price: 9.99,
      currency: 'USD',
      transactionId: 'test_transaction_id',
    };
    adjustTrackAppStoreSubscription(subscription);
    Alert.alert('Info', 'Called adjustTrackAppStoreSubscription (iOS only)');
  };

  const handleAdjustConvert = async () => {
    try {
      const result = await adjustConvert(
        'https://dayloom.go.link?adj_t=1npu4lbu',
        'dayloom'
      );
      Alert.alert('Info', `Converted URL: ${result}`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Error in adjustConvert');
    }
  };

  const handleAdjustRequestAppTrackingAuthorization = async () => {
    try {
      const result = await adjustRequestAppTrackingAuthorization();
      Alert.alert('Info', `App Tracking Authorization: ${result}`);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustRequestAppTrackingAuthorization'
      );
    }
  };

  const handleAdjustAppTrackingAuthorizationStatus = () => {
    const status = adjustAppTrackingAuthorizationStatus();
    Alert.alert('Info', `App Tracking Authorization Status: ${status}`);
  };

  const handleAdjustUpdateSkanConversionValue = async () => {
    try {
      // Suppose UpdateSkanConversionValueType includes value, coarseValue, and lockWindow.
      const param = {
        value: 3,
        coarseValue: 'coarse_example',
        lockWindow: 0,
      };
      await adjustUpdateSkanConversionValue(param);
      Alert.alert('Info', `Called adjustUpdateSkanConversionValue`);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.message || 'Error in adjustUpdateSkanConversionValue'
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Tapp SDK Example</Text>

      <Text style={styles.subtitle}>Generate Affiliate URL</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Enter influencer name"
        value={influencer}
        onChangeText={setInfluencer}
      />
      <Button title="Generate URL" onPress={handleGenerateUrl} />

      <Text style={styles.subtitle}>Test Handle Event</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Enter event token"
        value={eventToken}
        onChangeText={setEventToken}
      />
      <Button title="Handle Event" onPress={handleTestEvent} />

      <Text style={styles.subtitle}>Test Tapp Event</Text>
      <Button title="Test Tapp Event" onPress={handleTestTappEvent} />
      <Button
        title="Test Custom Tapp Event"
        onPress={handleCustomTestTappEvent}
      />

      <Text style={styles.subtitle}>Adjust Methods</Text>
      <Button title="Track Ad Revenue" onPress={handleAdjustTrackAdRevenue} />
      <Button
        title="Verify App Store Purchase"
        onPress={handleAdjustVerifyAppStorePurchase}
      />
      <Button title="Set Push Token" onPress={handleAdjustSetPushToken} />
      <Button title="Get Adid" onPress={handleAdjustGetAdid} />
      <Button title="Get Idfa" onPress={handleAdjustGetIdfa} />

      <Button title="GDPR Forget Me" onPress={handleAdjustGdprForgetMe} />
      <Button
        title="Get Adjust Attribution"
        onPress={handleGetAdjustAttribution}
      />
      <Button
        title="Track Third Party Sharing"
        onPress={handleAdjustTrackThirdPartySharing}
      />

      {/* New Adjust Methods */}
      <Text style={styles.subtitle}>New Adjust Methods</Text>
      <Button
        title="Track Play Store Subscription"
        onPress={handleAdjustTrackPlayStoreSubscription}
      />
      <Button
        title="Verify & Track Play Store Purchase"
        onPress={handleAdjustVerifyAndTrackPlayStorePurchase}
      />
      <Button title="Get Google Ad ID" onPress={handleAdjustGetGoogleAdId} />
      <Button title="Get Amazon Ad ID" onPress={handleAdjustGetAmazonAdId} />
      <Button
        title="Get Google Play Install Referrer"
        onPress={handleAdjustGetGooglePlayInstallReferrer}
      />
      <Button title="adjustOnResume" onPress={handleAdjustOnResume} />
      <Button title="adjustOnPause" onPress={handleAdjustOnPause} />
      <Button title="adjustEnable" onPress={handleAdjustEnable} />
      <Button title="adjustDisable" onPress={handleAdjustDisable} />
      <Button title="adjustIsEnabled" onPress={handleAdjustIsEnabled} />
      <Button
        title="Switch To Offline Mode"
        onPress={handleAdjustSwitchToOfflineMode}
      />
      <Button
        title="Switch Back To Online Mode"
        onPress={handleAdjustSwitchBackToOnlineMode}
      />
      <Button
        title="Add Global Callback Parameter"
        onPress={handleAdjustAddGlobalCallbackParameter}
      />
      <Button
        title="Add Global Partner Parameter"
        onPress={handleAdjustAddGlobalPartnerParameter}
      />
      <Button
        title="Remove Global Callback Parameter"
        onPress={handleAdjustRemoveGlobalCallbackParameter}
      />
      <Button
        title="Remove Global Partner Parameter"
        onPress={handleAdjustRemoveGlobalPartnerParameter}
      />
      <Button
        title="Remove All Global Callback Parameters"
        onPress={handleAdjustRemoveGlobalCallbackParameters}
      />
      <Button
        title="Remove All Global Partner Parameters"
        onPress={handleAdjustRemoveGlobalPartnerParameters}
      />
      <Button
        title="Track Measurement Consent"
        onPress={handleAdjustTrackMeasurementConsent}
      />
      <Button title="Get SDK Version" onPress={handleAdjustGetSdkVersion} />
      <Button title="Set Referrer" onPress={handleAdjustSetReferrer} />

      <Button title="Start" onPress={handleStart} />

      <Text style={styles.subtitle}>New Adjust Methods</Text>
      <Button
        title="Track App Store Subscription (iOS)"
        onPress={handleAdjustTrackAppStoreSubscription}
      />
      <Button
        title="Track Play Store Subscription (Android)"
        onPress={handleAdjustTrackPlayStoreSubscription}
      />
      <Button
        title="Verify & Track Play Store Purchase"
        onPress={handleAdjustVerifyAndTrackPlayStorePurchase}
      />
      <Button title="Get Google Ad ID" onPress={handleAdjustGetGoogleAdId} />
      <Button title="Get Amazon Ad ID" onPress={handleAdjustGetAmazonAdId} />
      <Button
        title="Get Google Play Install Referrer"
        onPress={handleAdjustGetGooglePlayInstallReferrer}
      />
      <Button title="On Resume" onPress={handleAdjustOnResume} />
      <Button title="On Pause" onPress={handleAdjustOnPause} />
      <Button title="Enable" onPress={handleAdjustEnable} />
      <Button title="Disable" onPress={handleAdjustDisable} />
      <Button title="Is Enabled" onPress={handleAdjustIsEnabled} />
      <Button
        title="Switch To Offline Mode"
        onPress={handleAdjustSwitchToOfflineMode}
      />
      <Button
        title="Switch Back To Online Mode"
        onPress={handleAdjustSwitchBackToOnlineMode}
      />
      <Button
        title="Add Global Callback Parameter"
        onPress={handleAdjustAddGlobalCallbackParameter}
      />
      <Button
        title="Add Global Partner Parameter"
        onPress={handleAdjustAddGlobalPartnerParameter}
      />
      <Button
        title="Remove Global Callback Parameter"
        onPress={handleAdjustRemoveGlobalCallbackParameter}
      />
      <Button
        title="Remove Global Partner Parameter"
        onPress={handleAdjustRemoveGlobalPartnerParameter}
      />
      <Button
        title="Remove All Global Callback Parameters"
        onPress={handleAdjustRemoveGlobalCallbackParameters}
      />
      <Button
        title="Remove All Global Partner Parameters"
        onPress={handleAdjustRemoveGlobalPartnerParameters}
      />
      <Button
        title="Track Measurement Consent"
        onPress={handleAdjustTrackMeasurementConsent}
      />
      <Button title="Get SDK Version" onPress={handleAdjustGetSdkVersion} />
      <Button title="Set Referrer" onPress={handleAdjustSetReferrer} />

      <Text style={styles.subtitle}>iOS-only Methods</Text>
      <Button title="Convert Universal Link" onPress={handleAdjustConvert} />
      <Button
        title="Request App Tracking Authorization"
        onPress={handleAdjustRequestAppTrackingAuthorization}
      />
      <Button
        title="App Tracking Auth Status"
        onPress={handleAdjustAppTrackingAuthorizationStatus}
      />
      <Button
        title="Update SKAd Conversion Value"
        onPress={handleAdjustUpdateSkanConversionValue}
      />

      {adid ? <Text>Adid: {adid}</Text> : null}
      {idfa ? <Text>Idfa: {idfa}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  subtitle: { fontSize: 18, marginTop: 20, marginBottom: 10 },
  textInput: {
    height: 40,
    width: '80%',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 8,
    marginBottom: 10,
  },
});
