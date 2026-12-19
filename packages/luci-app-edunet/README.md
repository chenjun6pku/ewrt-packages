# luci-app-edunet

一款用于在 OpenWrt 系统上进行锐捷校园网认证联网的可视化页面。

## 服务模型

- `minieap` 包只安装 `/usr/sbin/minieap` 和默认 `/etc/minieap.conf`，不安装
  `/etc/init.d/minieap`，本身不是 procd 服务。
- 本应用安装 `/etc/init.d/edunet`，由它创建标准的 `edunet` procd 服务。
- `edunet` 服务启动时调用 `/usr/sbin/minieap`，通过命令行参数传入用户名、
  密码、网卡等配置。

## 网络接口选择

`nic` 填写的是 Linux 内核网络设备名（netdev），不是 UCI 逻辑网络名。
例如：

- 可以填写：`eth0`、`eth0.2`、`br-lan`，或 DSA 拓扑中真实存在的 `wan`；
- 不要把 UCI 网络名直接当作设备名。例如不能因为 UCI 配置里有 `wan`
  就认为内核一定存在 `wan` 设备；如果两者恰好同名（例如某些 DSA
  设备），选择它可以工作，但不能假定逻辑网络名一定能对应到设备；
- 不要填写 `pppoe-wan` 等 PPP 接口，PPPoE 接口不能承载 EAPOL 帧。

LuCI 使用 `DeviceSelect` 选择设备，并排除 `@wan` 这类逻辑网络伪设备。
认证接口必须存在于 `/sys/class/net/<nic>`，并且类型为以太网
（`ARPHRD_ETHER`）；PPPoE 等非以太网接口会被 init 脚本拒绝。

新安装默认不设置 `nic`，需要先在 LuCI 中选择实际设备再启动服务。
从旧版本升级时，原有 `nic` 值不会被自动修改；如果它只是 UCI 逻辑网络名
而不是真实 netdev，需要重新选择。

## 服务名配置

当前版本暂时隐藏了 `Service Name` 字段：

- `/etc/config/edunet` 中的 `service` 项保持注释状态；
- `/etc/init.d/edunet` 中的 `--service` 参数保持注释状态；
- `edunet` 不向 minieap 传 `--service`，由 minieap 使用默认值 `internet`。

后续中文服务名版本可以恢复这些被注释的代码；恢复后 `general.service`
会作为：

```text
--service <service>
```

传给 minieap。

以下示例仅用于自定义/恢复 `service` 字段的版本，当前默认构建不启用。

## 自定义版本的编码兼容方式

如果恢复 `service` 字段，并且使用的 minieap 不包含 UTF-8→GBK 转换，
需要由 init 脚本自己把服务名转成 GBK。以下两种方式可以替换
`edunet.init` 中被注释的：

```sh
# [ -n "$service" ] && procd_append_param command --service "$service"
```

### 方式 A：printf 直接写已知 GBK 字节

适用于服务名固定、且已知其 GBK 字节的情况。例如“有线1x上网”：

```sh
service_gbk="$(printf '\xd3\xd0\xcf\xdf\x31\x78\xc9\xcf\xcd\xf8')"
[ -n "$service_gbk" ] && procd_append_param command --service "$service_gbk"
```

- 不依赖 iconv；
- 换校园或换服务名时需要重新生成 GBK 字节；
- 与旧版 minieap 兼容。

### 方式 B：iconv 运行时转换

适用于将 UCI 中的 UTF-8 服务名动态转换为 GBK：

```sh
service_gbk="$(printf '%s' "$service" | iconv -f UTF-8 -t GBK)"
[ -n "$service_gbk" ] && procd_append_param command --service "$service_gbk"
```

- 需要系统提供 `iconv` 命令；
- OpenWrt 25.12 可安装：
  ```sh
  apk add iconv
  ```
- 24.10 可安装：
  ```sh
  opkg install iconv
  ```
- 如果 `iconv` 或 GBK 支持不可用，服务名转换会失败。

当前默认构建不传 `--service`；上述示例仅用于恢复 `service` 字段的自定义版本，
不需要修改 UCI 配置格式。

## 启动保护与 procd respawn

`/etc/init.d/edunet` 是唯一负责 procd 生命周期的脚本：

```sh
/etc/init.d/edunet start
/etc/init.d/edunet stop
/etc/init.d/edunet restart
```

它同时负责：

- 读取 `/etc/config/edunet`
- 启动和停止 minieap
- 根据 `schedule` 配置同步 cron 计划任务（成功启动后同步，方便命令行 start）
- 在启动前校验必要配置和 `dhcp_script` 路径
- 保留 `/tmp/edunet.active` 启动保护逻辑

