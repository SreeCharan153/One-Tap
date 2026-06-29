import { NativeModule, requireNativeModule } from 'expo';

declare class OneTapNativeModule extends NativeModule {
  syncSurfaces(): Promise<void>;
  cancelNotification(): Promise<void>;
  requestPinWidget(): Promise<boolean>;
}

export default requireNativeModule<OneTapNativeModule>('OneTapNative');
