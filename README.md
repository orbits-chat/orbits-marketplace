# orbits marketplace

**English** · [한국어](README.ko.md) · [Deutsch](README.de.md) · [日本語](README.ja.md)

The global app index for [orbits](https://github.com/orbits-chat/orbits) servers. Servers read it from
`ORBITS_MARKETPLACE_URL` (default `https://orbits-apps.startupme.me/catalog.json`) and show its apps to their admins
under Server › Apps › Marketplace. How apps, manifests and catalogs work: [docs/marketplace.md](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md).

Running your own marketplace instead: fork this repository, edit `apps.json`, build, serve `dist/catalog.json` and set
`ORBITS_MARKETPLACE_URL` to it ([docs/marketplace.md › Running your own marketplace](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md#4a-running-your-own-marketplace)).

## Files

- `apps.json`: the reviewed list. Each entry is `{"manifest_url", "verified", "featured"}`.
- `scripts/build.mjs`: fetches every manifest, checks it with the same rules orbits servers apply, and writes
  `dist/catalog.json` with a snapshot of each manifest (what servers show before they ever contact the app).

```sh
node scripts/build.mjs --offline   # check apps.json
node scripts/build.mjs             # fetch the manifests and build dist/catalog.json
```

## Listing an app

Open a pull request that adds your entry to `apps.json` with `"verified": false, "featured": false`. Your app must:

1. serve a manifest over https, with `install_url`, `redirect_uris` and `webhook_url` on the manifest's own origin,
   and a `registration_key` (so it can register itself on servers);
2. ask only for the scopes it needs, and link a privacy policy (`privacy_url`) if it stores or sends messages anywhere;
3. pass `node scripts/build.mjs`.

**Verified** means the maintainers reviewed the app: it does what its description says, asks for no more than it
needs, says where data goes, and is maintained. Servers with `ORBITS_APP_POLICY=verified` let workspace admins
install verified apps without a server admin offering them first. **Featured** apps are shown first.

License: [Apache-2.0](LICENSE). Copyright 2026 Startup Meme Lab.
