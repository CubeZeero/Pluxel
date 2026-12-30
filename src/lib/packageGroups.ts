import type { Bundle, Package, PackageKind } from "../types";

export type PackageFilter = Set<PackageKind> | "bundled";
export interface PackageGroup {
  bundle: Bundle;
  members: Package[];
}

// A package may belong to several series. Keep it in each series, but never
// duplicate it at the root. Empty bundles remain in the management tab only.
export function groupPackages(packages: Package[], bundles: Bundle[]) {
  const byId = new Map(packages.map((p) => [p.id, p]));
  const bundled = new Set<string>();
  const groups: PackageGroup[] = [];
  for (const bundle of bundles) {
    const members: Package[] = [];
    for (const id of new Set(bundle.package_ids)) {
      const pkg = byId.get(id);
      if (pkg) {
        members.push(pkg);
        bundled.add(id);
      }
    }
    if (members.length) groups.push({ bundle, members });
  }
  const standalone = packages.filter((p) => !bundled.has(p.id));
  const counts: Partial<Record<PackageKind, number>> = {};
  for (const p of standalone) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
  return { standalone, groups, counts };
}

export function matchesPackage(pkg: Package, search: string) {
  const m = pkg.manifest;
  return !search || [m.name, m.author, m.description, ...m.tags].some(
    (value) => value.toLowerCase().includes(search),
  );
}
