import { useEffect, useMemo, useState } from "react";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { listen } from "@tauri-apps/api/event";
import { useLibrary } from "./lib/useLibrary";
import { useT } from "./lib/i18n";
import type { AeInstallation, Package } from "./types";
import { groupPackages, matchesPackage, type PackageFilter } from "./lib/packageGroups";
import { Toolbar } from "./components/Toolbar";
import { PackageGrid } from "./components/PackageGrid";
import { DetailPanel } from "./components/DetailPanel";
import { Toast } from "./components/Toast";
import { SettingsModal } from "./components/SettingsModal";
import { AboutModal } from "./components/AboutModal";
import { DropOverlay } from "./components/DropOverlay";
import { ContextMenu } from "./components/ContextMenu";
import { FilterBar } from "./components/FilterBar";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { AdminUnlockModal } from "./components/AdminUnlockModal";
import { InstallTargetModal } from "./components/InstallTargetModal";
import { SelectFooter } from "./components/SelectFooter";
import { BundleList } from "./components/BundleList";
import { BundleDetail } from "./components/BundleDetail";
import { UpdateModal } from "./components/UpdateModal";
import { useUpdater } from "./lib/useUpdater";
import { ImportPreviewModal, IntegrityModal, HistoryModal, RevisionsModal, ConflictModal } from "./components/MaintenanceModals";
import "./App.css";

