# minieap

- Upstream: https://github.com/updateing/minieap
- Fork: https://github.com/chenjun6pku/minieap
- Branch: scau
- Version: v0.93 (scau branch includes 5 commits after v0.93)
- Commit: 7fe22d4b95e88f6cc609b97086e2b9e3a39ebe2e
- Snapshot: 2026-12-19
- License: GPL-3.0-only
- Source layout: not vendored; downloaded from the fork by PKG_SOURCE_*
- OpenWrt recipe reference: https://github.com/BoringCat/minieap-openwrt
  (build parameters only; that project has no declared license)
- Local changes: OpenWrt Makefile, default config; no standalone init script
- Patches: none

The scau branch adds fixes after v0.93 and sets the rjv3 default service
name to the SCAU GBK service name. The source is intentionally not modified
or vendored here. If the fork is modified, update PKG_SOURCE_VERSION,
PKG_MIRROR_HASH and PKG_RELEASE.

The standalone /etc/init.d/minieap script is intentionally not installed;
luci-app-edunet owns the procd service and starts /usr/sbin/minieap directly.
