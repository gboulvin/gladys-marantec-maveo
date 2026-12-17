# Marantec maveo

Control your Marantec maveo garage doors (open, close, stop, light) from Gladys, through the Marantec cloud.

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-marantec-maveo/issues).
>
> **Known gap:** the maveo cloud has no public API (the community reverse-engineered it: Cognito login, then MQTT over WebSocket to AWS IoT signed with SigV4). The devices, scenes and widget are complete and tested against a fake transport (`src/maveo.js`, `createFleet(transport)`), but the real network transport is not written yet: until it is, the integration reports "connection failed" in Gladys.

## Install

From Gladys: **Integrations** → external integrations store → **Marantec maveo** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-marantec-maveo · Open in a codespace: https://codespaces.new/gboulvin/gladys-marantec-maveo

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-marantec-maveo:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
