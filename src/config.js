// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest. This module provides the defaults and
// normalizes what the SDK hands over, so the rest of the code never has to deal
// with `undefined`.
// -----------------------------------------------------------------------------

export const REGIONS = ['eu', 'us'];

// MUST stay consistent with the `default` values of the manifest config_schema.
export const DEFAULT_CONFIG = {
  region: 'eu',
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const region = REGIONS.includes(raw.region) ? raw.region : DEFAULT_CONFIG.region;
  return {
    region,
    email: typeof raw.email === 'string' ? raw.email.trim() : '',
    password: typeof raw.password === 'string' ? raw.password : '',
  };
}

/** True when the account credentials are filled in. */
export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}
