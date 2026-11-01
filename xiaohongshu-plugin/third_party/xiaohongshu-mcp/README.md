# xiaohongshu-mcp

The binaries in `native/` were built from the unmodified source of
<https://github.com/xpzouying/xiaohongshu-mcp> at commit
`7797fd375aba02dcd33afe143f6bee13e5870859` with Go 1.25.6,
`CGO_ENABLED=0` and `go build -trimpath` for darwin/arm64 and windows/amd64.
The original project is distributed under the Apache License 2.0; see
the accompanying LICENSE. The plugin itself remains under its own license.

SHA-256:

- darwin/arm64: `1c1925a33e277343a4af73ac3fc518bad44bfae8a40dff09f35d0c4b4ef20802`
- windows/amd64: `5cfaaf01b46e15426eef0ed2999e5755e59230ef9ae000192ce5b6d23cf1ed17`

License files for the Go dependencies included in the executables are in
`../dependencies/`.

The upstream program downloads its own browser on first launch. The plugin
starts a separate authenticated loopback server and cookie file for each account.
