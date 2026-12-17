import { createFleet } from '../src/maveo.js';

export const DOOR = { id: 'door-123', name: 'Garage', state: 'closed', light: false, online: true };

/** A fake transport: records the commands, lets a test push an update. */
export function createFakeTransport(doors = [DOOR]) {
  const fake = { commands: [], push: null, closed: false, refreshed: [] };
  const transport = {
    async connect(credentials, onUpdate) {
      fake.credentials = credentials;
      fake.push = onUpdate;
      return {
        listDoors: async () => doors.map((door) => ({ ...door })),
        sendCommand: async (id, command) => fake.commands.push([id, command]),
        refresh: async (id) => {
          fake.refreshed.push(id);
          return { ...doors.find((door) => door.id === id) };
        },
        close: async () => {
          fake.closed = true;
        },
      };
    },
  };
  return { transport, fake };
}

export async function startedFleet(doors) {
  const { transport, fake } = createFakeTransport(doors);
  const fleet = createFleet(transport);
  await fleet.start({ email: 'a@b.c', password: 'x', region: 'eu' });
  return { fleet, fake };
}
