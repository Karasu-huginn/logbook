# Carnet

Journal de bord de stage : `Ctrl+Alt+L` n'importe où, une barre apparaît, tape une ligne, Entrée — c'est enregistré en markdown dans `../journal/`.

## Lancer

    npm install
    npm start

Icône ronde bleue dans la zone de notification. `npm start` reste attaché au terminal : fermer le terminal ferme Carnet.

Sans terminal :
- double-clic sur `start-carnet.vbs` (lancement détaché, aucune fenêtre) ;
- ou une fois pour toutes : menu du tray → « Démarrer avec Windows ».

## Utiliser

| Geste | Effet |
|---|---|
| `Ctrl+Alt+L` | ouvre la barre (focus direct dans le champ) |
| `Entrée` | enregistre dans `journal/AAAA-MM-JJ.md` et ferme |
| `Échap` | ferme sans enregistrer |
| clic ailleurs | ferme en gardant le texte pour la prochaine fois |
| `Ctrl+J` ou clic sur la pastille | choisir un jour passé (rattrapage) |

Astuces de saisie :
- Commencer par une heure (`9h30 : réunion`) l'utilise comme horodatage.
- `#projet` et `!type` (`!appris`, `!blocage`, `!reunion`) restent dans le texte — grep-ables plus tard.
- Une entrée sur un jour passé porte la mention `*(saisi le JJ/MM)*`.

## Configurer

`config.json` (créé au premier lancement) :

    { "hotkey": "Control+Alt+L", "journalDir": "../journal" }

`hotkey` suit le format accélérateur d'Electron. Fichier invalide → valeurs par défaut + notification.

`journalDir` : chemin absolu, ou relatif au dossier de `config.json` — avec le défaut `../journal`, le dossier `journal/` est créé à côté du dossier de l'application.

## Développer

    npm test          # tests unitaires du cœur (vitest)
    node scripts/make-icon.js        # régénérer l'icône
    node scripts/migrate-logbook.js  # migration one-shot de logbook.txt (refuse si déjà faite)

Architecture : `src/core/` (logique pure testée) ← `src/main/` (tray, raccourci, fenêtre, IPC) ← `src/preload/` + `src/renderer/` (la barre, sandboxée).
