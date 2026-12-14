"use client";

import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { errorMessage } from "@/lib/validation";

type Codes = components["schemas"]["EquipmentMaterialCodes"];

/** The organization's SAP material codes that fit this equipment line: those of its SPE material group (else of its
 *  equipment category), best fit first, each saying why it fits (capacity, pressure or power in the code's range,
 *  same material). */
export function SapCodesPanel({ equipmentId }: { equipmentId: string }) {
  const codes = useQuery({
    queryKey: ["equipment", equipmentId, "material-codes"],
    queryFn: () => api<Codes>(`/equipment/${equipmentId}/material-codes?limit=8`),
  });
  const data = codes.data;
  if (data && data.basis === "none") return null;
  const best = data?.items.filter((c) => c.score > 0) ?? [];
  const fitted = best.length > 0;
  const shown = fitted ? best : (data?.items ?? []);
  const group = data?.material_group;

  return (
    <Card>
      <CardHeader>
        <CardTitle>SAP material codes</CardTitle>
        <CardDescription>
          {data
            ? data.total === 0
              ? "No SAP material codes on record for this kind of equipment."
              : `${data.total.toLocaleString()} code${data.total === 1 ? "" : "s"} in ${
                  data.basis === "group" ? "its SPE material group" : "its equipment category"
                }${group ? ` ${group}${data.material_group_name && data.material_group_name !== group ? ` - ${data.material_group_name}` : ""}` : ""}. ${
                  fitted
                    ? "Best fits first, by this line's capacity, pressure, power and material."
                    : "This line has no capacity, pressure or power on record to compare, so they are listed by code."
                }`
            : "Codes from your SAP material master that fit this line."}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {codes.isPending && <Skeleton className="h-32" />}
        {codes.isError && <p className="text-sm text-destructive">{errorMessage(codes.error)}</p>}
        {data && shown.length > 0 && (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[40rem] text-sm">
              <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="p-2">Code</th>
                  <th className="p-2">Short text</th>
                  <th className="p-2">Why it fits</th>
                  <th className="p-2">UoM</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c, i) => (
                  <tr key={c.id} className="border-t align-top">
                    <td className="p-2 font-mono text-xs whitespace-nowrap">
                      <Link href={`/material-codes?q=${encodeURIComponent(c.code)}`} className="hover:underline">
                        {c.code}
                      </Link>
                      {fitted && i === 0 && (
                        <Badge variant="secondary" className="ml-1.5">
                          Best fit
                        </Badge>
                      )}
                    </td>
                    <td className="p-2">
                      <div>{c.short_text || "—"}</div>
                      {c.description && c.description !== c.short_text && (
                        <div className="line-clamp-1 text-xs text-muted-foreground">{c.description}</div>
                      )}
                    </td>
                    <td className="p-2 text-xs text-muted-foreground">{c.reasons.length ? c.reasons.join("; ") : "—"}</td>
                    <td className="p-2 text-xs">{c.uom || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > shown.length && (
          <Link
            href={`/material-codes${group ? `?group=${encodeURIComponent(group)}` : ""}`}
            className="inline-flex items-center gap-1 justify-self-start text-sm text-primary hover:underline"
          >
            See all {data.total.toLocaleString()} codes{group ? ` in ${group}` : ""} <ExternalLink className="size-3.5" />
          </Link>
        )}
        <p className="text-xs text-muted-foreground">Suggestions from your SAP material master; confirm the exact code before raising a requisition.</p>
      </CardContent>
    </Card>
  );
}
