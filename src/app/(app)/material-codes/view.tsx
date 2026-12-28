"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { Loading } from "@/components/loading";
import { FilterSelect } from "@/components/filter-select";
import { NoAccess, PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDebounced } from "@/hooks/use-debounced";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { P, useCan } from "@/lib/auth/permissions";
import { useAuth } from "@/lib/auth/store";
import { errorMessage } from "@/lib/validation";

type Code = components["schemas"]["MaterialCodeRead"];
type Page = components["schemas"]["MaterialCodePage"];
type Summary = components["schemas"]["MaterialSummary"];

const PAGE_SIZE = 50;
const ATTRIBUTE_LABELS: Record<string, string> = {
  type: "Type",
  item_group: "Item group",
  system: "System",
  valve_type: "Valve type",
  moc: "Material",
  moc_wetted: "Material (wetted parts)",
  moc_internals: "Material (internals)",
  size: "Size",
  actuator: "Actuator",
  rating: "Pressure rating",
  end_connection: "End connection",
  area_classification: "Area classification",
  valuation_class: "SAP valuation class",
  hsn_code: "HSN code",
  ean_category: "EAN category",
};
const SPEC_KEYS = ["moc_wetted", "moc", "size", "rating", "end_connection", "area_classification"];

/** The organization's own SAP material and service codes (for SPE: loaded from its material templates, code builders
 *  and service code list). Search by code, or by its beginning ("INEBSW" lists every BS&W analyzer), or by words. */
export default function MaterialCodesPage() {
  const canRead = useCan(P.EQUIPMENT_READ);
  const actAs = useAuth((s) => s.actAs);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const qParam = params.get("q") ?? "";
  const discipline = params.get("discipline") ?? "";
  const group = params.get("group") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(qParam);
  const q = useDebounced(search.trim(), 350);
  const [open, setOpen] = useState<Code | null>(null);

  // One URL update per change; any filter change goes back to the first page.
  const update = (next: Record<string, string>) => {
    const query = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(next)) {
      if (v) query.set(k, v);
      else query.delete(k);
    }
    if (!("page" in next)) query.delete("page");
    router.replace(query.toString() ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  useEffect(() => {
    if (q !== qParam) update({ q });
    // Only the typed words drive this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const summary = useQuery({
    queryKey: ["material-codes", "summary", actAs?.id],
    queryFn: () => api<Summary>("/material-codes/summary"),
    enabled: canRead,
    staleTime: 5 * 60_000,
  });
  const results = useQuery({
    queryKey: ["material-codes", actAs?.id, qParam, discipline, group, page],
    queryFn: () => {
      const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) });
      if (qParam) query.set("q", qParam);
      if (discipline) query.set("discipline", discipline);
      if (group) query.set("group", group);
      return api<Page>(`/material-codes?${query}`);
    },
    enabled: canRead,
    placeholderData: (prev) => prev,
  });

  const disciplines = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of summary.data?.groups ?? []) counts.set(g.discipline, (counts.get(g.discipline) ?? 0) + g.count);
    return [...counts].map(([value, n]) => ({ value, label: `${value} (${n.toLocaleString()})` }));
  }, [summary.data]);
  const groups = useMemo(
    () =>
      (summary.data?.groups ?? [])
        .filter((g) => !discipline || g.discipline === discipline)
        .map((g) => ({
          value: g.material_group,
          label: `${g.material_group}${g.material_group_name && g.material_group_name !== g.material_group ? ` - ${g.material_group_name}` : ""} (${g.count.toLocaleString()})`,
        })),
    [summary.data, discipline],
  );

  if (!canRead) return <NoAccess what="material codes" />;
  const data = results.data;

  return (
    <>
      <PageHeader
        title="Material codes"
        description={`Your organization's SAP material and service codes${summary.data ? ` (${summary.data.total.toLocaleString()})` : ""}, each with its material group and its equipment or service category. Search by code, the start of a code, or words.`}
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder='e.g. INEBSW213161A, "INEU", ultrasonic 12" 1500#'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search material codes"
          />
        </div>
        <FilterSelect label="Discipline" anyLabel="Any discipline" value={discipline} onChange={(v) => update({ discipline: v, group: "" })} options={disciplines} className="w-56" />
        <FilterSelect label="Material group" anyLabel="Any material group" value={group} onChange={(v) => update({ group: v })} options={groups} className="w-72" />
      </div>

      {results.isError && <p className="text-sm text-destructive">{errorMessage(results.error)}</p>}
      {results.isPending ? (
        <Loading />
      ) : data && data.total === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          {summary.data?.total ? "No codes match." : "No material codes have been loaded for your organization yet."}
        </div>
      ) : (
        data && (
          <>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[56rem] text-sm">
                <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="p-2">Code</th>
                    <th className="p-2">Short text</th>
                    <th className="p-2">Material group</th>
                    <th className="p-2">Specification</th>
                    <th className="p-2">Equipment / service category</th>
                    <th className="p-2">UoM</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => (
                    <tr key={c.id} className="cursor-pointer border-t align-top hover:bg-muted/40" onClick={() => setOpen(c)}>
                      <td className="p-2 font-mono text-xs whitespace-nowrap">
                        {c.code}
                        {c.kind === "service" && (
                          <Badge variant="outline" className="ml-1.5">
                            Service
                          </Badge>
                        )}
                      </td>
                      <td className="p-2">
                        <div>{c.short_text || "—"}</div>
                        {c.description && <div className="line-clamp-1 text-xs text-muted-foreground">{c.description}</div>}
                      </td>
                      <td className="p-2">
                        <div className="font-medium">{c.material_group || "—"}</div>
                        <div className="text-xs text-muted-foreground">
                          {[c.material_group_name !== c.material_group ? c.material_group_name : "", c.discipline].filter(Boolean).join(" · ")}
                        </div>
                      </td>
                      <td className="p-2 text-xs text-muted-foreground">
                        {SPEC_KEYS.map((k) => c.attributes[k])
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </td>
                      <td className="p-2 text-xs">
                        {c.kind === "service" ? (
                          c.service_category_name ? (
                            <span title="Service category">{c.service_category_name}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )
                        ) : (
                          c.category_name ?? <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="p-2 text-xs">{c.uom || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} pageSize={PAGE_SIZE} total={data.total} loading={results.isFetching} onPage={(p) => update({ page: p > 1 ? String(p) : "" })} />
          </>
        )
      )}

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="sm:max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">{open.code}</DialogTitle>
                <DialogDescription>{open.short_text}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
                {(
                  [
                    ["Kind", open.kind === "service" ? "Service" : "Material"],
                    ["Discipline", open.discipline],
                    ["Item", open.item],
                    ["Material group", [open.material_group, open.material_group_name !== open.material_group ? open.material_group_name : ""].filter(Boolean).join(" - ")],
                    ["Equipment category", open.category_name ?? ""],
                    ["Service category", open.service_category_name ?? ""],
                    ["SAP type", open.sap_type],
                    ["Unit of measure", open.uom],
                    ["Long text", open.description],
                    ...Object.entries(open.attributes).map(([k, v]) => [ATTRIBUTE_LABELS[k] ?? k, String(v)]),
                    ["Source", `${open.source_file}${open.source_row ? `, row ${open.source_row}` : ""}`],
                  ] as [string, string][]
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
