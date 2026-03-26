type PlatformName = 'ios' | 'android' | 'web';

const loadSdkForPlatform = (platform: PlatformName) => {
  jest.resetModules();

  const nativeModuleMock = {
    shouldProcess: jest.fn(() => true),
    adjustAppTrackingAuthorizationStatus: jest.fn(() => 3),
    adjustVerifyPlayStorePurchase: jest.fn(),
  };

  jest.doMock('../NativeComTappSoAdjustSdk', () => ({
    __esModule: true,
    default: nativeModuleMock,
  }));

  jest.doMock('react-native', () => ({
    Platform: { OS: platform },
    NativeModules: { EventEmitter: {} },
    NativeEventEmitter: jest.fn().mockImplementation(() => ({
      addListener: jest.fn(),
    })),
  }));

  const sdk = require('../index');
  return { sdk, nativeModuleMock };
};

describe('index API compatibility wrappers', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shouldProcess returns native boolean synchronously', () => {
    const { sdk, nativeModuleMock } = loadSdkForPlatform('ios');
    nativeModuleMock.shouldProcess.mockReturnValueOnce(false);

    const result = sdk.shouldProcess('https://example.com/deep-link');

    expect(result).toBe(false);
    expect(nativeModuleMock.shouldProcess).toHaveBeenCalledWith(
      'https://example.com/deep-link'
    );
  });

  it('adjustAppTrackingAuthorizationStatus returns native number on iOS', () => {
    const { sdk, nativeModuleMock } = loadSdkForPlatform('ios');
    nativeModuleMock.adjustAppTrackingAuthorizationStatus.mockReturnValueOnce(
      2
    );

    const result = sdk.adjustAppTrackingAuthorizationStatus();

    expect(result).toBe(2);
    expect(
      nativeModuleMock.adjustAppTrackingAuthorizationStatus
    ).toHaveBeenCalledTimes(1);
  });

  it('adjustVerifyPlayStorePurchase forwards object shape on Android', () => {
    const { sdk, nativeModuleMock } = loadSdkForPlatform('android');
    const completion = jest.fn();
    const param = { transactionId: 'tx-1', productId: 'sku-1' };

    sdk.adjustVerifyPlayStorePurchase(param, completion);

    expect(nativeModuleMock.adjustVerifyPlayStorePurchase).toHaveBeenCalledWith(
      param,
      completion
    );
  });

  it('adjustVerifyPlayStorePurchase supports legacy positional args on Android', () => {
    const { sdk, nativeModuleMock } = loadSdkForPlatform('android');
    const completion = jest.fn();

    sdk.adjustVerifyPlayStorePurchase('legacy-tx', 'legacy-sku', completion);

    expect(nativeModuleMock.adjustVerifyPlayStorePurchase).toHaveBeenCalledWith(
      { transactionId: 'legacy-tx', productId: 'legacy-sku' },
      completion
    );
  });

  it('adjustVerifyPlayStorePurchase remains Android-gated', () => {
    const { sdk, nativeModuleMock } = loadSdkForPlatform('ios');

    sdk.adjustVerifyPlayStorePurchase({
      transactionId: 'tx-1',
      productId: 'sku-1',
    });

    expect(
      nativeModuleMock.adjustVerifyPlayStorePurchase
    ).not.toHaveBeenCalled();
  });
});
