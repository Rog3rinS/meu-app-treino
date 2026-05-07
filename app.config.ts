import 'dotenv/config';

import type { ConfigContext, ExpoConfig } from 'expo/config';
import appJson from './app.json';

function envOr<T>(value: string | undefined, fallback: T): T {
  if (value == null) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed as unknown as T;
}

export default ({ config }: ConfigContext): ExpoConfig => {
  // Prefer app.json as the single source of truth, but allow EAS/CI to inject
  // identifiers/versioning via env without committing secrets or changing files.
  const base = (appJson as any).expo as ExpoConfig;

  const androidPackage = envOr(process.env.APP_ANDROID_PACKAGE, base.android?.package);
  const iosBundleIdentifier = envOr(
    process.env.APP_IOS_BUNDLE_IDENTIFIER,
    base.ios?.bundleIdentifier,
  );

  const scheme = envOr(process.env.APP_SCHEME, base.scheme);
  const version = envOr(process.env.APP_VERSION, base.version);

  const androidVersionCodeRaw = process.env.ANDROID_VERSION_CODE;
  const androidVersionCode = androidVersionCodeRaw
    ? Number(androidVersionCodeRaw)
    : base.android?.versionCode;

  return {
    ...base,
    ...config,
    scheme,
    version,
    ios: {
      ...base.ios,
      ...config.ios,
      bundleIdentifier: iosBundleIdentifier,
    },
    android: {
      ...base.android,
      ...config.android,
      package: androidPackage,
      versionCode: androidVersionCode,
    },
  };
};
