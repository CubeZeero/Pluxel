import { useT } from "../lib/i18n";

export interface BannerActions {
  pick: (id: string) => void;
  paste: (id: string) => void;
  clear: (id: string) => void;
}

interface Props {
  item: { id: string; banner?: string | null };
  actions: BannerActions;
  onInfo?: () => void;
}

export function BannerButtons({ item, actions, onInfo }: Props) {
  const t = useT();
  const iconButton = (icon: string, label: string, onClick: () => void) => (
    <button className="banner-edit banner-info-btn" title={label} aria-label={label} onClick={onClick}>
      <i className={`bi bi-${icon}`} />
    </button>
  );
  return (
    <div className="banner-actions">
      <button className="banner-edit" onClick={() => actions.pick(item.id)}>
        <i className="bi bi-image" /> {t("detail.changeBanner")}
      </button>
      {iconButton("clipboard", t("detail.bannerFromClipboard"), () => actions.paste(item.id))}
      {item.banner && iconButton("trash", t("detail.removeBanner"), () => actions.clear(item.id))}
      {onInfo && iconButton("info-circle", t("detail.bannerSizeTip"), onInfo)}
    </div>
  );
}
