ARG CONTAINER=ghcr.io/openwrt/sdk
ARG ARCH=x86_64-25.12.6
FROM ${CONTAINER}:${ARCH}

LABEL "com.github.actions.name"="OpenWrt SDK"

# The 25.12.6 snapshot image points FILE_HOST at an internal mirror origin
# that now returns 401 Unauthorized. Force setup.sh to use the public
# OpenWrt CDN endpoint instead (same fix as openwrt/docker PR #216).
ENV FILE_HOST=https://downloads.cdn.openwrt.org

# Release images already contain the extracted SDK in /builder but still
# ship setup.sh. The upstream entrypoint runs setup.sh unconditionally when
# present, re-downloading the archive. Skip it when the SDK is present
# (same check as openwrt/gh-action-sdk PR #73); keep a patched fallback for
# snapshot images that actually need setup.sh.
USER root
RUN if [ -f /builder/Makefile ] && [ -d /builder/staging_dir ]; then \
        rm -f /builder/setup.sh; \
    else \
        sed -i 's/wget -nv/wget -nv -4 --timeout=60 --tries=3/' /builder/setup.sh; \
    fi
USER 1000:1000

ADD entrypoint.sh /
ENTRYPOINT ["/entrypoint.sh"]
