include $(TOPDIR)/rules.mk

PKG_NAME:=nikki-geoip-mmdb
PKG_VERSION:=2026.11.25
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0-only
PKG_LICENSE_FILES:=NOTICE
PKG_MAINTAINER:=chenjun6pku <chenjun6pku@users.noreply.github.com>

include $(INCLUDE_DIR)/package.mk

GEO_COMMIT:=b2a83b825e81e3cd24f5e3099134f003734dacab
GEO_EPOCH:=1795582799
MMDB_FILE:=geoip.metadb.$(PKG_VERSION)
MMDB_HASH:=ecf438eee5c54d91e32887f900d47fbad39f86666506fbc20e44afb7320e5007

define Download/mmdb
  URL:=https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/$(GEO_COMMIT)/
  URL_FILE:=geoip.metadb
  FILE:=$(MMDB_FILE)
  HASH:=$(MMDB_HASH)
endef

define Package/nikki-geoip-mmdb
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=IP Addresses and Names
  TITLE:=GeoIP MMDB database for nikki/mihomo
  URL:=https://github.com/MetaCubeX/meta-rules-dat
  PKGARCH:=all
endef

define Package/nikki-geoip-mmdb/description
  Offline GeoIP MMDB database from the MetaCubeX meta-rules-dat
  snapshot, used by mihomo in the default MMDB geodata mode.
endef

define Build/Prepare
	$(call Download,mmdb)
	mkdir -p $(PKG_BUILD_DIR)
endef

define Build/Compile
endef

define Package/nikki-geoip-mmdb/install
	$(INSTALL_DIR) $(1)/etc/nikki/run
	$(INSTALL_DATA) $(DL_DIR)/$(MMDB_FILE) $(1)/etc/nikki/run/geoip.metadb
	touch -d @$(GEO_EPOCH) $(1)/etc/nikki/run/geoip.metadb
	$(INSTALL_DIR) $(1)/lib/upgrade/keep.d
	echo "/etc/nikki/run/geoip.metadb" > $(1)/lib/upgrade/keep.d/nikki-geoip-mmdb
	touch -d @$(GEO_EPOCH) $(1)/lib/upgrade/keep.d/nikki-geoip-mmdb
	$(INSTALL_DIR) $(1)/usr/share/licenses/nikki-geoip-mmdb
	$(INSTALL_DATA) $(CURDIR)/NOTICE $(1)/usr/share/licenses/nikki-geoip-mmdb/NOTICE
	touch -d @$(GEO_EPOCH) $(1)/usr/share/licenses/nikki-geoip-mmdb/NOTICE
endef

$(eval $(call BuildPackage,nikki-geoip-mmdb))
