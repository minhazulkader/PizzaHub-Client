"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorState } from "@/components/shared/page-states";
import { api, ApiClientError } from "@/lib/api-client";
import { useRealtimeRefresh } from "@/hooks/use-realtime";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatDate } from "@/lib/utils";
import type { User } from "@/types";

interface UserList { users: User[]; total: number; page: number; limit: number }

export default function AdminUsersPage() {
  const { user: me } = useCurrentUser();
  const [data, setData] = useState<UserList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    if (role !== "all") params.set("role", role);
    try {
      setData(await api.get<UserList>(`/users?${params.toString()}`));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiClientError ? e.message : "Failed to load users.");
    }
  }, [page, search, role]);

  useEffect(() => { void load(); }, [load]);
  useRealtimeRefresh(load);

  async function toggleBlock(target: User) {
    const next = !target.isBlocked;
    setBusyId(target._id);
    try {
      await api.patch(`/users/${target._id}/block`, { isBlocked: next });
      toast.success(next ? `${target.name} blocked.` : `${target.name} unblocked.`);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiClientError ? e.message : "Could not update this user.");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Manage Users</h1>
      <p className="mt-1 text-muted-foreground">Search, filter and block/unblock accounts. Blocked users instantly lose access to protected features.</p>

      <form
        className="mt-6 flex flex-wrap items-end gap-3"
        onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1); }}
      >
        <div className="min-w-56 flex-1">
          <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by name or email…" aria-label="Search users" />
        </div>
        <Select value={role} onValueChange={(v) => { setRole(v); setPage(1); }}>
          <SelectTrigger className="w-44" aria-label="Filter by role"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="vendor">Vendor</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" className="h-11"><Search className="h-4 w-4" /> Search</Button>
      </form>

      {!data ? (
        <Skeleton className="mt-6 h-72 w-full rounded-xl" />
      ) : data.users.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed py-12 text-center text-muted-foreground">No users match your filters.</p>
      ) : (
        <>
          <div className="mt-6 rounded-xl border">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.users.map((u) => {
                  const isSelf = me?._id === u._id;
                  return (
                    <TableRow key={u._id}>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {u.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{u.name?.[0]}</span>
                          )}
                          <span>
                            <span className="block font-medium">{u.name}{isSelf ? " (you)" : ""}</span>
                            <span className="block text-xs text-muted-foreground">{u.email}</span>
                            {u.businessName && <span className="block text-xs text-muted-foreground">{u.businessName}</span>}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell><Badge variant="secondary" className="capitalize">{u.role}</Badge></TableCell>
                      <TableCell>{u.role === "vendor" ? <span className="capitalize">{u.isPremium || u.subscriptionPlan === "premium" ? "Premium" : "Free"}</span> : "—"}</TableCell>
                      <TableCell>{u.createdAt ? formatDate(u.createdAt) : "—"}</TableCell>
                      <TableCell>{u.isBlocked ? <Badge variant="destructive">Blocked</Badge> : <Badge variant="success">Active</Badge>}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={u.isBlocked ? "outline" : "destructive"}
                          disabled={isSelf || u.role === "admin" || busyId === u._id}
                          onClick={() => void toggleBlock(u)}
                        >
                          {busyId === u._id ? "…" : u.isBlocked ? "Unblock" : "Block"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{data.total} users · Page {data.page}</p>
          {data.total > data.limit && (
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page * data.limit >= data.total} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
