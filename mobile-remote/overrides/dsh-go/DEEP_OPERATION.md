# deepOperation Android fork

Based on ccch1mneyyy/dsh-go at the commit in `upstream-lock.json`, AGPL-3.0.
The corresponding modified source is delivered alongside each local APK.
Original copyright notices and THIRD_PARTY_NOTICES.md are retained.

Modified areas: New API authentication, same-account computer pairing and key
pinning, relay-only transport, restricted remote endpoints, video attachment
capability and playback, remote-only launch, independent Android namespace,
application ID and signing, EN/ZH strings and original geometric D artwork.
Upstream's separately restricted brand/mascot assets are replaced or excluded.
The new SVG/launcher/activity artwork is licensed under AGPL-3.0 with this fork.

Build using `scripts/build-android.sh` from the enclosing mobile-remote project,
Flutter 3.47.7, Android API 36, NDK 28.2.13676358, CMake 3.22.1, and Java 21.
Set DEEP_REMOTE_URL to your Relay HTTPS origin. Source archives exclude signing
keys, passwords, local credentials, downloaded SDKs and build caches.
