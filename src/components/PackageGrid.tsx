import type { Package } from "../types";
import { useT } from "../lib/i18n";
import { PackageCard } from "./PackageCard";
import { PackageRow } from "./PackageRow";
import { BundleCard } from "./BundleCard";
import type { PackageGroup } from "../lib/packageGroups";

interface Props {
  groups: PackageGroup[];
  onOpenGroup: (id: string) => void;
  packages: Package[];
  selectedId: string | null;
  totalCount: number;
  viewMode: "grid" | "list";
  selectMode: boolean;
  checkedIds: Set<string>;
  onSelect: (id: string) => void;
  onCheck: (id: string) => void;
  onContext: (pkg: Package, x: number, y: number) => void;
}

export function PackageGrid({
  groups,
  onOpenGroup,
  packages,
  selectedId,
  totalCount,
  viewMode,
  selectMode,
  checkedIds,
  onSelect,
  onCheck,
  onContext,
}: Props) {
  const t = useT();

  if (totalCount === 0) {
    return (
      <div className="grid empty">
        <div className="empty-state">
          <div className="empty-mark">◆</div>
          <h2>{t("empty.title")}</h2>
          <p>{t("empty.body")}</p>
        </div>
      </div>
    );
  }

  if (!groups.length && !packages.length) {
    return (
      <div className="grid empty">
        <div className="empty-state">
          <p>{t("empty.noMatch")}</p>
        </div>
      </div>
    );
  }

  const Item = viewMode === "list" ? PackageRow : PackageCard;
  return (
    <div className={viewMode === "list" ? "list-view" : "grid"}>
      {groups.map(({ bundle, members }) => (
        <BundleCard
          key={`group-${bundle.id}`}
          bundle={bundle}
          memberCount={members.length}
          groupView={viewMode}
          selected={false}
          onSelect={onOpenGroup}
        />
      ))}
      {packages.map((p) => (
        <Item
          key={p.id}
          pkg={p}
          selected={p.id === selectedId}
          selectMode={selectMode}
          checked={checkedIds.has(p.id)}
          onSelect={onSelect}
          onCheck={onCheck}
          onContext={onContext}
        />
      ))}
    </div>
  );
}
