include $(TOPDIR)/rules.mk

PKG_NAME:=nikki-geosite
PKG_VERSION:=2026.11.25
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0-only
PKG_LICENSE_FILES:=NOTICE
PKG_MAINTAINER:=chenjun6pku <chenjun6pku@users.noreply.github.com>

include $(INCLUDE_DIR)/package.mk

GEO_COMMIT:=b2a83b825e81e3cd24f5e3099134f003734dacab
GEO_EPOCH:=1795582799
GEOSITE_FILE:=geosite.dat.$(PKG_VERSION)
GEOSITE_HASH:=de5bdc1f196e68cd1fad180becb593a0d3cdd41c372de7742dfacd0b1c8b5230

define Download/geosite
  URL:=https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/$(GEO_COMMIT)/
  URL_FILE:=geosite.dat
  FILE:=$(GEOSITE_FILE)
  HASH:=$(GEOSITE_HASH)
endef

define Package/nikki-geosite
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=IP Addresses and Names
  TITLE:=GeoSite database for nikki/mihomo
  URL:=https://github.com/MetaCubeX/meta-rules-dat
  PKGARCH:=all
endef

define Package/nikki-geosite/description
  Offline GeoSite database from the MetaCubeX meta-rules-dat snapshot
  used by mihomo when started by nikki.
endef

define Build/Prepare
	$(call Download,geosite)
	mkdir -p $(PKG_BUILD_DIR)
endef

define Build/Compile
endef

define Package/nikki-geosite/install
	$(INSTALL_DIR) $(1)/etc/nikki/run
	$(INSTALL_DATA) $(DL_DIR)/$(GEOSITE_FILE) $(1)/etc/nikki/run/GeoSite.dat
	touch -d @$(GEO_EPOCH) $(1)/etc/nikki/run/GeoSite.dat
	$(INSTALL_DIR) $(1)/lib/upgrade/keep.d
	echo "/etc/nikki/run/GeoSite.dat" > $(1)/lib/upgrade/keep.d/nikki-geosite
	touch -d @$(GEO_EPOCH) $(1)/lib/upgrade/keep.d/nikki-geosite
	$(INSTALL_DIR) $(1)/usr/share/licenses/nikki-geosite
	$(INSTALL_DATA) $(CURDIR)/NOTICE $(1)/usr/share/licenses/nikki-geosite/NOTICE
	touch -d @$(GEO_EPOCH) $(1)/usr/share/licenses/nikki-geosite/NOTICE
endef

$(eval $(call BuildPackage,nikki-geosite))
