import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  findDoor,
  pollDevice,
  setFeatureValue,
} from '../src/devices/index.js';
import {
  DOOR_OFFLINE_TRIGGER,
  DOOR_STATE_CHANGED_TRIGGER,
  FEATURE,
  deviceIds,
  fireSceneEvents,
  publishDoorStates,
} from '../src/devices/garageDoor.js';
import { DOOR, startedFleet } from './helpers.js';

const featureOf = (gladys, key) => ({ external_id: deviceIds(gladys, DOOR.id).feature(key) });

test('Gladys accepts the discovery payload, one device per door', async () => {
  const gladys = createFakeGladys();
  const { fleet } = await startedFleet();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, fleet));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('the external id comes from the door id, not from its name', async () => {
  const gladys = createFakeGladys();
  const { fleet } = await startedFleet();
  const [device] = buildDiscoveredDevices(gladys, fleet);
  assert.equal(device.external_id, gladys.externalIds('garage-door', DOOR.id).device);
  assert.ok(!device.external_id.includes('Garage'));
});

test('every feature carries the columns Gladys needs', async () => {
  const gladys = createFakeGladys();
  const { fleet } = await startedFleet();
  for (const device of buildDiscoveredDevices(gladys, fleet)) {
    for (const f of device.features) {
      for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[key], undefined, `${f.external_id}: ${key}`);
      }
      assert.ok(f.min <= f.max);
    }
  }
});

test('door states map to the features', async () => {
  const gladys = createFakeGladys();
  const state = (key) =>
    gladys.fake.states.findLast(
      (s) => s.device_feature_external_id === featureOf(gladys, key).external_id,
    ).state;
  await publishDoorStates(gladys, { ...DOOR, state: 'opening', light: true });
  assert.equal(state(FEATURE.DOOR), 1);
  assert.equal(state(FEATURE.AJAR), 1);
  assert.equal(state(FEATURE.LIGHT), 1);
  await publishDoorStates(gladys, { ...DOOR, state: 'closed' });
  assert.equal(state(FEATURE.DOOR), 0);
  assert.equal(state(FEATURE.AJAR), 0);
  await publishDoorStates(gladys, { ...DOOR, state: 'stopped' });
  assert.equal(state(FEATURE.DOOR), 0);
  assert.equal(state(FEATURE.AJAR), 1, 'a stopped door is not closed');
});

test('an offline door publishes no state', async () => {
  const gladys = createFakeGladys();
  await publishDoorStates(gladys, { ...DOOR, online: false });
  assert.equal(gladys.fake.states.length, 0);
});

test('user commands become cloud commands', async () => {
  const gladys = createFakeGladys();
  const { fleet, fake } = await startedFleet();
  const device = { external_id: deviceIds(gladys, DOOR.id).device };
  await setFeatureValue(gladys, fleet, device, featureOf(gladys, FEATURE.DOOR), 1);
  await setFeatureValue(gladys, fleet, device, featureOf(gladys, FEATURE.DOOR), 0);
  await setFeatureValue(gladys, fleet, device, featureOf(gladys, FEATURE.LIGHT), 1);
  assert.deepEqual(
    fake.commands.map(([, c]) => c),
    ['open', 'close', 'light_on'],
  );
  await assert.rejects(
    setFeatureValue(gladys, fleet, device, featureOf(gladys, FEATURE.AJAR), 1),
    /read-only/,
  );
  await assert.rejects(
    setFeatureValue(gladys, fleet, { external_id: 'ext:x:nope' }, featureOf(gladys, 'door'), 1),
    /Unknown door/,
  );
});

test('poll re-reads the door', async () => {
  const gladys = createFakeGladys();
  const { fleet, fake } = await startedFleet();
  await pollDevice(gladys, fleet, { external_id: deviceIds(gladys, DOOR.id).device });
  assert.deepEqual(fake.refreshed, [DOOR.id]);
  assert.ok(findDoor(gladys, fleet, deviceIds(gladys, DOOR.id).device));
});

test('scene events fire on transitions only', async () => {
  const gladys = createFakeGladys();
  await fireSceneEvents(gladys, DOOR, undefined);
  await fireSceneEvents(gladys, DOOR, DOOR);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first sight and no change: nothing');
  await fireSceneEvents(gladys, { ...DOOR, state: 'open' }, DOOR);
  await fireSceneEvents(gladys, { ...DOOR, online: false }, DOOR);
  const [changed, offline] = gladys.fake.sceneEvents;
  assert.equal(changed.key, DOOR_STATE_CHANGED_TRIGGER);
  assert.equal(changed.data.state, 'open');
  assert.equal(changed.data.device, deviceIds(gladys, DOOR.id).device);
  assert.equal(offline.key, DOOR_OFFLINE_TRIGGER);
  await fireSceneEvents(gladys, { ...DOOR, online: false }, { ...DOOR, online: false });
  assert.equal(gladys.fake.sceneEvents.length, 2, 'already offline: no new event');
});
