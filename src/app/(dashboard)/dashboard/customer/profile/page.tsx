import { ProfileForm } from "@/components/dashboard/profile-form";

export default function CustomerProfilePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Profile Settings</h1>
      <ProfileForm />
    </div>
  );
}
