'use client';

import { LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { BrandLogoCombined } from '@/components/BrandKit';
import { useLogout } from '@/hooks/api';
import { useAuthStore } from '@/stores/authStore';
import { getPathWithoutLocale } from '@/utils';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
} from '../ui';
import {
  DASHBOARD_NAV_ITEMS,
  findDashboardSection,
} from './navigation';

export function Header() {
  const { user } = useAuthStore();
  const logoutMutation = useLogout();
  const pathname = usePathname();
  const pathWithoutLocale = getPathWithoutLocale(pathname);
  const currentSection = findDashboardSection(pathWithoutLocale);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [previousPathname, setPreviousPathname] = useState(pathname);

  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setMobileOpen(false);
  }

  const displayName =
    [user?.profile?.lastName, user?.profile?.firstName]
      .filter(Boolean)
      .join(' ') ||
    user?.email?.split('@')[0] ||
    'Tài khoản';
  const initial =
    user?.profile?.firstName?.[0]?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    '?';

  return (
    <header className="bg-surface/95 sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex min-w-0 items-center gap-3">
        <div className="lg:hidden">
          <BrandLogoCombined link="/dashboard" />
        </div>
        <div className="hidden min-w-0 lg:block">
          <h1 className="text-on-surface truncate text-sm font-bold dark:text-white">
            {currentSection.title}
          </h1>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {currentSection.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <Link
          href="/dashboard"
          className="hidden items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-slate-100 sm:flex dark:hover:bg-slate-800"
        >
          <Avatar className="size-8 border border-slate-200 dark:border-slate-700">
            {user?.profile?.avatar && (
              <AvatarImage src={user.profile.avatar} alt={displayName} />
            )}
            <AvatarFallback className="bg-primary text-xs font-bold text-white">
              {initial}
            </AvatarFallback>
          </Avatar>
          <span className="text-on-surface hidden max-w-36 truncate text-xs font-semibold lg:block dark:text-white">
            {displayName}
          </span>
        </Link>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => logoutMutation.mutate()}
          title="Đăng xuất"
          className="size-9 rounded-lg p-0 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
        >
          <LogOut className="size-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="size-9 rounded-lg p-0 lg:hidden"
          aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {mobileOpen && (
        <div className="absolute inset-x-0 top-16 z-40 border-b border-slate-200 bg-white p-3 shadow-lg lg:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="space-y-1" aria-label="Điều hướng di động">
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathWithoutLocale === item.href ||
                pathWithoutLocale.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${
                    isActive
                      ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-white'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-medium">
                      {item.title}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
