---
icon: material/file-plus
---

# Adding scripts & plugins

Register scripts and plugins into your Pluxel library.

## How to add

- **Drag & drop** — Drop files or folders onto the Pluxel window
- **Toolbar** — Choose **Add → Script / Plugin**

Drop a whole folder to register its contents as a single item.

## Supported file types

| Type | Extensions |
| --- | --- |
| Script | `.jsx` / `.js` / `.jsxbin` |
| ScriptUI panel | `.jsx` / `.jsxbin` |
| Effect plugin | `.plugin` / `.aex` |
| AEGP | `.plugin` / `.aex` (select the type) |
| CEP extension | `.zxp` |
| Installer | `.pkg` / `.exe` / `.msi` |

The type is detected automatically on add. If it's wrong, change the
**install type** in [Editing details](edit-details.md).

## Adding an AEGP

AEGPs are native plugins that extend menus, project operations and other application features.
They share the `.plugin` / `.aex` extensions with effects, so the extension alone cannot distinguish them.
After adding one, enter edit mode in its detail panel, select **Install type → AEGP**, and save.
A PPF with `install_as: "aegp"` is recognized as an AEGP on import.

## Bundling companion files

A `.jsx` script often ships with `.ffx` presets or image folders for its
panel. Keep these **in the same item** and they are placed together at
install time.

- To add companion files later, use **Add files / Add folder** in the detail panel.
- See [Editing details](edit-details.md) for more.

## Script vs. ScriptUI panel

Even for the same `.jsx`, After Effects distinguishes files that go in
**Scripts** from those in **ScriptUI Panels**. Pluxel manages them by type
and installs each into the correct folder.

## Preview and documentation

A preview is shown before registering files. Review the contents and confirm to import.
Add PDF manuals and other documentation through **Add files** in the detail panel after registering an item.
Documentation alone cannot be registered as an independent script or plugin.
Documentation is stored and distributed with the package, but is not installed into AE.
