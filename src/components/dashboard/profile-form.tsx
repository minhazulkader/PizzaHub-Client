"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, ApiClientError } from "@/lib/api-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { User } from "@/types";

export function ProfileForm({ vendor = false }: { vendor?: boolean }) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (user && !loaded) {
      setName(user.name ?? "");
      setImage(user.image ?? "");
      setPhone(user.phone ?? "");
      setBusinessName(user.businessName ?? "");
      setLocation(user.location ?? "");
      setDescription(user.description ?? "");
      setLoaded(true);
    }
  }, [user, loaded]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const patch: Record<string, string> = {
        name: name.trim(),
        ...(image.trim() ? { image: image.trim() } : {}),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      };
      if (vendor) {
        if (businessName.trim()) patch.businessName = businessName.trim();
        if (location.trim()) patch.location = location.trim();
        if (description.trim()) patch.description = description.trim();
      }
      await api.patch<User>("/users/me", patch);
      toast.success("Profile updated.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription>
          Role, blocked status and subscription are managed by PizzaHub and cannot be changed here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {user && (
          <div className="mb-5 flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">Role: {user.role}</Badge>
            {vendor && <Badge variant={user.isPremium || user.subscriptionPlan === "premium" ? "warning" : "outline"}>{user.isPremium || user.subscriptionPlan === "premium" ? "Premium plan" : "Free plan"}</Badge>}
            <Badge variant="outline">{user.email}</Badge>
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full Name</Label>
            <Input id="profile-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-image">Profile Image URL (optional)</Label>
            <Input id="profile-image" type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone (optional)</Label>
            <Input id="profile-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          {vendor && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="profile-business">Business / Restaurant Name</Label>
                <Input id="profile-business" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Slice House" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-location">Restaurant Location</Label>
                <Input id="profile-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Area, City" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-description">Restaurant Description</Label>
                <textarea
                  id="profile-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Tell customers about your kitchen…"
                />
              </div>
            </>
          )}
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
