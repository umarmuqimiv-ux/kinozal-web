import Link from "next/link";
import { Play } from "lucide-react";
import { getSession } from "@/lib/session";
import { SearchBox } from "@/components/search-box";
import { ProfileMenu } from "@/components/profile-menu";

export async function Header() {
  const session = await getSession();
  const admin =
    Boolean(session) &&
    session?.user.role === "ADMIN" &&
    process.env.ADMIN_EMAIL?.trim().toLowerCase() === session?.user.email.toLowerCase();
  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="KinoZal bosh sahifa">
          <span><Play size={18} fill="currentColor" /></span>
          KinoZal
        </Link>
        <nav className="desktop-nav" aria-label="Asosiy menyu">
          <Link href="/">Bosh sahifa</Link>
          <Link href="/series">Seriallar</Link>
          <Link href="/collections">Toplamlar</Link>
          <Link href="/favorites">Saralanganlar</Link>
          {admin && <Link href="/admin">Admin</Link>}
        </nav>
        <SearchBox publicUrl={process.env.R2_PUBLIC_URL ?? ""} />
        {session ? (
          <ProfileMenu email={session.user.email} />
        ) : (
          <Link href="/login" className="login-link">Kirish</Link>
        )}
      </header>
      <nav className="mobile-nav" aria-label="Mobil menyu">
        <Link href="/">Bosh sahifa</Link>
        <Link href="/series">Seriallar</Link>
        <Link href="/collections">Toplamlar</Link>
        <Link href="/favorites">Saralanganlar</Link>
      </nav>
    </>
  );
}
