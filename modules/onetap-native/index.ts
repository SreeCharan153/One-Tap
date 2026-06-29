// Re-export the native module. On web, it will be resolved to OneTapNativeModule.web.ts
// and on native platforms to OneTapNativeModule.ts
export { default } from './src/OneTapNativeModule';
export * from './src/OneTapNative.types';
