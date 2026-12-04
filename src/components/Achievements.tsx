import { useRef } from 'react';
import { motion } from 'framer-motion';
import { achievements, certifications, certificationIssuerLine, certificationRouteId, type Certification } from '../data/portfolio';
import { EASE, SectionHeading, Tilt } from './fx';
import { RailButtons } from './Rail';

function Laurel({ side }: { side: 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 30 64" className={`h-14 w-auto text-[#d9b46a] ${side === 'r' ? '-scale-x-100' : ''}`} aria-hidden>
      <path d="M26 62C10 52 4 36 8 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {[10, 18, 26, 34, 42, 50].map((y, i) => (
        <ellipse key={y} cx={i < 2 ? 9 : 8 + i * 1.6} cy={y} rx="5" ry="2.2" fill="currentColor" opacity="0.85" transform={`rotate(-40 ${8 + i * 1.6} ${y})`} />
      ))}
    </svg>
  );
}

type AchievementsProps = {
  onOpenCertificate: (certificate: Certification) => void;
};

export default function Achievements({ onOpenCertificate }: AchievementsProps) {
  const rail = useRef<HTMLDivElement>(null);

  return (
    <>
      <SectionHeading kicker="Quality Impact" title="QA Contributions & Credentials" />

      <div className="gutter grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 [perspective:1400px]">
        {achievements.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 50, rotateX: 18 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
          >
            <Tilt max={8} className="group h-full rounded-2xl">
              <article className="relative flex h-full min-h-[340px] flex-col items-center overflow-hidden rounded-2xl bg-[radial-gradient(120%_80%_at_50%_0%,#2a1f10,#0d0b08_60%,#07070a)] px-5 pb-6 pt-8 text-center ring-1 ring-[#d9b46a]/20 transition duration-500 group-hover:ring-[#d9b46a]/60">
                <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d9b46a]/70 to-transparent" />
                <div aria-hidden className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#d9b46a]/10 blur-3xl transition duration-700 group-hover:bg-[#d9b46a]/25" />
                <div className="relative flex items-center gap-1">
                  <Laurel side="l" />
                  <div className="px-1">
                    <p className="text-[9px] font-bold uppercase leading-tight tracking-[0.24em] text-[#d9b46a]">{a.laurel}</p>
                  </div>
                  <Laurel side="r" />
                </div>
                <h3 className="relative mt-6 font-display text-[2.1rem] leading-[0.92] tracking-wide text-bone">{a.title}</h3>
                <p className="relative mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#d9b46a]">{a.org}</p>
                <p className="relative mt-4 text-[13px] leading-relaxed text-bone/70">{a.detail}</p>
                {a.link && (
                  <a
                    href={a.link}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="link"
                    className="relative mt-auto inline-flex min-h-10 items-center gap-1 pt-5 text-xs font-semibold tracking-wide text-bone underline decoration-[#d9b46a]/60 underline-offset-4 hover:decoration-[#d9b46a]"
                  >
                    View certificate ↗
                  </a>
                )}
              </article>
            </Tilt>
          </motion.div>
        ))}
      </div>

      {/* Certificate gallery */}
      <div id="certified-credentials" className="mt-16 scroll-mt-6">
        <div className="gutter mb-4 flex flex-col items-start gap-2">
          <h3 className="font-sans text-lg font-semibold text-bone sm:text-2xl">
            Certified <span className="text-mist">· {certifications.length} credentials</span>
          </h3>
          <p className="max-w-full text-[11px] leading-relaxed text-smoke">{certificationIssuerLine}</p>
          <p className="text-xs text-mist/80">Select a certificate to view its full details and image.</p>
        </div>

        <div className="group/rail relative">
          <div
            ref={rail}
            className="rail flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] py-5 pb-7 scroll-px-[var(--gutter)]"
          >
            {certifications.map((c, i) => (
              <motion.article
                key={`${c.issuer}-${c.name}`}
                id={`certificate-card-${certificationRouteId(c)}`}
                className="certificate-card group/certificate relative flex w-[min(82vw,320px)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111116] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-crimson-2/65 sm:w-[320px]"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.04, ease: EASE }}
              >
                <button
                  type="button"
                  onClick={() => onOpenCertificate(c)}
                  aria-label={`View details for ${c.name}`}
                  className="certificate-card-trigger block w-full rounded-[inherit] text-left focus-visible:outline-none"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e9e8e4]">
                    <img
                      src={c.link}
                      alt={`${c.name} certificate thumbnail`}
                      loading="lazy"
                      className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover/certificate:scale-[1.025]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-[#202027]">
                      Certificate preview
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="mb-2 inline-flex w-fit max-w-full items-center rounded-full border border-crimson-2/25 bg-crimson/10 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-crimson-2">
                      {c.group}
                    </span>
                    <h4 className="line-clamp-2 min-h-[2.8rem] text-[14px] font-semibold leading-snug text-bone">
                      {c.name}
                    </h4>
                    <p className="mt-2 truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">
                      {c.issuer}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-smoke">Issued</p>
                        <p className="mt-1 truncate text-[11px] text-bone/75">{c.date}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white/[0.06] px-3 py-1.5 text-[9px] font-semibold text-bone/80">
                        View details →
                      </span>
                    </div>
                    <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-smoke">{c.category}</p>
                  </div>
                </button>
                <a
                  href={c.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open original ${c.name} certificate image in a new tab`}
                  title="Open certificate image in a new tab"
                  data-cursor="link"
                  className="certificate-image-open absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/75 text-base text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-crimson-2 hover:bg-crimson focus-visible:outline-none"
                >
                  ↗
                </a>
              </motion.article>
            ))}
          </div>
          <RailButtons rail={rail} />
        </div>
      </div>

    </>
  );
}
