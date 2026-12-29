import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>KinoZal ga kirish</h1>
        <AuthForm mode="login" />
        <p>
          Hisobingiz yo&apos;qmi? <Link href="/register">Ro&apos;yxatdan o&apos;ting</Link>
        </p>
      </section>
    </main>
  );
}
