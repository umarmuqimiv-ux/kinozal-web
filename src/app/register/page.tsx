import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/");

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Yangi hisob yaratish</h1>
        <AuthForm mode="register" />
        <p>
          Hisobingiz bormi? <Link href="/login">Kirish</Link>
        </p>
      </section>
    </main>
  );
}
