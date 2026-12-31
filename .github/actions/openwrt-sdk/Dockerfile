ARG CONTAINER=ghcr.io/openwrt/sdk
ARG ARCH=x86_64-25.12.6
FROM ${CONTAINER}:${ARCH}

LABEL "com.github.actions.name"="OpenWrt SDK"

# The 25.12.6 snapshot image points FILE_HOST at an internal mirror origin
# that now returns 401 Unauthorized. Force setup.sh to use the public
# downloads.openwrt.org endpoint instead.
ENV FILE_HOST=https://downloads.openwrt.org

ADD entrypoint.sh /
ENTRYPOINT ["/entrypoint.sh"]
