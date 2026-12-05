# 模型目标快切 / Model Target Quick Switch

一个 SillyTavern 第三方扩展，兼容 TauriTavern（TT酒馆）等移动端客户端。

在输入框上方那一排（默认是「柏宝书」所在的 QR 栏）右侧加一个小按钮，
点开是贴着按钮的自定义菜单，里面只列出 **Connection Manager 的「模型目标」**（不含连接配置和 `<None>`）。
选中即应用：给 `#connection_profiles` 赋值并派发 `change`，与手动在「API 连接」面板里切换完全同一条路径。

找不到 QR 栏时自动退回到自己的一行（`order: 20`，紧跟输入框之上）。

## 安装

在酒馆里打开「扩展」→「安装扩展」，粘贴本仓库地址：

```
https://github.com/<你的用户名>/tauritavern-model-switcher
```

手机端（TauriTavern / TT酒馆）走「安装插件」入口，粘贴同一个地址即可。

> 扩展需要 `manifest.json` 才能被加载，本仓库根目录已包含 `manifest.json` 与 `index.js`。

## 更新

酒馆扩展面板里对本扩展点「更新」，或手动：

```bash
cd <扩展目录>/tauritavern-model-switcher
git pull
```

## 卸载

扩展面板里删除，或移除 `public/scripts/extensions/third-party/tauritavern-model-switcher`（全局安装）
/ `data/<user-handle>/extensions/tauritavern-model-switcher`（单用户安装）后重启。

## 版本

- 1.1.0 — 当前版本，见 `manifest.json`

## 许可

未指定。如需开源请自行添加 `LICENSE`。
