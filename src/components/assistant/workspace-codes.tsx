"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { CodeMatch } from "@/lib/api/types";

import { Panel } from "./workspace-shared";

/** The organization's SAP codes an answer found, laid out like the Material codes page: code, short text, group,
 *  specification, equipment category and unit, with the long text under the short one. */
export function CodesPanel({ codes }: { codes: CodeMatch[] }) {
  if (!codes.length) return null;
  return (
    <Panel
      title={`SAP codes from your material master (${codes.length})`}
      actions={
        <Link href="/material-codes" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          Material codes <ExternalLink className="size-3.5" />
        </Link>
      }
    >
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 p-2" />
              <th className="p-2">Code</th>
              <th className="p-2">Short text</th>
              <th className="p-2">Material group</th>
              <th className="p-2">Specification</th>
              <th className="p-2">Equipment category</th>
              <th className="p-2">UoM</th>
            </tr>
          </thead>
          <tbody>
            {codes.map((c, i) => (
              <tr key={c.ref} className={`border-t align-top ${i === 0 ? "bg-primary/5" : ""}`}>
                <td className="p-2">
                  <span className="rounded bg-violet-500/15 px-1 text-xs font-medium text-violet-800 dark:text-violet-300">{c.ref}</span>
                </td>
                <td className="p-2 font-mono text-xs whitespace-nowrap">
                  <Link href={`/material-codes?q=${encodeURIComponent(c.code)}`} className="hover:underline">
                    {c.code}
                  </Link>
                  {c.kind === "service" && (
                    <Badge variant="outline" className="ml-1.5">
                      Service
                    </Badge>
                  )}
                </td>
                <td className="p-2">
                  <div>{c.short_text || "—"}</div>
                  {c.description && c.description !== c.short_text && <div className="line-clamp-2 text-xs text-muted-foreground">{c.description}</div>}
                </td>
                <td className="p-2">
                  <div className="font-medium">{c.material_group || "—"}</div>
                  <div className="text-xs text-muted-foreground">
                    {[c.material_group_name !== c.material_group ? c.material_group_name : "", c.discipline].filter(Boolean).join(" · ")}
                  </div>
                </td>
                <td className="p-2 text-xs text-muted-foreground">{c.specification || "—"}</td>
                <td className="p-2 text-xs">{c.category_name ?? <span className="text-muted-foreground">—</span>}</td>
                <td className="p-2 text-xs">{c.uom || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">From your organization&apos;s SAP material master; confirm the exact code before raising a requisition.</p>
    </Panel>
  );
}
