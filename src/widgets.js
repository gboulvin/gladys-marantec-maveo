// -----------------------------------------------------------------------------
// Dashboard widget: the garage doors at a glance, with open/close/stop buttons.
// Declared in the manifest `widgets`, registered by index.js.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DOOR_COMMANDS, DOOR_STATES } from './maveo.js';
import { deviceIds } from './devices/garageDoor.js';
import { findDoor } from './devices/index.js';

const logger = createLogger({ name: 'widgets' });

export const DOORS_WIDGET = 'doors';

const ACTIONS = {
  OPEN: 'open',
  CLOSE: 'close',
  STOP: 'stop',
};

const COMMAND_BY_ACTION = {
  [ACTIONS.OPEN]: DOOR_COMMANDS.OPEN,
  [ACTIONS.CLOSE]: DOOR_COMMANDS.CLOSE,
  [ACTIONS.STOP]: DOOR_COMMANDS.STOP,
};

const STATE_LABELS = {
  [DOOR_STATES.OPEN]: {
    value: { en: 'Open', fr: 'Ouverte', de: 'Offen', es: 'Abierta' },
    color: WIDGET_COLORS.WARNING,
  },
  [DOOR_STATES.CLOSED]: {
    value: { en: 'Closed', fr: 'Fermée', de: 'Geschlossen', es: 'Cerrada' },
    color: WIDGET_COLORS.SUCCESS,
  },
  [DOOR_STATES.OPENING]: {
    value: { en: 'Opening', fr: 'Ouverture', de: 'Öffnet', es: 'Abriendo' },
    color: WIDGET_COLORS.INFO,
  },
  [DOOR_STATES.CLOSING]: {
    value: { en: 'Closing', fr: 'Fermeture', de: 'Schließt', es: 'Cerrando' },
    color: WIDGET_COLORS.INFO,
  },
  [DOOR_STATES.STOPPED]: {
    value: { en: 'Stopped', fr: 'Arrêtée', de: 'Gestoppt', es: 'Detenida' },
    color: WIDGET_COLORS.WARNING,
  },
};

const OFFLINE = {
  value: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
  color: WIDGET_COLORS.DANGER,
};

const BUTTON_LABELS = {
  [ACTIONS.OPEN]: { en: 'Open', fr: 'Ouvrir', de: 'Öffnen', es: 'Abrir' },
  [ACTIONS.CLOSE]: { en: 'Close', fr: 'Fermer', de: 'Schließen', es: 'Cerrar' },
  [ACTIONS.STOP]: { en: 'Stop', fr: 'Stop', de: 'Stopp', es: 'Parar' },
};

const NO_DOOR = {
  type: 'text',
  text: {
    en: 'No garage door found. Check the account in the integration configuration.',
    fr: "Aucune porte de garage. Vérifiez le compte dans la configuration de l'intégration.",
    de: 'Kein Garagentor gefunden. Prüfen Sie das Konto in der Konfiguration der Integration.',
    es: 'Ninguna puerta de garaje. Compruebe la cuenta en la configuración de la integración.',
  },
};

function doorComponents(gladys, door) {
  const status = door.online === false ? OFFLINE : (STATE_LABELS[door.state] ?? OFFLINE);
  const components = [
    {
      type: 'status',
      items: [{ label: door.name, icon: 'home', ...status }],
    },
  ];
  if (door.online !== false) {
    for (const action of Object.values(ACTIONS)) {
      components.push({
        type: 'button',
        label: BUTTON_LABELS[action],
        style: action === ACTIONS.STOP ? 'secondary' : 'primary',
        // `params` are declared here and sent back as-is: the handler never
        // receives user input.
        action: { key: action, params: { device: deviceIds(gladys, door.id).device } },
      });
    }
  }
  return components;
}

export const WIDGETS = {
  [DOORS_WIDGET]: {
    async get(gladys, { fleet }) {
      logger.debug(`onWidgetGet <- ${DOORS_WIDGET}`);
      const doors = fleet.list();
      return {
        // Door changes nudge the widget (see index.js); the TTL is a safety net.
        ttl_seconds: 120,
        components:
          doors.length === 0 ? [NO_DOOR] : doors.flatMap((door) => doorComponents(gladys, door)),
      };
    },

    async action(gladys, { actionKey, params, fleet }) {
      logger.info(`onWidgetAction <- ${DOORS_WIDGET}.${actionKey}`);
      const command = COMMAND_BY_ACTION[actionKey];
      if (!command) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const door = findDoor(gladys, fleet, params.device);
      if (!door) {
        throw new Error(`Unknown door ${params.device}`);
      }
      await fleet.command(door.id, command);
      return {
        en: 'Command sent.',
        fr: 'Commande envoyée.',
        de: 'Befehl gesendet.',
        es: 'Comando enviado.',
      };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
