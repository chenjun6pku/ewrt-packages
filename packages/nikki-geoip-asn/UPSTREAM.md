# Upstream

- Project: MetaCubeX/meta-rules-dat
- URL: https://github.com/MetaCubeX/meta-rules-dat
- Ref: release
- Commit: b2a83b825e81e3cd24f5e3099134f003734dacab
- Snapshot date: 2026-11-25
- License: GPL-3.0-only (upstream repository); see NOTICE for GeoLite2 attribution
- Upstream file: GeoLite2-ASN.mmdb
- Installed as: /etc/nikki/run/ASN.mmdb
- Local changes: packaging only. The file is downloaded at build time from the
  pinned commit, verified by SHA-256, and installed into nikki's mihomo data
  directory. No upstream code or data content is modified.
