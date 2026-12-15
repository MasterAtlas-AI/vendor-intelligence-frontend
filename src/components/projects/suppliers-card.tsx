"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Pager } from "@/components/pager";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { ProjectSupplier } from "@/lib/api/types";
import { countryName } from "@/lib/vendors";

/** Who supplied the project's equipment: every vendor and manufacturer on its equipment list, the biggest first,
 *  each opening to the equipment it supplied. Built from the MEL, not from the evaluation shortlist above. */
const PAGE_SIZE = 25;

export function SuppliersCard({ projectId }: { projectId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["project-suppliers", projectId],
    queryFn: () => api<ProjectSupplier[]>(`/projects/${projectId}/suppliers`),
  });
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.names_on_list.some((n) => n.toLowerCase().includes(q)) ||
        s.categories.some((c) => c.toLowerCase().includes(q)) ||
        s.equipment.some((e) => e.name.toLowerCase().includes(q) || e.tag.toLowerCase().includes(q)),
    );
  }, [data, filter]);
  const linked = (data ?? []).filter((s) => s.vendor_id).length;
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (!isLoading && !data?.length) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Suppliers on the equipment list{data ? ` (${data.length})` : ""}</CardTitle>
        <CardDescription>
          Vendors and manufacturers named on this project&apos;s MEL, with the equipment each supplied.
          {data ? ` ${linked} are linked to a vendor record; the rest are shown as the MEL writes them.` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Input placeholder="Filter by supplier, equipment or tag…" value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }} aria-label="Filter suppliers" />
        {isLoading ? (
          <Skeleton className="h-40" />
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="w-8 p-2" />
                  <th className="p-2">Supplier</th>
                  <th className="p-2">Role</th>
                  <th className="p-2">Equipment</th>
                  <th className="p-2 text-right">Lines</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => {
                  const key = s.vendor_id ?? `name:${s.name}`;
                  const isOpen = open === key;
                  return (
                    <SupplierRow key={key} supplier={s} open={isOpen} onToggle={() => setOpen(isOpen ? null : key)} />
                  );
                })}
                {!rows.length && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-muted-foreground">
                      No supplier matches that filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={isLoading ? undefined : rows.length} onPage={setPage} />
      </CardContent>
    </Card>
  );
}

function SupplierRow({ supplier: s, open, onToggle }: { supplier: ProjectSupplier; open: boolean; onToggle: () => void }) {
  const written = s.names_on_list.filter((n) => n.toLowerCase() !== s.name.toLowerCase());
  return (
    <>
      <tr className="cursor-pointer border-t align-top hover:bg-muted/40" onClick={onToggle}>
        <td className="p-2 text-muted-foreground">{open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</td>
        <td className="p-2">
          {s.vendor_id ? (
            <Link href={`/vendors/${s.vendor_id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
              {s.name}
            </Link>
          ) : (
            <span className="font-medium">{s.name}</span>
          )}
          <div className="text-xs text-muted-foreground">
            {s.vendor_id ? (s.country ? countryName(s.country) : "") : "Not linked to a vendor record"}
            {written.length ? ` · on the MEL as ${written.join(", ")}` : ""}
          </div>
        </td>
        <td className="p-2">
          <div className="flex flex-wrap gap-1">
            {s.roles.map((r) => (
              <Badge key={r} variant="outline" className="capitalize">
                {r}
              </Badge>
            ))}
          </div>
        </td>
        <td className="p-2 text-xs text-muted-foreground">{s.categories.join(" · ") || "—"}</td>
        <td className="p-2 text-right tabular-nums">{s.lines}</td>
      </tr>
      {open && (
        <tr className="bg-muted/20">
          <td />
          <td colSpan={4} className="p-2">
            <ul className="grid gap-1 text-xs">
              {s.equipment.map((e) => (
                <li key={e.id} className="flex gap-2">
                  <Link href={`/equipment/${e.id}`} className="min-w-24 font-mono text-muted-foreground hover:underline">
                    {e.tag || "no tag"}
                  </Link>
                  <span>
                    {e.name}
                    {e.quantity > 1 ? ` × ${e.quantity}` : ""}
                    {e.category_name ? <span className="text-muted-foreground"> · {e.category_name}</span> : null}
                  </span>
                </li>
              ))}
              {s.lines > s.equipment.length && <li className="text-muted-foreground">…and {s.lines - s.equipment.length} more in the Equipment tab</li>}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
}
