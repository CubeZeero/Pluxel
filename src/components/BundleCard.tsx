import { api } from "../lib/api";
import { useBanner } from "../lib/useBanner";
import { useT } from "../lib/i18n";
import type { Bundle } from "../types";

interface Props {
  bundle: Bundle;
  selected: boolean;
  groupView?: "grid" | "list";
  memberCount?: number;
  onSelect: (id: string) => void;
}

export function BundleCard({ bundle, selected, onSelect, groupView, memberCount }: Props) {
  const banner = useBanner(bundle.id, bundle.banner, bundle.updated_at, api.readBundleBanner);
  const t = useT();
  const name = bundle.name || t("bundle.untitled");
  const count = t("bundle.count", { count: memberCount ?? bundle.package_ids.length });
  const arrow = <i className="bi bi-chevron-right" aria-hidden="true" />;

  if (groupView === "list") {
    return (
      <button className="row package-group" onClick={() => onSelect(bundle.id)}>
        <span className="row-thumb">
          {banner ? <img src={banner} alt="" draggable={false} /> : <i className="bi bi-collection" />}
        </span>
        <span className="row-main">
          <span className="row-title">{name}</span>
          <span className="row-desc">{t("tab.bundles")} · {count}</span>
        </span>
        {arrow}
      </button>
    );
  }

  return (
    <button
      className={`card bundle-card${groupView ? " package-group" : ""}${selected ? " selected" : ""}`}
      onClick={() => onSelect(bundle.id)}
    >
      <div className="card-banner">
        {banner ? (
          <img src={banner} alt="" draggable={false} />
        ) : (
          <div className="card-banner-fallback">
            <span>{name}</span>
          </div>
        )}
        <span className="card-kind">
          <i className="bi bi-collection" /> {count}
        </span>
      </div>
      <div className="card-info">
        <div className="card-title">{name}</div>
        {groupView && arrow}
        <div className="card-meta">{groupView ? t("tab.bundles") : bundle.author}</div>
      </div>
    </button>
  );
}
