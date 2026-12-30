<div align="center">
  <img src="icon/icons_app.png" width="128" alt="Pluxel" />
  <h1>Pluxel</h1>
  <p>
    <b>After Effects のスクリプト・プラグインを、ためて・並べて・入れる。</b><br>
    保管庫兼インストーラー — macOS / Windows 対応のデスクトップアプリ
  </p>
  <p><b>日本語</b> ・ <a href="README.en.md">English</a></p>
</div>

---

Pluxel は、After Effects の **スクリプト・エフェクトプラグイン・拡張機能をひとつのライブラリにまとめて保管し、ワンクリックでインストール**できるデスクトップアプリです。バージョンごとに散らばりがちなスクリプトやプラグインを一元管理し、インストール先の記録・更新・アンインストールまで行えます。

## 特長

- **保管** — スクリプト・プラグイン・拡張をドラッグ&ドロップでライブラリに登録
- **自動インストール** — インストール済みの After Effects を自動検出し、種類に応じた正しいフォルダへ配置
- **付随ファイルもまとめて** — `.jsx` に付く `.ffx` プリセットやパネル用画像フォルダなどを同梱して一括インストール
- **更新 / アンインストール** — インストール先を記録し、後から再インストール(更新)や削除が可能
- **複数まとめてインストール** — 選択した複数のアイテムを一度の操作でインストール(管理者権限も 1 回で完結)
- **macOS の Touch ID 認証** — ヘルパーを設定すると、初回認証後はアプリ終了・手動ロックまで再認証なしで管理者操作が可能
- **わかりやすい一覧** — バナー画像・作者・バージョン・タグで aescripts 風に整理
- **バックアップ** — ライブラリ全体を 1 つのパッケージファイル (`.ppf`) に書き出し / 復元

## 対応ファイル形式

| 種類 | 拡張子 | インストール先 |
| --- | --- | --- |
| スクリプト | `.jsx` / `.js` / `.jsxbin` | Scripts |
| ScriptUI パネル | `.jsx` / `.jsxbin` | Scripts › ScriptUI Panels |
| エフェクトプラグイン | `.plugin` / `.aex` | Plug-ins |
| AEGP | `.plugin` / `.aex` | MediaCore |
| CEP 拡張 | `.zxp` | AEGP | `.plugin` / `.aex` | MediaCore |
| CEP Extensions |
| インストーラー | `.pkg` / `.exe` / `.msi` | 実行(個別) |

## ダウンロード

[**Releases**](../../releases) ページから、お使いのプラットフォーム向けインストーラーを取得してください。

| プラットフォーム | ファイル |
| --- | --- |
| macOS (Apple Silicon) | `Pluxel_x.y.z_aarch64.dmg` |
| Windows (x64) | `Pluxel_x.y.z_x64-setup.exe`(または `.msi`) |

## 使い方

1. スクリプトやプラグインのファイル / フォルダを **ウィンドウにドラッグ&ドロップ**(またはツールバーの **追加**)で登録します。
2. 一覧から項目を選び、詳細パネルでインストール先を確認します。AEGP はインストール種別を **AEGP** にすると、共有の MediaCore に配置されます。
3. **インストール** を押すと、種類に応じた正しいフォルダへ配置されます。
4. あとから **更新**(最新ファイルで再インストール)や **アンインストール** が行えます。

> **バックアップ:** 設定ウィンドウからライブラリ全体を `.ppf` ファイルに書き出し、別の環境で読み込んで復元できます。

## 開発

Tauri v2(Rust)+ React / TypeScript で構築しています。

```bash
npm ci
npm run tauri dev      # 開発起動
npm run build          # フロントエンドの型チェックとビルド
```

macOS の配布用ビルドは [SIGNING.md](SIGNING.md) を参照してください。Windows は更新用の署名鍵を設定し、`npm run tauri build` でインストーラーを生成します。

### テスト

```bash
cd src-tauri && cargo test --lib   # コアロジック (import → export → install) の検証
```

## ライセンス

Copyright (C) 2026 cubezeero

本ソフトウェアは **[GNU General Public License v3.0](LICENSE) 以降**(GPL-3.0-or-later)のもとで公開されています。

主要な使用ライブラリとそのライセンスは、アプリ内の **About** 画面に一覧を掲載しています。
