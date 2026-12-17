// -----------------------------------------------------------------------------
// Device registry: the maveo doors of the account, one Gladys device each.
// The doors are dynamic (they come from the cloud), so there is no static
// blueprint list: this module maps Gladys devices back to doors.
// -----------------------------------------------------------------------------

import {
  FEATURE,
  SCENE_TRIGGER_KEYS,
  buildDevice,
  commandForValue,
  deviceIds,
} from './garageDoor.js';

export { SCENE_TRIGGER_KEYS };

/** The discovery payload: one device per door. */
export function buildDiscoveredDevices(gladys, fleet) {
  return fleet.list().map((door) => buildDevice(gladys, door));
}

/** The door a Gladys device (or an external_id) stands for. */
export function findDoor(gladys, fleet, externalId) {
  return fleet.list().find((door) => deviceIds(gladys, door.id).device === externalId);
}

/** Handle a user command on a feature of a door device. */
export async function setFeatureValue(gladys, fleet, device, feature, value) {
  const door = findDoor(gladys, fleet, device.external_id);
  if (!door) {
    throw new Error(`Unknown door ${device.external_id}`);
  }
  const ids = deviceIds(gladys, door.id);
  const featureKey = Object.values(FEATURE).find((key) => ids.feature(key) === feature.external_id);
  const command = commandForValue(featureKey, value);
  if (!command) {
    throw new Error(`Feature ${feature.external_id} is read-only`);
  }
  await fleet.command(door.id, command);
}

/** Poll: re-read the door behind a Gladys device. */
export async function pollDevice(gladys, fleet, device) {
  const door = findDoor(gladys, fleet, device.external_id);
  if (door) {
    await fleet.refresh(door.id);
  }
}
