import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MaveoUnavailableError, createFleet } from '../src/maveo.js';
import { DOOR, startedFleet } from './helpers.js';

test('the default transport refuses to connect, with a clear error', async () => {
  await assert.rejects(
    createFleet().start({ email: 'a', password: 'b', region: 'eu' }),
    MaveoUnavailableError,
  );
});

test('start loads the doors, stop forgets them and closes the session', async () => {
  const { fleet, fake } = await startedFleet();
  assert.deepEqual(
    fleet.list().map((d) => d.id),
    [DOOR.id],
  );
  assert.equal(fleet.isConnected(), true);
  await fleet.stop();
  assert.equal(fake.closed, true);
  assert.deepEqual(fleet.list(), []);
  assert.equal(fleet.isConnected(), false);
});

test('a pushed update merges into the door and notifies with the previous one', async () => {
  const { fleet, fake } = await startedFleet();
  const seen = [];
  fleet.onChange((door, previous) => seen.push([door.state, previous?.state]));
  fake.push({ id: DOOR.id, state: 'opening' });
  assert.deepEqual(seen, [['opening', 'closed']]);
  assert.equal(fleet.get(DOOR.id).name, 'Garage', 'untouched fields are kept');
});

test('commands go to the session; unknown doors and a closed session fail', async () => {
  const { fleet, fake } = await startedFleet();
  await fleet.command(DOOR.id, 'open');
  assert.deepEqual(fake.commands, [[DOOR.id, 'open']]);
  await assert.rejects(fleet.command('nope', 'open'), /Unknown door/);
  await fleet.stop();
  await assert.rejects(fleet.command(DOOR.id, 'open'), MaveoUnavailableError);
});

test('refresh re-reads one door', async () => {
  const { fleet, fake } = await startedFleet();
  await fleet.refresh(DOOR.id);
  assert.deepEqual(fake.refreshed, [DOOR.id]);
});
