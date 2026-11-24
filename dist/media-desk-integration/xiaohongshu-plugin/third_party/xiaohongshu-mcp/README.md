# xiaohongshu-mcp

The binaries in `native/` were built from the source of
<https://github.com/xpzouying/xiaohongshu-mcp> at commit
`7797fd375aba02dcd33afe143f6bee13e5870859` with `account-browser.patch` and `creator-session.patch` applied using `patch -p1`. The browser patch verifies the pinned browser archive before extraction. The session patch backports the publish-page check from upstream commit `12e5f659832b8812bf78e3b2a7e254bb1bb9d4fa` (v2.7.5) to this base. The image and video publishers wait for the official upload page and report authentication or verification redirects. Built with Go 1.25.6,
`CGO_ENABLED=0` and `go build -trimpath -buildvcs=false -ldflags="-s -w"` for darwin/arm64 and windows/amd64.
The original project is distributed under the Apache License 2.0; see
the accompanying LICENSE. The plugin itself remains under its own license.

SHA-256:

- darwin/arm64: `e9dfa37da98b5d4c2fdf4400d65ec81a51230d0ed1e91e2272259fdba65ddb68`
- windows/amd64: `71b1ca98a77f8355dd554a338066b499d71c675eebf8cef52c4b4f5a34076192`

License files for the Go dependencies included in the executables are in
`../dependencies/`.

The plugin starts a separate authenticated loopback server and cookie file for each account.
