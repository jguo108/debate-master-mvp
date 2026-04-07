"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/contexts/app-provider";
import { MaterialSymbol } from "@/components/MaterialSymbol";
import { MOCK_AVATAR } from "@/lib/db/mock-data";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/arena", label: "Arena" },
  { href: "/history", label: "History" },
] as const;

export function AppHeader() {
  const pathname = usePathname();
  const { user, signOut } = useApp();
  const [open, setOpen] = useState(false);
  const avatarSrc = user?.avatarUrl?.trim() || MOCK_AVATAR;

  return (
    <header className="border-primary-dim bg-primary sticky top-0 z-50 border-b">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6 md:gap-8">
          <Link
            href="/dashboard"
            className="font-headline text-2xl font-extrabold tracking-tight text-white"
          >
            DebateMaster
          </Link>
          <nav className="hidden items-center gap-6 md:flex md:gap-8">
            {links.map(({ href, label }) => {
              const active =
                href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={
                    active
                      ? "border-white pb-1 font-bold text-white border-b-2"
                      : "font-bold text-white/80 transition-colors duration-200 hover:text-white"
                  }
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <button
            type="button"
            className="hover:bg-white/10 rounded-full p-2 text-white md:hidden"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            <MaterialSymbol name="menu" />
          </button>
          <div className="hidden items-center gap-1 md:flex">
            <span className="material-symbols-outlined hover:bg-white/10 cursor-pointer rounded-full p-2 text-white">
              notifications
            </span>
            <span className="material-symbols-outlined hover:bg-white/10 cursor-pointer rounded-full p-2 text-white">
              settings
            </span>
          </div>
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarSrc}
              alt="Profile"
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="text-on-primary/90 hover:text-on-primary hidden text-sm font-bold underline md:block"
          >
            Log out
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-primary-dim flex flex-col gap-2 border-t px-6 py-4 md:hidden">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="font-bold text-white"
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            className="text-left font-bold text-white/90"
            onClick={() => {
              setOpen(false);
              void signOut();
            }}
          >
            Log out
          </button>
        </div>
      ) : null}
    </header>
  );
}