export default function App() {
  const lib = useLibrary();
  const t = useT();
  const updater = useUpdater();

  // View-only UI state.
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PackageFilter>(new Set());
  const [opened, setOpened] = useState<{ id: string; query: string } | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">(
    () => (localStorage.getItem("pluxel.view") as "grid" | "list") || "grid",
  );
  const [mode, setMode] = useState<"packages" | "bundles">("packages");
  const [selectMode, setSelectMode] = useState(false);
  const [bundleSel, setBundleSel] = useState<Set<string>>(new Set());
  const [installTargetOpen, setInstallTargetOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; pkg: Package } | null>(null);

  useEffect(() => localStorage.setItem("pluxel.view", viewMode), [viewMode]);

  // Suppress the WebView's native right-click menu (Reload, etc.), except in
  // text fields where copy/paste is useful.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      e.preventDefault();
    };
    document.addEventListener("contextmenu", handler);
    return () => document.removeEventListener("contextmenu", handler);
  }, []);

  // Native drag & drop of files onto the window.
  const { importDropped } = lib;
  useEffect(() => {
    const unlisten = getCurrentWebview().onDragDropEvent((event) => {
      const p = event.payload;
      if (p.type === "enter" || p.type === "over") setDragging(true);
      else if (p.type === "leave") setDragging(false);
      else if (p.type === "drop") {
        setDragging(false);
        if (p.paths?.length) importDropped(p.paths);
      }
    });
    return () => {
      unlisten.then((f) => f());
    };
  }, [importDropped]);

  // Native menu (File / Edit) actions.
  const { importPackageZip, importFiles } = lib;
  useEffect(() => {
    const unlisten = listen<string>("menu-action", (e) => {
      switch (e.payload) {
        case "import_package":
          importPackageZip();
          break;
        case "import_assets":
          importFiles();
          break;
        case "toggle_select":
          setMode("packages");
          setSelectMode((s) => !s);
          setBundleSel(new Set());
          break;
      }
    });
    return () => {
      unlisten.then((f) => f());
    };
  }, [importPackageZip, importFiles]);

  const { standalone, groups, counts } = useMemo(
    () => groupPackages(lib.packages, lib.bundles),
    [lib.packages, lib.bundles],
  );
  const current = groups.find((g) => g.bundle.id === opened?.id);
  const activeQuery = current && opened ? opened.query : query;
  // A deletion or edit can remove the last member while the group is open.
  useEffect(() => {
    if (opened && !current) setOpened(null);
    if (filter === "bundled") {
      if (!groups.length) setFilter(new Set());
    } else if ([...filter].some((k) => !counts[k])) {
      setFilter(new Set([...filter].filter((k) => counts[k])));
    }
  }, [opened, current, filter, groups, counts]);

  const search = activeQuery.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (current) return current.members.filter((p) => matchesPackage(p, search));
    if (filter === "bundled") return [];
    return standalone.filter((p) => (!filter.size || filter.has(p.kind)) && matchesPackage(p, search));
  }, [current, standalone, filter, search]);
  const visibleGroups = useMemo(() => {
    if (current || (filter !== "bundled" && filter.size)) return [];
    return groups.filter(({ bundle, members }) =>
      !search || [bundle.name, bundle.author, bundle.description, bundle.homepage].some(
        (field) => field.toLowerCase().includes(search),
      ) || members.some((p) => matchesPackage(p, search)),
    );
  }, [current, groups, filter, search]);

  // Install the checked packages into one AE target, then exit select mode.
  const runInstallSelected = async (ae: AeInstallation) => {
    setInstallTargetOpen(false);
    if (await lib.installSelected([...bundleSel], ae)) {
      setSelectMode(false);
      setBundleSel(new Set());
    }
  };

  return (
    <div className="app">
      <Toolbar
        query={activeQuery}
        onQuery={(value) => {
          if (current) setOpened({ id: current.bundle.id, query: value });
          else setQuery(value);
        }}
        busy={lib.busy}
        onImportPackage={lib.importPackageZip}
        onImportFiles={lib.importFiles}
        onOpenSettings={() => setShowSettings(true)}
        onOpenAbout={() => setShowAbout(true)}
        viewMode={viewMode}
        onViewMode={setViewMode}
        mode={mode}
        onMode={(m) => {
          setMode(m);
          setOpened(null);
          setSelectMode(false);
          setBundleSel(new Set());
        }}
        selectMode={selectMode}
        onToggleSelect={() => {
          setSelectMode((s) => !s);
          setBundleSel(new Set());
        }}
      />

      {mode === "packages" ? (
        <div className="body">
          <div className="library-pane">
            {current ? (
              <div className="filter-bar group-heading">
                <button className="filter-chip" onClick={() => {
                  setOpened(null);
                  lib.select(null);
                }}>
                  <i className="bi bi-chevron-left" /> {t("bundle.back")}
                </button>
                <strong>{current.bundle.name || t("bundle.untitled")}</strong>
                <span>{t("bundle.count", { count: current.members.length })}</span>
              </div>
            ) : (
              <FilterBar
                counts={counts}
                active={filter}
                total={standalone.length + groups.length}
                bundledCount={groups.length}
                onChange={setFilter}
              />
            )}
            <PackageGrid
              key={current?.bundle.id ?? "root"}
              groups={visibleGroups}
              onOpenGroup={(id) => {
                setOpened({ id, query: "" });
                lib.select(null);
              }}
              packages={filtered}
              selectedId={lib.selectedId}
              onSelect={lib.select}
              onContext={(pkg, x, y) => {
                lib.select(pkg.id);
                setMenu({ x, y, pkg });
              }}
              totalCount={lib.packages.length}
              viewMode={viewMode}
              selectMode={selectMode}
              checkedIds={bundleSel}
              onCheck={(id) =>
                setBundleSel((prev) => {
                  const next = new Set(prev);
                  next.has(id) ? next.delete(id) : next.add(id);
                  return next;
                })
              }
            />
            {selectMode && (
              <SelectFooter
                count={bundleSel.size}
                busy={lib.busy}
                canInstall={lib.aeInstalls.length > 0}
                bundles={lib.bundles}
                onClear={() => setBundleSel(new Set())}
                onInstall={() => {
                  if (lib.aeInstalls.length === 1) runInstallSelected(lib.aeInstalls[0]);
                  else setInstallTargetOpen(true);
                }}
                onCreate={(name) => lib.createBundle(name, [...bundleSel])}
                onAdd={(id) => lib.addToBundle(id, [...bundleSel])}
                onBundled={() => {
                  setMode("bundles");
                  setOpened(null);
                  setSelectMode(false);
                  setBundleSel(new Set());
                }}
              />
            )}
          </div>

          <DetailPanel
            onCheckIntegrity={lib.checkIntegrity}
            onShowRevisions={lib.showRevisions}
            key={lib.selected?.id ?? "none"}
            pkg={lib.selected}
            aeInstalls={lib.aeInstalls}
            busy={lib.busy}
            onInstall={lib.install}
            onInstallAll={lib.installAll}
            onUninstall={lib.uninstall}
            onSaveManifest={lib.saveManifest}
            bannerActions={lib.banners.package}
            onAddFiles={lib.addFiles}
            onAddFolder={lib.addFolder}
            onReplaceFiles={lib.replaceFiles}
            onRemoveFile={lib.removeFile}
            onExportPackage={lib.exportPackage}
            onRunInstaller={lib.runInstaller}
            onDelete={lib.remove}
          />
        </div>
      ) : (
        <div className="body">
          <BundleList
            bundles={lib.bundles.filter((bundle) => !query.trim() || [bundle.name, bundle.author, bundle.description, bundle.homepage].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())))}
            totalCount={lib.bundles.length}
            selectedId={lib.selectedBundleId}
            busy={lib.busy}
            viewMode={viewMode}
            onSelect={lib.selectBundle}
            onCreate={() => lib.createBundle(t("bundle.untitled"))}
          />
          <BundleDetail
            key={lib.selectedBundle?.id ?? "none"}
            bundle={lib.selectedBundle}
            packages={lib.packages}
            aeInstalls={lib.aeInstalls}
            busy={lib.busy}
            onSave={lib.saveBundle}
            onInstall={lib.installBundle}
            onExport={lib.exportBundle}
            onDelete={lib.removeBundle}
            bannerActions={lib.banners.bundle}
          />
        </div>
      )}

      {showSettings && (
        <SettingsModal
          onCheckIntegrity={() => { setShowSettings(false); lib.checkIntegrity(); }}
          onShowHistory={() => { setShowSettings(false); lib.showHistory(); }}
          busy={lib.busy}
          packageCount={lib.packages.length}
          aeInstalls={lib.aeInstalls}
          onExportZip={lib.exportLibraryZip}
          onDetectAe={lib.detectAe}
          autoUpdate={updater.enabled}
          onToggleAutoUpdate={updater.setEnabled}
          onCheckUpdate={updater.checkNow}
          checkingUpdate={updater.phase === "checking"}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}

      <UpdateModal
        phase={updater.phase}
        update={updater.update}
        progress={updater.progress}
        error={updater.error}
        onInstall={updater.install}
        onDismiss={updater.dismiss}
      />

      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            {
              label: t("menu.export"),
              icon: "bi-box-arrow-up",
              onClick: () => lib.exportPackage(menu.pkg),
            },
            {
              label: t("menu.delete"),
              icon: "bi-trash",
              danger: true,
              onClick: () => lib.remove(menu.pkg),
            },
          ]}
        />
      )}

      {lib.confirmState && (
        <ConfirmDialog {...lib.confirmState} onResult={lib.resolveConfirm} />
      )}

      {lib.importPreview && <ImportPreviewModal preview={lib.importPreview} busy={false} onConfirm={() => lib.resolvePreview(true)} onCancel={() => lib.resolvePreview(false)} />}
      {lib.installConflicts && <ConflictModal conflicts={lib.installConflicts} onResult={lib.resolveConflicts} />}
      {lib.integrity && <IntegrityModal entries={lib.integrity} onClose={lib.closeIntegrity} />}
      {lib.history && <HistoryModal events={lib.history} onClose={lib.closeHistory} />}
      {lib.revisionView && <RevisionsModal {...lib.revisionView} busy={lib.busy} onRestore={lib.restoreRevision} onClose={lib.closeRevisions} />}

      {lib.adminModal && (
        <AdminUnlockModal onSubmit={lib.submitAdminUnlock} onCancel={lib.cancelAdminUnlock} />
      )}

      {installTargetOpen && (
        <InstallTargetModal
          installs={lib.aeInstalls}
          count={bundleSel.size}
          onPick={runInstallSelected}
          onCancel={() => setInstallTargetOpen(false)}
        />
      )}

      <DropOverlay visible={dragging} />
      {lib.toast && <Toast toast={lib.toast} onDone={lib.dismissToast} />}
    </div>
  );
}
