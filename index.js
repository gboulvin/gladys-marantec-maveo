// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration (Marantec maveo, cloud).
//
// SDK wiring only: handlers are registered BEFORE connect(). The doors live in
// the `fleet` (src/maveo.js), fed by the Marantec cloud.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { createFleet } from './src/maveo.js';
import { buildDiscoveredDevices, pollDevice, setFeatureValue } from './src/devices/index.js';
import { fireSceneEvents, publishDoorStates } from './src/devices/garageDoor.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const fleet = createFleet();

let config = normalizeConfig();

const STATUS_MESSAGES = {
  noCredentials: {
    en: 'Enter your maveo account in the configuration.',
    fr: 'Saisissez votre compte maveo dans la configuration.',
    de: 'Geben Sie Ihr maveo-Konto in der Konfiguration ein.',
    es: 'Introduzca su cuenta maveo en la configuración.',
  },
  failed: {
    en: 'Connection to the maveo cloud failed, check the account and the logs.',
    fr: 'La connexion au cloud maveo a échoué, vérifiez le compte et les logs.',
    de: 'Verbindung zur maveo-Cloud fehlgeschlagen, prüfen Sie Konto und Logs.',
    es: 'Falló la conexión con la nube maveo, compruebe la cuenta y los registros.',
  },
};

// Every change pushed by the cloud: states, scene events, dashboard widget.
fleet.onChange(async (door, previous) => {
  try {
    await publishDoorStates(gladys, door);
    await fireSceneEvents(gladys, door, previous);
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Publishing a door change failed', err);
  }
});

// (Re)connect to the cloud with the current config and publish the doors.
async function syncWithCloud() {
  if (!hasCredentials(config)) {
    await fleet.stop();
    await gladys.setConnectionStatus(false, STATUS_MESSAGES.noCredentials);
    return;
  }
  try {
    await fleet.start({ email: config.email, password: config.password, region: config.region });
  } catch (err) {
    // Never log the credentials: the error message only.
    logger.error(`maveo cloud connection failed: ${err.message}`);
    await gladys.setConnectionStatus(false, STATUS_MESSAGES.failed);
    return;
  }
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, fleet));
  await gladys.setConnectionStatus(true);
  refreshWidgets(gladys);
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, fleet));
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await setFeatureValue(gladys, fleet, device, feature, value);
});

// The cloud pushes the changes; the poll re-reads the door as a safety net.
gladys.onPoll(async (device) => {
  await pollDevice(gladys, fleet, device);
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, fleet }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, fleet }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, fleet }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await syncWithCloud();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await syncWithCloud();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys.setConnectionStatus(false, STATUS_MESSAGES.failed).catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  return fleet.stop();
});

logger.info('Starting the Marantec maveo integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
