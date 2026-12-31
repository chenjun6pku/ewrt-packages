ARG CONTAINER=ghcr.io/openwrt/sdk
ARG ARCH=x86_64-25.12.6
FROM ${CONTAINER}:${ARCH}

LABEL "com.github.actions.name"="OpenWrt SDK"

# The 25.12.6 snapshot image points FILE_HOST at an internal mirror origin
# that now returns 401 Unauthorized. Force setup.sh to use the public
# OpenWrt CDN endpoint instead (same fix as openwrt/docker PR #216).
ENV FILE_HOST=https://downloads.cdn.openwrt.org

# setup.sh has no timeout and wget may hang on an unreachable IPv6 path
# from hosted runners. Force IPv4 and bound connection retries.
USER root
RUN sed -i 's/wget -nv/wget -nv -4 --timeout=60 --tries=3/' /builder/setup.sh \
    && grep -q 'wget -nv -4 --timeout=60 --tries=3' /builder/setup.sh
USER 1000:1000

ADD entrypoint.sh /
ENTRYPOINT ["/entrypoint.sh"]
