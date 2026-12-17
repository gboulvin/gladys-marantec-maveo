// -----------------------------------------------------------------------------
// Device type: GARAGE DOOR (one Gladys device per maveo door of the account).
//
// Features:
//   - door    : switch, 1 = open (or opening), 0 = closed (or closing). Writing
//               it opens/closes the door; the state is confirmed by the cloud.
//   - ajar    : read-only opening sensor, 1 as soon as the door is not fully
//               closed (a stopped door counts: it is not secure).
//   - light   : the light of the door opener, on/off.
//
// The external id is built from the door id given by the cloud, never from its
// name (the user can rename the door in the maveo app).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { DOOR_COMMANDS, DOOR_STATES } from '../maveo.js';

export const DEVICE_TYPE = 'garage-door';

export const FEATURE = { DOOR: 'door', AJAR: 'ajar', LIGHT: 'light' };

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const DOOR_STATE_CHANGED_TRIGGER = 'door_state_changed';
export const DOOR_OFFLINE_TRIGGER = 'door_offline';
export const SCENE_TRIGGER_KEYS = [DOOR_STATE_CHANGED_TRIGGER, DOOR_OFFLINE_TRIGGER];

export const deviceIds = (gladys, doorId) => gladys.externalIds(DEVICE_TYPE, doorId);

export function buildDevice(gladys, door) {
  const ids = deviceIds(gladys, door.id);
  return {
    name: door.name || `Marantec maveo ${door.id}`,
    external_id: ids.device,
    // The cloud pushes the changes; the poll is the once-a-minute safety net.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Garage door',
        external_id: ids.feature(FEATURE.DOOR),
        category: DEVICE_FEATURE_CATEGORIES.SWITCH,
        type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
      {
        name: 'Door ajar',
        external_id: ids.feature(FEATURE.AJAR),
        category: DEVICE_FEATURE_CATEGORIES.OPENING_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Door light',
        external_id: ids.feature(FEATURE.LIGHT),
        category: DEVICE_FEATURE_CATEGORIES.LIGHT,
        type: DEVICE_FEATURE_TYPES.LIGHT.BINARY,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
    ],
  };
}

const isOpenish = (state) => state === DOOR_STATES.OPEN || state === DOOR_STATES.OPENING;

/** Publish the states of a door. An offline door publishes nothing. */
export async function publishDoorStates(gladys, door) {
  if (door.online === false || !door.state) {
    return;
  }
  const ids = deviceIds(gladys, door.id);
  await gladys.publishState(ids.feature(FEATURE.DOOR), isOpenish(door.state) ? 1 : 0);
  await gladys.publishState(ids.feature(FEATURE.AJAR), door.state === DOOR_STATES.CLOSED ? 0 : 1);
  if (typeof door.light === 'boolean') {
    await gladys.publishState(ids.feature(FEATURE.LIGHT), door.light ? 1 : 0);
  }
}

/**
 * Fire the scene triggers a change implies. One event per TRANSITION, never on
 * the first sight of a door (nothing changed, the integration just started).
 */
export async function fireSceneEvents(gladys, door, previous) {
  if (!previous) {
    return;
  }
  const device = deviceIds(gladys, door.id).device;
  const name = door.name ?? '';
  if (door.state && previous.state && door.state !== previous.state) {
    await gladys.publishSceneEvent(DOOR_STATE_CHANGED_TRIGGER, {
      device,
      state: door.state,
      door_name: name,
    });
  }
  if (previous.online !== false && door.online === false) {
    await gladys.publishSceneEvent(DOOR_OFFLINE_TRIGGER, { device, door_name: name });
  }
}

/** The command a user value on a feature means, or undefined. */
export function commandForValue(featureKey, value) {
  if (featureKey === FEATURE.DOOR) {
    return value === 1 ? DOOR_COMMANDS.OPEN : DOOR_COMMANDS.CLOSE;
  }
  if (featureKey === FEATURE.LIGHT) {
    return value === 1 ? DOOR_COMMANDS.LIGHT_ON : DOOR_COMMANDS.LIGHT_OFF;
  }
  return undefined;
}
