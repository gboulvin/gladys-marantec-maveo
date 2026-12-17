# Marantec maveo

Pilotez vos portes de garage Marantec maveo depuis Gladys, via le cloud Marantec.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Marantec maveo**, cliquez sur **Installer** et attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration**, saisissez l'e-mail et le mot de passe de votre compte de l'application maveo et choisissez votre région (Europe ou États-Unis). Enregistrez : l'intégration se connecte au cloud Marantec et affiche son statut. Le mot de passe est conservé par Gladys et jamais écrit dans les logs.

## Appareils

Chaque porte de garage du compte devient un appareil Gladys à trois fonctions : **Porte de garage** (interrupteur : allumé ouvre, éteint ferme), **Porte entrouverte** (capteur d'ouverture : actif dès que la porte n'est pas fermée) et **Lumière de la porte**. Les états sont poussés par le cloud, et relus chaque minute par sécurité. Le stick maveo passe uniquement par le cloud : pas de mode local.

## Scènes et tableaux de bord

**Déclencheurs :** _État de la porte de garage modifié_ (filtre par porte et état, variables `state` et `door_name`) et _Porte de garage hors ligne_. **Actions :** ouvrir, fermer, arrêter une porte et piloter sa lumière. **Widget :** _Portes de garage_ affiche l'état de chaque porte avec des boutons ouvrir, fermer et stop.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-marantec-maveo/issues).
