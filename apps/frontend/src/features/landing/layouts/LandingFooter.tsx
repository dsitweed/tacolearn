import Link from 'next/link';

import { Separator } from '@/components/ui';

import { TacoLearnLogo } from '../components/TacoLearnLogo';

const FOOTER_SECTIONS = [
  {
    title: 'Sản phẩm',
    links: [
      { label: 'Đề thi JLPT', href: '/dashboard/exams' },
      { label: 'Thư viện', href: '/dashboard/library' },
      { label: 'Flashcard', href: '/dashboard/library' },
    ],
  },
  {
    title: 'JLPT',
    links: [
      { label: 'N3', href: '#jlpt-paths' },
      { label: 'N2', href: '#jlpt-paths' },
      { label: 'N1', href: '#jlpt-paths' },
    ],
  },
  {
    title: 'Tài khoản',
    links: [
      { label: 'Tạo tài khoản', href: '/register' },
      { label: 'Đăng nhập', href: '/login' },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="bg-primary border-t border-slate-800 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <TacoLearnLogo size="lg" className="[&_span]:text-white" />
            <p className="text-inverse-primary max-w-md text-sm leading-relaxed">
              Luyện đề JLPT N1–N3, học từ vựng và ngữ pháp theo sách, rồi ôn
              lại bằng flashcard.
            </p>
            <p className="pt-2 text-xs text-slate-400">
              © {new Date().getFullYear()} TacoLearn.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-3">
                <h4 className="text-sm font-semibold tracking-wider text-white uppercase">
                  {section.title}
                </h4>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-secondary-fixed text-sm text-slate-400 transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-8 bg-slate-800" />

        <p className="text-center text-xs text-slate-400 sm:text-left">
          Nội dung JLPT N1–N3 · Đề thi, thư viện và flashcard.
        </p>
      </div>
    </footer>
  );
}
