import { ProfileForm } from "@/components/dashboard/profile-form";

export default function VendorProfilePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Restaurant Profile</h1>
      <ProfileForm vendor />
    </div>
  );
}
