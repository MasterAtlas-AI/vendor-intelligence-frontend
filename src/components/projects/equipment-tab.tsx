"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Pager } from "@/components/pager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VerificationBadge } from "@/components/verification-badge";
import { useDebounced } from "@/hooks/use-debounced";
import { api } from "@/lib/api/client";
import type { EquipmentPage } from "@/lib/api/types";
import { errorMessage } from "@/lib/validation";

import { attributeSummary, useAttributeIndex } from "./shared";

const PAGE = 50;

/** A vendor or maker name, linked to its vendor page when it has a record. */
function Party({ id, name }: { id: string | null; name: string }) {
  if (!name) return null;
  return id ? (
    <Link href={`/vendors/${id}`} className="hover:underline">
      {name}
    </Link>
  ) : (
    <>{name}</>
  );
}

/** The project's recorded equipment lines (approved MEL rows and manual records). */
export function ProjectEquipment({ projectId }: { projectId: string }) {
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim(), 300);
  const [offset, setOffset] = useState(0);
  const index = useAttributeIndex();
  const page = useQuery({
    queryKey: ["equipment", "project", projectId, term, offset],
    queryFn: ({ signal }) =>
      api<EquipmentPage>("/equipment/search", { method: "POST", body: { q: term, project_ids: [projectId], limit: PAGE, offset }, signal }),
    placeholderData: keepPreviousData,
  });
  const rows = page.data?.items ?? [];
  const total = page.data?.total;
  const pageNo = Math.floor(offset / PAGE) + 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Equipment</CardTitle>
        <CardDescription>Equipment lines recorded for this project, from its approved MEL rows and manual records.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Filter equipment"
            placeholder="Filter by tag, description, vendor…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOffset(0);
            }}
            className="max-w-sm"
          />
          {total !== undefined && (
            <span className="ml-auto text-sm text-muted-foreground tabular-nums">
              {total.toLocaleString()} {term ? "matching " : ""}equipment line{total === 1 ? "" : "s"}
            </span>
          )}
        </div>
        <div className="relative rounded-lg border" aria-busy={page.isFetching}>
          {page.isFetching && !page.isPending && (
            // A search or page change: the rows shown are the previous ones until the new ones arrive.
            <div className="absolute inset-0 z-10 flex items-start justify-center bg-background/50 pt-16" role="status" aria-label="Loading">
              <div className="flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm shadow-md">
                <Loader2 className="size-4 animate-spin" /> Loading…
              </div>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Vendor / maker</TableHead>
                <TableHead>Key attributes</TableHead>
                <TableHead>Verification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {page.isPending && (
                <>
                  <TableRow>
                    <TableCell colSpan={6} className="p-6">
                      <div role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="size-5 animate-spin text-primary" /> Loading equipment…
                      </div>
                    </TableCell>
                  </TableRow>
                  {Array.from({ length: 6 }, (_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-5" />
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              )}
              {page.isError && (
                <TableRow>
                  <TableCell colSpan={6} className="whitespace-normal text-destructive">
                    {errorMessage(page.error)}
                  </TableCell>
                </TableRow>
              )}
              {page.isSuccess && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-6 text-center whitespace-normal text-muted-foreground">
                    {term ? "No equipment matches." : "No equipment recorded yet. Import the project's MEL to add its equipment lines."}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-xs">
                    <Link href={`/equipment/${e.id}`} className="hover:underline">
                      {e.tag || "—"}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-56 whitespace-normal">
                    <Link href={`/equipment/${e.id}`} className="font-medium hover:underline">
                      {e.name || "—"}
                    </Link>
                    {(e.service || e.quantity > 1) && (
                      <div className="text-xs text-muted-foreground">{[e.service, e.quantity > 1 && `× ${e.quantity}`].filter(Boolean).join(" · ")}</div>
                    )}
                  </TableCell>
                  <TableCell className="max-w-40 text-sm whitespace-normal">{e.category_name ?? "—"}</TableCell>
                  <TableCell className="max-w-40 text-sm whitespace-normal">
                    <Party id={e.vendor_id} name={e.vendor_name} />
                    {e.manufacturer_name && e.manufacturer_name !== e.vendor_name && (
                      <div className="text-xs text-muted-foreground">
                        {e.vendor_name ? "Made by " : "Maker: "}
                        <Party id={e.manufacturer_id} name={e.manufacturer_name} />
                      </div>
                    )}
                    {!e.vendor_name && !e.manufacturer_name && "—"}
                  </TableCell>
                  <TableCell className="max-w-64 text-xs whitespace-normal text-muted-foreground">{attributeSummary(e.attributes, index) || "—"}</TableCell>
                  <TableCell>
                    <VerificationBadge value={e.verification} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Pager page={pageNo} pageSize={PAGE} total={total} onPage={(p) => setOffset((p - 1) * PAGE)} loading={page.isFetching} />
      </CardContent>
    </Card>
  );
}
