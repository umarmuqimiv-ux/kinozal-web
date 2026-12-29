"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProfileMenu({ email }: { email: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }
  return (
    <div className="profile-menu">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {email[0]?.toUpperCase()}
      </button>
      {open && (
        <div>
          <span>{email}</span>
          <Link href="/favorites" onClick={() => setOpen(false)}>Saralanganlar</Link>
          <Link href="/history" onClick={() => setOpen(false)}>Ko&apos;rish tarixi</Link>
          <button type="button" onClick={() => void logout()}>Chiqish</button>
        </div>
      )}
    </div>
  );
}
