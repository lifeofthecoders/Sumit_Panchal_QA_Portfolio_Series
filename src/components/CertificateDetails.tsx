import { useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { Certification } from '../data/portfolio';
import { EASE } from './fx';
import { useSmoothScroll } from '../hooks/smoothScroll';

type CertificateDetailsProps = {
  certificate: Certification;
  onClose: () => void;
};

export default function CertificateDetails({ certificate, onClose }: CertificateDetailsProps) {
  const backButton = useRef<HTMLButtonElement>(null);
  const { scrollTo } = useSmoothScroll();

  useLayoutEffect(() => {
    scrollTo(0, { offset: 0, immediate: true });
    const frame = window.requestAnimationFrame(() => {
      scrollTo(0, { offset: 0, immediate: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [certificate.name, scrollTo]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  const details: [string, string][] = [
    ['Title of Certificate', certificate.name],
    ['Issuer', certificate.issuer],
    ['Certificate Date', certificate.date],
    ['Certificate Number', certificate.certificateNumber || 'Not provided on the available record'],
    ['Category', certificate.category],
  ];

  return (
    <motion.main
      key={`${certificate.issuer}-${certificate.name}`}
      className="relative min-h-screen w-full overflow-x-hidden bg-ink"
      aria-labelledby="certificate-detail-title"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 22, transition: { duration: 0.25 } }}
    >
      <div className="min-h-screen bg-ink-2">
        <header className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(70%_120%_at_80%_0%,rgba(229,19,43,.16),transparent_65%),linear-gradient(135deg,#111116,#08080b)] px-5 pb-8 pt-24 sm:px-10 sm:pb-10 lg:px-16">
          <button
            ref={backButton}
            type="button"
            onClick={onClose}
            data-cursor="link"
            aria-label="Back to credentials"
            className="project-back-button absolute left-5 top-5 z-10 inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-black/60 px-5 text-[10px] font-bold tracking-[0.16em] text-bone shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-crimson-2 hover:bg-crimson hover:text-white active:scale-95 sm:left-10 sm:top-7"
          >
            <span aria-hidden="true">←</span>
            BACK TO CREDENTIALS
          </button>

          <div className="mx-auto w-full max-w-[1600px]">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-mist sm:text-[11px]">
              <span className="font-display text-xl tracking-normal text-crimson-2">SP</span>
              Professional Learning · Certificate Details
            </p>
            <h1
              id="certificate-detail-title"
              className="max-w-5xl break-words font-display text-[clamp(2.2rem,5.8vw,5rem)] leading-[0.98] tracking-wide text-bone"
            >
              {certificate.name}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              <span>{certificate.issuer}</span>
              <span className="h-1 w-1 rounded-full bg-crimson-2" />
              <span>{certificate.date}</span>
            </div>
            <div className="mt-7 h-px w-full bg-gradient-to-r from-crimson-2/70 via-white/15 to-transparent" />
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-[1600px] gap-6 px-4 py-6 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.75fr)] lg:gap-8 lg:px-12 2xl:px-16">
          <motion.section
            className="min-w-0 self-start overflow-hidden rounded-2xl border border-white/10 bg-[#e9e8e4] p-3 shadow-[0_24px_70px_rgba(0,0,0,.32)] sm:p-5 lg:p-7"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.08 }}
            aria-label="Full certificate image"
          >
            <img
              src={certificate.link}
              alt={`${certificate.name} certificate issued by ${certificate.issuer}`}
              className="mx-auto block h-auto max-h-[78vh] w-full object-contain object-center"
            />
          </motion.section>

          <motion.aside
            className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#111116] p-5 shadow-[0_24px_70px_rgba(0,0,0,.28)] sm:p-7 lg:p-8"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.14 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-crimson-2">
              Certificate Record
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight text-bone sm:text-4xl">
              Credential Information
            </h2>

            <dl className="mt-7">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4 border-b border-white/10 py-4 first:border-t last:border-b-0"
                >
                  <dt className="text-[9px] font-bold uppercase leading-relaxed tracking-[0.16em] text-smoke sm:text-[10px]">
                    {label}
                  </dt>
                  <dd className="break-words text-right text-xs font-semibold leading-relaxed text-bone sm:text-sm">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7">
              <span className="inline-flex max-w-full rounded-full border border-crimson-2/25 bg-crimson/10 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.15em] text-crimson-2">
                {certificate.group}
              </span>
            </div>

            <a
              href={certificate.link}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-bone px-5 py-3 text-center text-12px font-bold text-ink transition-colors duration-300 hover:bg-white"
            >
              View Original Certificate <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-mist transition-colors hover:border-crimson-2 hover:text-bone"
            >
              ← Back to all credentials
            </button>
          </motion.aside>
        </div>
      </div>
    </motion.main>
  );
}
