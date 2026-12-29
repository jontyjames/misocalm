/**
 * WebsiteFooter — footer for public (website) pages.
 * 3-column: brand/CTAs, learn articles, community + legal.
 * Server component (no interactivity).
 */

import Link from 'next/link';
import { articles } from '@/lib/articleData';
import { EXTERNAL_URLS } from '@/lib/constants';
import { SACRED_GLASS_PILL_CLASSES } from '@/lib/sacredGlass';

export default function WebsiteFooter() {
  return (
    <footer className="border-t border-white/[0.06] bg-white/[0.02]">
      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Three-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 mb-12">
          {/* Col 1 — Brand + CTAs */}
          <div>
            <p
              className="text-xl text-white mb-2"
              style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
            >
              MisoCalm
            </p>
            <p
              className="text-sm text-slate-400 font-light mb-6"
              style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
            >
              A space for living with misophonia
            </p>

            <div className="flex flex-col gap-3">
              <Link
                href="/"
                className={`inline-flex items-center justify-center py-3 px-6 ${SACRED_GLASS_PILL_CLASSES} text-sm text-white`}
                style={{
                  fontFamily: "'Josefin Sans', sans-serif",
                  fontWeight: 200,
                  background:
                    'linear-gradient(160deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 30%, rgba(99,102,241,0.08) 100%)',
                  width: 'fit-content',
                }}
              >
                Try MisoCalm
              </Link>
              <Link
                href="/quiz"
                className="text-sm text-indigo-300 hover:text-indigo-200 transition-colors duration-[233ms] font-light"
                style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
              >
                Take the Quiz
              </Link>
            </div>
          </div>

          {/* Col 2 — Learn articles */}
          <div>
            <p
              className="text-sm text-slate-300 font-light mb-4 tracking-wide uppercase"
              style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
            >
              Learn
            </p>
            <ul className="space-y-2">
              {articles.map((article) => (
                <li key={article.slug}>
                  <Link
                    href={`/learn/${article.slug}`}
                    className="text-sm text-slate-400 hover:text-slate-200 transition-colors duration-[233ms] font-light"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Community + legal */}
          <div>
            <p
              className="text-sm text-slate-300 font-light mb-4 tracking-wide uppercase"
              style={{ fontFamily: "'Josefin Sans', sans-serif", fontWeight: 200 }}
            >
              Community
            </p>
            <ul className="space-y-2 mb-8">
              <li>
                <a
                  href={EXTERNAL_URLS.SKOOL_COMMUNITY}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-slate-400 hover:text-slate-200 transition-colors duration-[233ms] font-light"
                >
                  Thriving With Misophonia
                </a>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-sm text-slate-400 hover:text-slate-200 transition-colors duration-[233ms] font-light"
                >
                  About MisoCalm
                </Link>
              </li>
            </ul>

            <div className="flex items-center gap-4">
              <Link
                href="/privacy"
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors duration-[233ms] font-light"
              >
                Privacy
              </Link>
              <span className="text-slate-600 text-xs">&middot;</span>
              <Link
                href="/terms"
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors duration-[233ms] font-light"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom — attribution */}
        <div className="text-center pt-8 border-t border-white/[0.06]">
          <p className="text-xs text-slate-300 font-light mb-1">
            Built with care by someone who lives with it.
          </p>
          <p className="text-xs text-slate-400 font-light">
            &copy; 2026 MisoCalm
          </p>
        </div>
      </div>
    </footer>
  );
}
