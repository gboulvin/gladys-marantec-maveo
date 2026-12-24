# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Added

- First version of the Marantec maveo integration, created from the Gladys JavaScript template.
- Garage doors of a maveo account as Gladys devices: door switch, door ajar sensor and door light.
- Scene triggers `door_state_changed` and `door_offline`, scene actions to open, close, stop a door and switch its light, and a "Garage doors" dashboard widget.
- Configuration by maveo account (email, password, region); cloud transport only. The network transport of the maveo cloud is not implemented yet.
- Manifest texts, documentation and messages in English, French, German and Spanish; new cover image.

### Removed

- The template demo devices, the Open-Meteo weather example and their manifest entries, tests and documentation.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-marantec-maveo/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-marantec-maveo/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-marantec-maveo/releases/tag/v1.1.0
