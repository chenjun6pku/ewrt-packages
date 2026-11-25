include $(TOPDIR)/rules.mk

PKG_NAME:=nikki-geoip-asn
PKG_VERSION:=2026.11.25
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0-only
PKG_LICENSE_FILES:=NOTICE
PKG_MAINTAINER:=chenjun6pku <chenjun6pku@users.noreply.github.com>

include $(INCLUDE_DIR)/package.mk

GEO_COMMIT:=b2a83b825e81e3cd24f5e3099134f003734dacab
GEO_EPOCH:=1795582799
ASN_FILE:=GeoLite2-ASN.mmdb.$(PKG_VERSION)
ASN_HASH:=ba7c4964c71b51d28dc23eefd5e4376801bf90472d26f766648aae003af9388e

define Download/asn
  URL:=https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/$(GEO_COMMIT)/
  URL_FILE:=GeoLite2-ASN.mmdb
  FILE:=$(ASN_FILE)
  HASH:=$(ASN_HASH)
endef

define Package/nikki-geoip-asn
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=IP Addresses and Names
  TITLE:=GeoIP ASN database for nikki/mihomo
  URL:=https://github.com/MetaCubeX/meta-rules-dat
  PKGARCH:=all
endef

define Package/nikki-geoip-asn/description
  Offline GeoLite2 ASN database from the MetaCubeX meta-rules-dat
  snapshot, used by mihomo for IP-ASN rules.
endef

define Build/Prepare
	$(call Download,asn)
	mkdir -p $(PKG_BUILD_DIR)
endef

define Build/Compile
endef

define Package/nikki-geoip-asn/install
	$(INSTALL_DIR) $(1)/etc/nikki/run
	$(INSTALL_DATA) $(DL_DIR)/$(ASN_FILE) $(1)/etc/nikki/run/ASN.mmdb
	touch -d @$(GEO_EPOCH) $(1)/etc/nikki/run/ASN.mmdb
	$(INSTALL_DIR) $(1)/lib/upgrade/keep.d
	echo "/etc/nikki/run/ASN.mmdb" > $(1)/lib/upgrade/keep.d/nikki-geoip-asn
	touch -d @$(GEO_EPOCH) $(1)/lib/upgrade/keep.d/nikki-geoip-asn
	$(INSTALL_DIR) $(1)/usr/share/licenses/nikki-geoip-asn
	$(INSTALL_DATA) $(CURDIR)/NOTICE $(1)/usr/share/licenses/nikki-geoip-asn/NOTICE
	touch -d @$(GEO_EPOCH) $(1)/usr/share/licenses/nikki-geoip-asn/NOTICE
endef

$(eval $(call BuildPackage,nikki-geoip-asn))
