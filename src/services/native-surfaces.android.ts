import OneTapNative from '../../modules/onetap-native';

export const syncNativeSurfaces = (): Promise<void> => OneTapNative.syncSurfaces();
export const cancelPersistentNotification = (): Promise<void> =>
  OneTapNative.cancelNotification();
export const requestPinWidget = (): Promise<boolean> => OneTapNative.requestPinWidget();