### `/tmp/edunet.active` 的作用

`/tmp` 是 tmpfs，重启后会清空。`start_service` 在开机后第一次执行时，
如果发现 `/tmp/edunet.active` 不存在，会创建它并直接返回，不启动 minieap。
这样做的目的不是禁用服务，而是：

- 保持 `/etc/init.d/edunet` 在开机时已被 procd 初始化；
- 允许用户之后在 LuCI 中勾选启用并保存时，通过 reload trigger 调用
  `start_service`；
- 避免设备在非校园网使用时段开机后自动认证。

因此需要保证 `/etc/init.d/edunet` 在开机时是启用状态：

```sh
/etc/init.d/edunet enable
```

如果 init 脚本本身没有在开机时初始化，LuCI 的启用操作可能无法直接触发
`start_service`，这正是保留 `/tmp/edunet.active` 而不用“禁用 init”的原因。

### cron 同步

`edunet` 只管理带以下标记的行：

```text
# edunet_schedule
```

同步流程：

1. 从 `/etc/crontabs/root` 读取当前 crontab；
2. 删除旧的 edunet 任务；
3. 一次性生成当前 `schedule` 配置的全部任务；
4. 用一次 `crontab` 写回。

同时使用 `/var/lock/edunet-cron.lock` 和 `flock` 串行化同步，避免
boot、start、reload 同时修改 crontab。

行为约定：

- 不删除其它应用的 cron 任务；
- `/etc/crontabs/root` 不存在时按空 crontab 处理；
- 文件存在但读取失败时记录日志并中止，不会写入空内容；
- `boot` 只删除 edunet 任务，不添加；
- 成功启动后同步计划任务；
- 禁用 `enabled` 后同步会删除 edunet 任务。

### 启动前校验

在创建 procd 实例之前，脚本会检查：

- `username`、`password` 非空；
- `nic` 非空，必须存在且为以太网设备；
- `dhcp_type` 必须为 `0..3`；
- `dhcp_script` 如果配置，必须是绝对路径、只包含安全字符、并且是可执行文件。

`dhcp_script` 会被 minieap 以 root 身份执行，因此不建议把该字段授权给
普通 LuCI 用户。该字段不支持“脚本 + 参数”的写法；如果需要参数，请使用
一个 wrapper 脚本。

### `procd_set_param respawn` 是否合理

合理，而且不会破坏上面的启动保护：

- `procd_set_param respawn` 只对已经通过 `start_service` 创建的实例生效；
- 开机时如果被 `/tmp/edunet.active` 挡住，脚本在 `procd_open_instance` 之前
  就返回，`respawn` 不会被注册，也不会导致 minieap 开机自动启动；
- 用户主动启动后，minieap 意外退出时 procd 会按 respawn 策略重启；
- 用户执行 `/etc/init.d/edunet stop` 时，procd 会停止实例，不会因 respawn
  重新拉起。

如果希望限制重启频率，可以把：

```sh
procd_set_param respawn
```

改成显式参数，例如：

```sh
procd_set_param respawn 3600 5 5
```

## 日志

init 日志使用 syslog 级别和组件标签：

```text
daemon.info/notice/warning/err/debug edunet[pid]: [组件] 消息
```

组件：

```text
[START] [STOP] [RELOAD] [BOOT]
[VALIDATE] [CRON] [TRIGGER]
```

示例：

```text
daemon.info edunet[1234]: [START] Starting edunet service
daemon.info edunet[1234]: [BOOT] Boot guard active (/tmp/edunet.active missing), waiting for user start
daemon.err edunet[1234]: [VALIDATE] Interface 'wan' not found
daemon.err edunet[1234]: [CRON] Failed to read /etc/crontabs/root, aborting without changes
daemon.err edunet[1234]: [CRON] Invalid schedule hour '25', aborting cron sync
daemon.info edunet[1234]: [CRON] Updated edunet crons
```

时间戳和级别由 syslog 提供，不再重复写入自定义时间、`[I]` 或 `[PROCD]`。
日志不会记录密码；启动摘要只记录 `nic`、`dhcp_type`、`if_impl` 等非敏感信息。

## 依赖

```text
luci-base
minieap
```

## 构建

本目录是 OpenWrt/LuCI feed 中的独立包，包名为 `luci-app-edunet`，使用：

```sh
make package/luci-app-edunet/compile
```

构建前需要把本仓库或包含本目录的 feed 加入 `feeds.conf`。

## License

Apache-2.0（包 Makefile 声明；上游快照未包含 LICENSE 文件）。
