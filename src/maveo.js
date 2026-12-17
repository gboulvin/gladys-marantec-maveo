// -----------------------------------------------------------------------------
// Marantec maveo cloud: the doors of the account and their live state.
//
// The maveo stick talks to the Marantec cloud only (no local API), so every
// read and command goes through the cloud. The network protocol (account
// login, then a real-time channel per door) lives behind a small TRANSPORT
// interface; the rest of the integration only knows the `fleet` below:
//
//   transport.connect({ email, password, region }, onUpdate) -> session
//   session.listDoors()           -> [{ id, name, state, light, online }]
//   session.sendCommand(id, cmd)  -> resolves once the cloud accepted it
//   session.refresh(id)           -> the fresh door (used by the poll)
//   session.close()
//
// `onUpdate(door)` is called by the transport on every change pushed by the
// cloud. The transport shipped by default (`unavailableTransport`) refuses to
// connect: the maveo cloud protocol is not publicly documented, see README.
// -----------------------------------------------------------------------------

export const DOOR_STATES = {
  OPEN: 'open',
  CLOSED: 'closed',
  OPENING: 'opening',
  CLOSING: 'closing',
  STOPPED: 'stopped',
};

export const DOOR_COMMANDS = {
  OPEN: 'open',
  CLOSE: 'close',
  STOP: 'stop',
  LIGHT_ON: 'light_on',
  LIGHT_OFF: 'light_off',
};

export class MaveoUnavailableError extends Error {
  constructor(message = 'The Marantec maveo cloud transport is not available.') {
    super(message);
    this.name = 'MaveoUnavailableError';
  }
}

export const unavailableTransport = {
  async connect() {
    throw new MaveoUnavailableError();
  },
};

/**
 * Create the fleet: the in-memory mirror of the doors of the account.
 * @param {{ connect: Function }} transport
 */
export function createFleet(transport = unavailableTransport) {
  const doors = new Map();
  const listeners = new Set();
  let session = null;

  function applyUpdate(update) {
    const previous = doors.get(update.id);
    const door = { ...previous, ...update };
    doors.set(door.id, door);
    for (const listener of listeners) {
      listener(door, previous);
    }
  }

  return {
    /** Subscribe to the door changes: `(door, previousDoor | undefined)`. */
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Log in and load the doors. Replaces any previous session. */
    async start(credentials) {
      await this.stop();
      const opened = await transport.connect(credentials, applyUpdate);
      try {
        const list = await opened.listDoors();
        session = opened;
        for (const door of list) {
          applyUpdate(door);
        }
      } catch (err) {
        await opened.close?.();
        throw err;
      }
    },

    async stop() {
      const closing = session;
      session = null;
      doors.clear();
      await closing?.close?.();
    },

    isConnected: () => session !== null,
    list: () => [...doors.values()],
    get: (id) => doors.get(id),

    /** Send a command; the state change comes back through `onChange`. */
    async command(id, command) {
      if (!session) {
        throw new MaveoUnavailableError('Not connected to the Marantec maveo cloud.');
      }
      if (!doors.has(id)) {
        throw new Error(`Unknown door ${id}`);
      }
      await session.sendCommand(id, command);
    },

    /** Re-read one door from the cloud. */
    async refresh(id) {
      if (!session) {
        return undefined;
      }
      applyUpdate(await session.refresh(id));
      return doors.get(id);
    },
  };
}
