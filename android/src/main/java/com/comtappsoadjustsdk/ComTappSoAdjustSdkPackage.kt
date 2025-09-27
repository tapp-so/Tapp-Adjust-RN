package com.comtappsoadjustsdk

import com.comtappsoadjustsdk.BuildConfig
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class ComTappSoAdjustSdkPackage : ReactPackage {

  private val isTurbo: Boolean
    get() = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED

  // Legacy: create a list of native modules
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
    return listOf(ComTappSoAdjustSdkModule(reactContext))
  }

  // If you don’t have any custom view managers, return an empty list
  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
    return emptyList()
  }

  // (Optional) For TurboModules support in newer RN versions
  fun getReactModuleInfoProvider(): ReactModuleInfoProvider {
    return ReactModuleInfoProvider {
      val moduleInfos = HashMap<String, ReactModuleInfo>()
      moduleInfos[ComTappSoAdjustSdkModule.NAME] = ReactModuleInfo(
        ComTappSoAdjustSdkModule.NAME,
        ComTappSoAdjustSdkModule.NAME,
        false,
        false,
        true,
        false,
        isTurbo // This flag can control TurboModules
      )
      moduleInfos
    }
  }
}
