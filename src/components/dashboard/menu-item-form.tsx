"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, ApiClientError } from "@/lib/api-client";
import { CATEGORIES } from "@/constants";
import type { MenuItem } from "@/types";

interface FormState { itemName: string; category: string; description: string; price: string; location: string }

export function MenuItemForm({ initial, itemId, onSaved }: { initial?: MenuItem; itemId?: string; onSaved?: () => void }) {
  const [form, setForm] = useState<FormState>({
    itemName: initial?.itemName ?? "",
    category: initial?.category ?? CATEGORIES[0],
    description: initial?.description ?? "",
    price: initial ? String(initial.price) : "",
    location: initial?.location ?? "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initial?.images?.[0] ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editing = Boolean(itemId);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) {
      toast.error("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) { toast.error("Image must be 5MB or smaller."); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const price = Number(form.price);
    if (form.itemName.trim().length < 2) { setError("Item name is required."); return; }
    if (form.description.trim().length < 10) { setError("Description must be at least 10 characters."); return; }
    if (!Number.isFinite(price) || price <= 0) { setError("Enter a valid price."); return; }
    if (!form.location.trim()) { setError("Location is required."); return; }
    if (!editing && !file) { setError("Please upload an item image."); return; }

    const fd = new FormData();
    fd.append("itemName", form.itemName.trim());
    fd.append("category", form.category);
    fd.append("description", form.description.trim());
    fd.append("price", String(price));
    fd.append("location", form.location.trim());
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      if (editing) await api.patch(`/menu/${itemId}`, fd);
      else await api.post("/menu", fd);
      toast.success(editing ? "Menu item updated. Approved items return to pending for re-review." : "Menu item submitted for admin approval.");
      onSaved?.();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save this menu item.");
    } finally {
      setSaving(false);
    }
  }

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="mi-name">Item Name</Label>
        <Input id="mi-name" required value={form.itemName} onChange={set("itemName")} placeholder="e.g. Spicy Paneer Tikka Pizza" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
            <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="mi-price">Price ($)</Label>
          <Input id="mi-price" type="number" min="0.01" step="0.01" required value={form.price} onChange={set("price")} placeholder="12.99" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mi-location">Location (area / city)</Label>
        <Input id="mi-location" required value={form.location} onChange={set("location")} placeholder="e.g. Dhanmondi, Dhaka" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mi-description">Description</Label>
        <textarea
          id="mi-description" required rows={4} value={form.description} onChange={set("description")}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Ingredients, spice level, size…"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mi-image">Item Image {editing ? "(leave empty to keep current)" : ""}</Label>
        <Input id="mi-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} />
        <p className="text-xs text-muted-foreground">Uploaded securely via PizzaHub (ImgBB). Max 5MB, JPG/PNG/WebP/GIF.</p>
        {preview && (
          <div className="relative h-40 w-56 overflow-hidden rounded-lg border">
            <Image src={preview} alt="Menu item preview" fill sizes="224px" className="object-cover" />
          </div>
        )}
      </div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <Button type="submit" disabled={saving} className="w-full sm:w-auto">{saving ? "Saving…" : editing ? "Save Changes" : "Submit for Approval"}</Button>
    </form>
  );
}
