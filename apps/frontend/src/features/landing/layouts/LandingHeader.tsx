'use client';

import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { BrandLogoCombined } from '@/components/BrandKit';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
} from '@/components/ui';
import { useLogout } from '@/hooks/api';
import { useAuthStore } from '@/stores/authStore';

const NAV_LINKS = [
  { label: 'Tính năng', href: '#features' },
  { label: 'Quy trình', href: '#how-it-works' },
  { label: 'JLPT', href: '#jlpt-paths' },
];

export function LandingHeader() {
  const { user } = useAuthStore();
  const logoutMutation = useLogout();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initial =
    user?.profile?.firstName?.[0]?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    '?';

  const handleLogout = () => {
    logoutMutation.mutate();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogoCombined link="/" />

        <nav className="hidden items-center gap-1 md:flex lg:gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-on-surface-variant hover:text-primary rounded-md px-3 py-2 text-sm font-medium transition-colors dark:text-slate-300 dark:hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <LocaleSwitcher />

          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="size-4" />
                  <span>Vào học</span>
                </Link>
              </Button>

              <Link href="/dashboard" aria-label="Mở trang học">
                <Avatar className="size-8">
                  {user.profile?.avatar && (
                    <AvatarImage
                      src={user.profile.avatar}
                      alt="Tài khoản"
                    />
                  )}
                  <AvatarFallback className="bg-primary text-xs font-bold text-white">
                    {initial}
                  </AvatarFallback>
                </Avatar>
              </Link>

              <Button
                variant="ghost"
                onClick={handleLogout}
                title="Đăng xuất"
                className="flex size-9 rounded-full text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/login">Đăng nhập</Link>
              </Button>

              <Button size="sm" asChild>
                <Link href="/register">Bắt đầu</Link>
              </Button>
            </>
          )}
        </div>

        <Button
          variant="outline"
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 hover:text-indigo-600 md:hidden dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X className="size-6" />
          ) : (
            <Menu className="size-6" />
          )}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="space-y-3 border-b border-slate-200 bg-white px-4 pt-2 pb-6 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
            <LocaleSwitcher />
            {user ? (
              <>
                <Button className="w-full justify-center" asChild>
                  <Link href="/dashboard">Vào học</Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  asChild
                >
                  <Link href="/login">Đăng nhập</Link>
                </Button>
                <Button className="w-full justify-center" asChild>
                  <Link href="/register">Bắt đầu</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
