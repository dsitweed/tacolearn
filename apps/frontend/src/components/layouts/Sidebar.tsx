'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BrandLogoCombined } from '@/components/BrandKit';
import { useAuthStore } from '@/stores/authStore';
import { getPathWithoutLocale } from '@/utils';

import { DASHBOARD_NAV_ITEMS } from './navigation';

const ROLE_LABELS: Record<string, string> = {
  STUDENT: 'Học viên',
  TEACHER: 'Giáo viên',
  ADMIN: 'Quản trị viên',
};

export function Sidebar() {
  const pathname = usePathname();
  const pathWithoutLocale = getPathWithoutLocale(pathname);
  const user = useAuthStore((state) => state.user);

  return (
    <aside className="bg-surface-container-low hidden h-full w-64 shrink-0 flex-col border-r border-slate-200/70 lg:flex dark:border-slate-800">
      <div className="flex h-16 items-center border-b border-slate-200/70 px-5 dark:border-slate-800">
        <BrandLogoCombined link="/dashboard" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Điều hướng">
        <p className="px-3 pb-2 text-[11px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
          Học tập
        </p>
        {DASHBOARD_NAV_ITEMS.map((item) => {
          const isActive =
            pathWithoutLocale === item.href ||
            pathWithoutLocale.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/70 p-4 dark:border-slate-800">
        <div className="rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {[user?.profile?.lastName, user?.profile?.firstName]
              .filter(Boolean)
              .join(' ') || 'Tài khoản'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {ROLE_LABELS[user?.role ?? 'STUDENT'] ?? 'Học viên'}
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
