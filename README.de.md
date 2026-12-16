# orbits marketplace

[English](README.md) · [한국어](README.ko.md) · **Deutsch** · [日本語](README.ja.md)

Der globale App-Index für [orbits](https://github.com/orbits-chat/orbits/blob/main/README.de.md)-Server. Server lesen ihn von `ORBITS_MARKETPLACE_URL` (Standard: `https://orbits-apps.startupme.me/catalog.json`) und zeigen ihren Admins die Apps unter Server › Apps › Marktplatz. Wie Apps, Manifeste und Kataloge funktionieren, steht in [docs/marketplace.md](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md).

Für einen eigenen Marktplatz: Erstelle einen Fork dieses Repositorys, bearbeite `apps.json`, führe den Build aus, stelle `dist/catalog.json` bereit und setze `ORBITS_MARKETPLACE_URL` auf dessen URL ([Eigenen Marktplatz betreiben](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md#4a-running-your-own-marketplace)).

## Dateien

- `apps.json`: die geprüfte Liste. Jeder Eintrag enthält `manifest_url`, `verified` und `featured`.
- `scripts/build.mjs`: ruft alle Manifeste ab, prüft sie nach denselben Regeln wie orbits-Server und schreibt `dist/catalog.json` mit einer Momentaufnahme jedes Manifests. Diese Informationen zeigen Server an, bevor sie die App kontaktieren.

```sh
node scripts/build.mjs --offline   # apps.json prüfen
node scripts/build.mjs             # Manifeste abrufen und dist/catalog.json erstellen
```

## Eine App eintragen

Öffne einen Pull Request, der deinen Eintrag mit `"verified": false, "featured": false` zu `apps.json` hinzufügt. Deine App muss:

1. ein Manifest über HTTPS bereitstellen; `install_url`, `redirect_uris` und `webhook_url` müssen denselben Origin wie das Manifest haben. Für die Selbstregistrierung auf Servern ist `registration_key` erforderlich;
2. nur die benötigten Berechtigungen anfordern und eine Datenschutzerklärung (`privacy_url`) verlinken, wenn sie Nachrichten speichert oder weiterleitet;
3. die Prüfung mit `node scripts/build.mjs` bestehen.

**Verified** bedeutet, dass das Maintainer-Team geprüft hat, ob die App wie beschrieben funktioniert, nicht mehr Rechte als nötig anfordert, offenlegt, wohin Daten gehen, und gepflegt wird. Auf Servern mit `ORBITS_APP_POLICY=verified` dürfen Workspace-Admins verifizierte Apps installieren, ohne dass ein Server-Admin sie vorher anbietet. **Featured**-Apps werden zuerst angezeigt.

Lizenz: [Apache-2.0](LICENSE). Copyright 2026 Startup Meme Lab.
