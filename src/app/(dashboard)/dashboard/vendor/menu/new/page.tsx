import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MenuItemForm } from "@/components/dashboard/menu-item-form";

export default function AddMenuItemPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Add Menu Item</h1>
      <p className="mb-6 mt-1 text-muted-foreground">New items start as <strong>pending</strong> and appear publicly once approved by an admin.</p>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Item Details</CardTitle>
          <CardDescription>Upload a clear photo of your pizza — it is hosted via ImgBB through our server.</CardDescription>
        </CardHeader>
        <CardContent><MenuItemForm /></CardContent>
      </Card>
    </div>
  );
}
