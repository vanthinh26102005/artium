import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { Bell, DollarSign, Plus } from "lucide-react";
import { useAuthStore } from "@domains/auth/stores/useAuthStore";

const navLinks = [
  { href: "/discover", label: "Discover" },
  { href: "/editorial", label: "Editorial" },
  { href: "/pricing", label: "Pricing" },
];

type LandingHeaderProps = {
  className?: string;
};

const LandingHeader = ({ className }: LandingHeaderProps) => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const headerClasses = [
    "sticky top-0 z-50 transition-all duration-300",
    "bg-black border-b border-white/10 text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)]",
    isScrolled ? "backdrop-saturate-150" : "",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");

  const profileHandle = user?.username ?? user?.email ?? "profile";
  const profileLabel = user?.username ?? user?.email ?? "user";
  const avatarUrl = user?.avatarUrl ?? "/images/logo/logo-light-mode.png";

  return (
    <header
      className={headerClasses}
      style={{
        fontFamily: '"ABC Monument Grotesk", "Segoe UI", Tahoma, sans-serif',
      }}
    >
      <div className="mx-auto flex min-h-20 w-full flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-4 lg:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-6">
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo/logo-and-text-dark-mode.png"
              alt="Artium"
              width={140}
              height={36}
              className="h-7 w-auto sm:h-8"
              priority
            />
          </Link>
          <nav className="flex flex-wrap items-center gap-6 text-[14px]! font-semibold uppercase tracking-[0.2em] sm:gap-8 sm:text-xs">
            {navLinks.map((link) => {
              const isActive = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 transition-colors ${
                    isActive
                      ? "bg-white text-black"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[16px] font-semibold text-black shadow-sm transition hover:bg-white/90"
              >
                <DollarSign className="h-4 w-4" />
                Quick Sell
              </button>
              <button
                type="button"
                aria-label="Create"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-transparent text-white shadow-sm transition hover:border-white/30 hover:bg-white/10"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Notifications"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-transparent text-white shadow-sm transition hover:border-white/30 hover:bg-white/10"
              >
                <Bell className="h-4 w-4" />
              </button>
              <Link
                href={`/profile/${profileHandle}`}
                className="hidden items-center gap-2 text-base font-semibold text-white sm:inline-flex"
              >
                <span>@{profileLabel}</span>
                <Image
                  src={avatarUrl}
                  alt={profileLabel}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full border border-white/30 object-cover"
                />
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="rounded-full border border-white/20 bg-transparent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:border-white/30 hover:bg-white/10"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-sm transition hover:bg-white/90"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
