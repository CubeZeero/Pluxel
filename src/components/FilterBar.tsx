import { useT } from "../lib/i18n";
import { KIND_I18N, KIND_LABELS, KIND_ORDER, type PackageKind } from "../types";
import type { PackageFilter } from "../lib/packageGroups";

interface Props {
  counts: Partial<Record<PackageKind, number>>;
  active: PackageFilter;
  total: number;
  bundledCount: number;
  onChange: (filter: PackageFilter) => void;
}

export function FilterBar({ counts, active, total, bundledCount, onChange }: Props) {
  const t = useT();
  if (!total) return null;
  const toggleKind = (kind: PackageKind) => {
    const next = new Set(active === "bundled" ? [] : active);
    if (next.has(kind)) next.delete(kind);
    else next.add(kind);
    onChange(next);
  };
  const kinds = KIND_ORDER.filter((k) => counts[k]);

  return (
    <div className="filter-bar">
      <button
        className={`filter-chip${active !== "bundled" && active.size === 0 ? " active" : ""}`}
        onClick={() => onChange(new Set())}
      >
        {t("filter.all")} <span className="filter-count">{total}</span>
      </button>
      {kinds.map((k) => (
        <button
          key={k}
          className={`filter-chip kind-${k}${active !== "bundled" && active.has(k) ? " active" : ""}`}
          onClick={() => toggleKind(k)}
          title={KIND_LABELS[k]}
        >
          <span className="filter-dot" />
          {t(KIND_I18N[k])} <span className="filter-count">{counts[k]}</span>
        </button>
      ))}
      {bundledCount > 0 && (
        <button
          className={`filter-chip bundled-chip${active === "bundled" ? " active" : ""}`}
          onClick={() => onChange("bundled")}
        >
          <i className="bi bi-collection" /> {t("filter.bundled")}{" "}
          <span className="filter-count">{bundledCount}</span>
        </button>
      )}
    </div>
  );
}
