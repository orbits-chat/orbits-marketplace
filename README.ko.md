# orbits marketplace

[English](README.md) · **한국어** · [Deutsch](README.de.md) · [日本語](README.ja.md)

[orbits](https://github.com/orbits-chat/orbits/blob/main/README.ko.md) 서버용 글로벌 앱 목록입니다. 서버는 `ORBITS_MARKETPLACE_URL`(기본값 `https://orbits-apps.startupme.me/catalog.json`)에서 이 목록을 읽고 관리자에게 서버 › 앱 › 마켓플레이스에서 앱을 보여 줍니다. 앱, 매니페스트, 카탈로그의 동작 방식은 [docs/marketplace.md](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md)를 참고하세요.

직접 마켓플레이스를 운영하려면 이 저장소를 포크하고 `apps.json`을 수정한 뒤 빌드하세요. `dist/catalog.json`을 제공하고 그 URL을 `ORBITS_MARKETPLACE_URL`로 설정합니다([직접 마켓플레이스 운영하기](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md#4a-running-your-own-marketplace)).

## 파일

- `apps.json`: 검토를 거친 목록입니다. 각 항목에는 `manifest_url`, `verified`, `featured`가 들어갑니다.
- `scripts/build.mjs`: 모든 매니페스트를 가져와 orbits 서버와 같은 규칙으로 검사하고, 각 매니페스트의 스냅샷을 담은 `dist/catalog.json`을 만듭니다. 서버는 앱에 접속하기 전에도 이 정보를 보여 줍니다.

```sh
node scripts/build.mjs --offline   # apps.json 검사
node scripts/build.mjs             # 매니페스트를 가져와 dist/catalog.json 빌드
```

## 앱 등록하기

`apps.json`에 `"verified": false, "featured": false`로 항목을 추가하는 풀 리퀘스트를 열어 주세요. 앱은 다음 조건을 충족해야 합니다.

1. HTTPS로 매니페스트를 제공하고, `install_url`, `redirect_uris`, `webhook_url`은 매니페스트와 동일한 오리진을 사용하세요. 서버에 자체 등록할 수 있도록 `registration_key`를 포함하세요.
2. 필요한 권한 범위만 요청하세요. 메시지를 저장하거나 전송한다면 개인정보 처리방침(`privacy_url`)을 연결하세요.
3. `node scripts/build.mjs` 검사를 통과해야 합니다.

**Verified**는 관리자가 앱이 설명대로 동작하고, 필요한 권한만 요청하며, 데이터가 어디로 가는지 명시하고, 지속적으로 관리되는지 검토했다는 뜻입니다. `ORBITS_APP_POLICY=verified`로 설정한 서버에서는 워크스페이스 관리자가 서버 관리자의 사전 제공 없이 검증된 앱을 설치할 수 있습니다. **Featured** 앱은 목록에 먼저 표시됩니다.

라이선스: [Apache-2.0](LICENSE). Copyright 2026 Startup Meme Lab.
