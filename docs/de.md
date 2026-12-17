# Marantec maveo

Steuern Sie Ihre Marantec maveo Garagentore mit Gladys, über die Marantec-Cloud.

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen. Suchen Sie **Marantec maveo**, klicken Sie auf **Installieren** und warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**, geben Sie E-Mail und Passwort Ihres maveo-App-Kontos ein und wählen Sie Ihre Region (Europa oder USA). Speichern Sie: Die Integration verbindet sich mit der Marantec-Cloud und zeigt ihren Status an. Das Passwort wird von Gladys gespeichert und nie in die Logs geschrieben.

## Geräte

Jedes Garagentor des Kontos wird zu einem Gladys-Gerät mit drei Funktionen: **Garagentor** (Schalter: Ein öffnet, Aus schließt), **Tor angelehnt** (Öffnungssensor: aktiv, sobald das Tor nicht ganz geschlossen ist) und **Torlicht**. Die Zustände kommen per Push aus der Cloud und werden zur Sicherheit jede Minute neu gelesen. Der maveo-Stick arbeitet nur über die Cloud: Es gibt keinen lokalen Modus.

## Szenen und Dashboards

**Auslöser:** _Garagentor-Zustand geändert_ (Filter nach Tor und Zustand, Variablen `state` und `door_name`) und _Garagentor offline_. **Aktionen:** Tor öffnen, schließen, stoppen und sein Licht schalten. **Widget:** _Garagentore_ zeigt den Zustand jedes Tors mit Öffnen-, Schließen- und Stopp-Tasten.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-marantec-maveo/issues).
