include $(TOPDIR)/rules.mk

PKG_NAME:=nikki-geoip
PKG_VERSION:=2026.11.25
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0-only
PKG_LICENSE_FILES:=NOTICE
PKG_MAINTAINER:=chenjun6pku <chenjun6pku@users.noreply.github.com>

include $(INCLUDE_DIR)/package.mk

GEO_COMMIT:=b2a83b825e81e3cd24f5e3099134f003734dacab
GEO_EPOCH:=1795582799
GEOIP_FILE:=geoip.dat.$(PKG_VERSION)
GEOIP_HASH:=d4ec4c5e5d5a38c1399964ea9fd8c94288426a3b31b483904b67819fc07f4466

define Download/geoip
  URL:=https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/$(GEO_COMMIT)/
  URL_FILE:=geoip.dat
  FILE:=$(GEOIP_FILE)
  HASH:=$(GEOIP_HASH)
endef

define Package/nikki-geoip
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=IP Addresses and Names
  TITLE:=GeoIP DAT database for nikki/mihomo
  URL:=https://github.com/MetaCubeX/meta-rules-dat
  PKGARCH:=all
endef

define Package/nikki-geoip/description
  Offline GeoIP DAT database from the MetaCubeX meta-rules-dat
  snapshot, used by mihomo when geodata-mode is set to DAT.
endef

define Build/Prepare
	$(call Download,geoip)
	mkdir -p $(PKG_BUILD_DIR)
endef

define Build/Compile
endef

define Package/nikki-geoip/install
	$(INSTALL_DIR) $(1)/etc/nikki/run
	$(INSTALL_DATA) $(DL_DIR)/$(GEOIP_FILE) $(1)/etc/nikki/run/GeoIP.dat
	touch -d @$(GEO_EPOCH) $(1)/etc/nikki/run/GeoIP.dat
	$(INSTALL_DIR) $(1)/lib/upgrade/keep.d
	echo "/etc/nikki/run/GeoIP.dat" > $(1)/lib/upgrade/keep.d/nikki-geoip
	touch -d @$(GEO_EPOCH) $(1)/lib/upgrade/keep.d/nikki-geoip
	$(INSTALL_DIR) $(1)/usr/share/licenses/nikki-geoip
	$(INSTALL_DATA) $(CURDIR)/NOTICE $(1)/usr/share/licenses/nikki-geoip/NOTICE
	touch -d @$(GEO_EPOCH) $(1)/usr/share/licenses/nikki-geoip/NOTICE
endef

$(eval $(call BuildPackage,nikki-geoip))
