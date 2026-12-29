import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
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
