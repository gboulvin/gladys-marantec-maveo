import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { SCENE_TRIGGER_KEYS } from '../src/devices/index.js';
import { deviceIds } from '../src/devices/garageDoor.js';
import { DOOR, startedFleet } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('each scene action sends its command and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const { fleet, fake } = await startedFleet();
  const device = deviceIds(gladys, DOOR.id).device;
  const cases = [
    ['open_door', {}, 'open'],
    ['close_door', {}, 'close'],
    ['stop_door', {}, 'stop'],
    ['set_door_light', { state: 'on' }, 'light_on'],
    ['set_door_light', { state: 'off' }, 'light_off'],
  ];
  for (const [key, extra, command] of cases) {
    const outputs = await SCENE_ACTIONS[key](gladys, { fields: { device, ...extra }, fleet });
    assert.deepEqual(outputs, { sent: true });
    assert.equal(fake.commands.at(-1)[1], command);
    const declared = keysOf(manifest.scene_actions.find((a) => a.key === key).outputs);
    for (const output of Object.keys(outputs)) {
      assert.ok(declared.includes(output));
    }
  }
});

test('a scene action on an unknown door fails', async () => {
  const gladys = createFakeGladys();
  const { fleet } = await startedFleet();
  await assert.rejects(
    SCENE_ACTIONS.open_door(gladys, { fields: { device: 'ext:x:nope' }, fleet }),
    /Unknown door/,
  );
});

test('trigger data only carries declared keys', async () => {
  const gladys = createFakeGladys();
  const { fireSceneEvents } = await import('../src/devices/garageDoor.js');
  await fireSceneEvents(gladys, { ...DOOR, state: 'open' }, DOOR);
  await fireSceneEvents(gladys, { ...DOOR, online: false }, DOOR);
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    assert.ok(SCENE_TRIGGER_KEYS.includes(key));
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const k of Object.keys(data)) {
      assert.ok(declared.includes(k), `data.${k} is not declared`);
    }
  }
});
