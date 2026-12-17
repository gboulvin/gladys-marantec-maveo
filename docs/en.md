# Marantec maveo

Control your Marantec maveo garage doors from Gladys, through the Marantec cloud.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Marantec maveo**, click **Install** and wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the email and password of your maveo app account, and pick your region (Europe or United States). Save: the integration connects to the Marantec cloud and shows its status. The password is stored by Gladys and never written to the logs.

## Devices

Each garage door of the account becomes a Gladys device with three features: **Garage door** (switch: on opens, off closes), **Door ajar** (opening sensor: on as soon as the door is not fully closed) and **Door light**. States are pushed by the cloud, and re-read once a minute as a safety net. The maveo stick works through the cloud only: there is no local mode.

## Scenes and dashboards

**Triggers:** _Garage door state changed_ (filter by door and state, variables `state` and `door_name`) and _Garage door offline_. **Actions:** open, close, stop a door, and switch its light. **Widget:** _Garage doors_ shows each door's state with open, close and stop buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-marantec-maveo/issues).
