// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each is declared
// in the manifest `scene_actions` and registered by index.js with
// `gladys.onSceneAction(key, ...)`. Fields arrive resolved; the returned object
// holds the declared `outputs` (scalars). Throwing fails this action only.
//
// Scene TRIGGERS are fired by the fleet listener in index.js, see
// src/devices/garageDoor.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { DOOR_COMMANDS } from './maveo.js';
import { findDoor } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

async function sendToDoor(gladys, fleet, externalId, command) {
  const door = findDoor(gladys, fleet, externalId);
  if (!door) {
    throw new Error(`Unknown door ${externalId}`);
  }
  await fleet.command(door.id, command);
  return { sent: true };
}

export const SCENE_ACTIONS = {
  async open_door(gladys, { fields, fleet }) {
    logger.info(`Scene action open_door <- ${fields.device}`);
    return sendToDoor(gladys, fleet, fields.device, DOOR_COMMANDS.OPEN);
  },
  async close_door(gladys, { fields, fleet }) {
    logger.info(`Scene action close_door <- ${fields.device}`);
    return sendToDoor(gladys, fleet, fields.device, DOOR_COMMANDS.CLOSE);
  },
  async stop_door(gladys, { fields, fleet }) {
    logger.info(`Scene action stop_door <- ${fields.device}`);
    return sendToDoor(gladys, fleet, fields.device, DOOR_COMMANDS.STOP);
  },
  async set_door_light(gladys, { fields, fleet }) {
    logger.info(`Scene action set_door_light <- ${fields.device} ${fields.state}`);
    const command = fields.state === 'on' ? DOOR_COMMANDS.LIGHT_ON : DOOR_COMMANDS.LIGHT_OFF;
    return sendToDoor(gladys, fleet, fields.device, command);
  },
};
