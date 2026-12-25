"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { CursorPage, TenantAdminRead } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/store";
import { errorMessage } from "@/lib/validation";

/** For platform staff not viewing as a tenant: the organization panels (Your organization, Projects, Our history,
 *  Source documents) hold a tenant's own data, so they need a tenant. Pick one to see them on this page. */
export function ViewAsTenantCard() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const setActAs = useAuth((s) => s.setActAs);
  const tenants = useQuery({
    queryKey: ["tenants", "view-as"],
    queryFn: () => api<CursorPage<TenantAdminRead>>("/admin/tenants", { query: { limit: 25 } }),
    staleTime: 60_000,
  });
  const active = (tenants.data?.items ?? []).filter((t) => t.status === "active");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your organization</CardTitle>
        <CardDescription>
          AVL status, projects, purchase history and documents are each organization&apos;s own data. View this vendor as an organization to see them.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        {tenants.isPending && <Skeleton className="h-8" />}
        {tenants.isError && <p className="text-sm text-destructive">{errorMessage(tenants.error)}</p>}
        {tenants.isSuccess && active.length === 0 && <p className="text-sm text-muted-foreground">No active organizations.</p>}
        {active.map((t) => (
          <Button
            key={t.id}
            variant="outline"
            size="sm"
            className="justify-start"
            onClick={() => {
              queryClient.clear(); // never mix one tenant's cached data with another's
              setActAs({ id: t.id, name: t.name, slug: t.slug });
              router.replace(`${pathname}?tenant=${encodeURIComponent(t.slug)}`, { scroll: false });
            }}
          >
            <Eye /> View as {t.name}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
