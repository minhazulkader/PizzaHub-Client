"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, ApiClientError } from "@/lib/api-client";
import { useCurrentUser } from "@/hooks/use-current-user";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Camera } from "lucide-react";
import type { User } from "@/types";

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function validatePhoto(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return "Please choose a JPG, PNG or WebP image.";
  if (file.size > MAX_PHOTO_BYTES) return "Image must be 5MB or smaller.";
  return null;
}

export function ProfileForm({ vendor = false }: { vendor?: boolean }) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedImage, setSavedImage] = useState<string | null>(null);
  const [pendingLogo, setPendingLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [pendingCover, setPendingCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const logoPreviewRef = useRef<string | null>(null);
  const coverPreviewRef = useRef<string | null>(null);

  useEffect(() => {
    if (user && !loaded) {
      setName(user.name ?? "");
      setBusinessName(user.businessName ?? "");
      setLocation(user.location ?? "");
      setDescription(user.description ?? "");
      setLoaded(true);
    }
  }, [user, loaded]);

  // Revoke outstanding object URLs on unmount.
  useEffect(() => {
    return () => {
      for (const ref of [previewRef, logoPreviewRef, coverPreviewRef]) {
        if (ref.current) URL.revokeObjectURL(ref.current);
      }
    };
  }, []);

  const avatarSrc = previewUrl ?? savedImage ?? user?.image ?? null;

  function clearPending() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPendingFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const error = validatePhoto(file);
    if (error) { toast.error(error); return; }
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setPendingFile(file);
    setPreviewUrl(url);
  }

  function onRestaurantFile(kind: "logo" | "cover", e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const error = validatePhoto(file);
    if (error) { toast.error(error); return; }
    const url = URL.createObjectURL(file);
    if (kind === "logo") {
      if (logoPreviewRef.current) URL.revokeObjectURL(logoPreviewRef.current);
      logoPreviewRef.current = url;
      setPendingLogo(file);
      setLogoPreview(url);
    } else {
      if (coverPreviewRef.current) URL.revokeObjectURL(coverPreviewRef.current);
      coverPreviewRef.current = url;
      setPendingCover(file);
      setCoverPreview(url);
    }
  }

  function clearRestaurantPending(kind: "logo" | "cover") {
    if (kind === "logo") {
      if (logoPreviewRef.current) URL.revokeObjectURL(logoPreviewRef.current);
      logoPreviewRef.current = null;
      setPendingLogo(null);
      setLogoPreview(null);
      if (logoInputRef.current) logoInputRef.current.value = "";
    } else {
      if (coverPreviewRef.current) URL.revokeObjectURL(coverPreviewRef.current);
      coverPreviewRef.current = null;
      setPendingCover(null);
      setCoverPreview(null);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Full name is required.");
      return;
    }
    setSaving(true);
    try {
      const patch: Record<string, string> = {
        name: name.trim(),
      };
      if (vendor) {
        if (businessName.trim()) patch.businessName = businessName.trim();
        if (location.trim()) patch.location = location.trim();
        if (description.trim()) patch.description = description.trim();
      }
      await api.patch<User>("/users/me", patch);
      if (pendingFile) {
        const formData = new FormData();
        formData.append("image", pendingFile);
        const updated = await api.post<User>("/users/me/avatar", formData);
        setSavedImage(updated.image ?? null);
        clearPending();
      }
      if (vendor && pendingLogo) {
        const formData = new FormData();
        formData.append("image", pendingLogo);
        await api.post<User>("/users/me/restaurant-image?kind=logo", formData);
        clearRestaurantPending("logo");
      }
      if (vendor && pendingCover) {
        const formData = new FormData();
        formData.append("image", pendingCover);
        await api.post<User>("/users/me/restaurant-image?kind=cover", formData);
        clearRestaurantPending("cover");
      }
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
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={saving}
              aria-label="Select profile photo"
              className="relative shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
            >
              <UserAvatar image={avatarSrc} name={user.name} className="h-12 w-12 text-sm" />
              <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Camera className="h-3 w-3" />
              </span>
            </button>
            <Badge variant="secondary" className="capitalize">Role: {user.role}</Badge>
            {vendor && <Badge variant={user.isPremium || user.subscriptionPlan === "premium" ? "warning" : "outline"}>{user.isPremium || user.subscriptionPlan === "premium" ? "Premium plan" : "Free plan"}</Badge>}
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Full Name</Label>
            <Input id="profile-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" type="email" value={user?.email ?? ""} readOnly disabled aria-readonly="true" className="opacity-70" />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={onFileChange}
            aria-label="Upload profile photo"
          />
          {vendor && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="profile-business">Restaurant Name</Label>
                <Input id="profile-business" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Slice House" />
              </div>
              <div className="space-y-1.5">
                <Label>Restaurant Logo</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={saving}
                    aria-label="Select restaurant logo"
                    className="relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    {(logoPreview ?? user?.restaurantLogo) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoPreview ?? user?.restaurantLogo ?? ""} alt="Restaurant logo preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-muted-foreground">Logo</span>
                    )}
                  </button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => logoInputRef.current?.click()} disabled={saving}>
                      {pendingLogo ? "Change Logo" : "Select Logo"}
                    </Button>
                    {pendingLogo && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => clearRestaurantPending("logo")} disabled={saving}>Remove</Button>
                    )}
                  </div>
                  <input ref={logoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onRestaurantFile("logo", e)} aria-label="Upload restaurant logo" />
                </div>
                <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5MB. Uploads when you click Save Changes.</p>
              </div>
              <div className="space-y-1.5">
                <Label>Restaurant Cover Photo</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={saving}
                    aria-label="Select restaurant cover photo"
                    className="relative h-20 w-36 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    {(coverPreview ?? user?.coverImage) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverPreview ?? user?.coverImage ?? ""} alt="Restaurant cover preview" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-2xl" aria-hidden>🍕</span>
                    )}
                  </button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => coverInputRef.current?.click()} disabled={saving}>
                      {pendingCover ? "Change Cover" : "Select Cover"}
                    </Button>
                    {pendingCover && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => clearRestaurantPending("cover")} disabled={saving}>Remove</Button>
                    )}
                  </div>
                  <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onRestaurantFile("cover", e)} aria-label="Upload restaurant cover photo" />
                </div>
                <p className="text-xs text-muted-foreground">Wide photo shown on your restaurant page. JPG, PNG or WebP, up to 5MB.</p>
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
