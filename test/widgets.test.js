import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DOORS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createFleet } from '../src/maveo.js';
import { DOOR, startedFleet } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[DOORS_WIDGET];
const get = (fleet) => widget.get(gladys, { settings: {}, language: 'en', units: 'metric', fleet });

test('the doors content is valid, with one status and three buttons per door', async () => {
  const { fleet } = await startedFleet();
  const content = await get(fleet);
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components.filter((c) => c.type === 'button').length, 3);
});

test('an offline door shows no buttons, an empty fleet a hint', async () => {
  const { fleet } = await startedFleet([{ ...DOOR, online: false }]);
  const content = await get(fleet);
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(
    content.components.some((c) => c.type === 'button'),
    false,
  );
  const empty = await get(createFleet());
  assert.deepEqual(validateWidgetContent(empty), []);
  assert.equal(empty.components[0].type, 'text');
});

test('every button action is handled and answers a short toast', async () => {
  const { fleet, fake } = await startedFleet();
  const buttons = (await get(fleet)).components.filter((c) => c.type === 'button');
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params,
      settings: {},
      fleet,
    });
    assert.ok(message.en && message.en.length <= 200);
  }
  assert.deepEqual(
    fake.commands.map(([, c]) => c),
    ['open', 'close', 'stop'],
  );
});

test('an unknown widget action or door fails', async () => {
  const { fleet } = await startedFleet();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, settings: {}, fleet }),
    /Unknown widget action/,
  );
  await assert.rejects(
    widget.action(gladys, { actionKey: 'open', params: { device: 'nope' }, settings: {}, fleet }),
    /Unknown door/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
