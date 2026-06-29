import { registerWebModule, NativeModule } from 'expo';

// OneTapNativeModule is not available on the web platform.
class OneTapNativeModule extends NativeModule<{}> {}

export default registerWebModule(OneTapNativeModule, 'OneTapNativeModule');
