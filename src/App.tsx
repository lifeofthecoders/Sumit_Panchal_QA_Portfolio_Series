
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';

import {
  viewerProfiles,
  projects,
  experience,
  certifications,
  certificationRouteId,
  type CareerExperienceItem,
  type Certification,
  type ProfileId,
  type Project,
  type SectionId,
} from './data/portfolio';

import {
  SmoothScrollProvider,
  useSmoothScroll,
} from './hooks/smoothScroll';

import CustomCursor from './components/CustomCursor';
import InteractiveCanvas from './components/InteractiveCanvas';
import OpeningSequence from './components/OpeningSequence';
import ProfileSelector from './components/ProfileSelector';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContinueWatching from './components/ContinueWatching';
import Scene from './components/Scene';
import About from './components/About';
import Seasons from './components/Seasons';
import CareerExperience from './components/CareerExperience';
import Originals from './components/Originals';
import TopPicks from './components/TopPicks';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import ResumeSection from './components/ResumeViewer';
import FinalCTA from './components/FinalCTA';
import { EASE } from './components/fx';

// Load overlays only when required.
const PlayIntro = lazy(() => import('./components/PlayIntro'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));
const CareerModal = lazy(() => import('./components/CareerModal'));
const CertificateDetails = lazy(() => import('./components/CertificateDetails'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));

type Stage = 'opening' | 'profiles' | 'home';

const STORAGE_KEY = 'sumit-series-profile';

function readStoredProfile(): ProfileId | null {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);

    return viewerProfiles.some((profile) => profile.id === value)
      ? (value as ProfileId)
      : null;
  } catch {
    return null;
  }
}

function readProjectFromUrl(): Project | null {
  const projectId = new URLSearchParams(
    window.location.search,
  ).get('project');

  return projectId
    ? projects.find((item) => item.id === projectId) ?? null
    : null;
}

function readCareerFromUrl(): CareerExperienceItem | null {
  const params = new URLSearchParams(window.location.search);
  if (params.has('project') || params.has('certificate')) return null;
  const careerId = params.get('career');

  return careerId
    ? experience.find((item) => item.id === careerId) ?? null
    : null;
}

function readCertificateFromUrl(): Certification | null {
  const certificateId = new URLSearchParams(window.location.search).get('certificate');
  return certificateId
    ? certifications.find((item) => certificationRouteId(item) === certificateId) ?? null
    : null;
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <Series />
    </SmoothScrollProvider>
  );
}

function Series() {
  const stored = readStoredProfile();

  // Always show the signature opening on a fresh portfolio visit.
  // A direct project URL still opens its requested project immediately.
  const [stage, setStage] = useState<Stage>(
    readProjectFromUrl() || readCareerFromUrl() || readCertificateFromUrl() ? 'home' : 'opening',
  );

  const [profileId, setProfileId] = useState<ProfileId>(
    stored ?? 'sumit',
  );

  const [playing, setPlaying] = useState(false);

  const [project, setProject] = useState<Project | null>(
    () => readProjectFromUrl(),
  );
  const [career, setCareer] = useState<CareerExperienceItem | null>(
    () => readCareerFromUrl(),
  );
  const [certificate, setCertificate] = useState<Certification | null>(
    () => readCertificateFromUrl(),
  );

  const [resumeOpen, setResumeOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { scrollTo, lock, unlock } = useSmoothScroll();

  // Restore the originating section after a standalone detail page closes.
  const returnToProjectsRef = useRef(false);
  const returnToCareerRef = useRef(false);
  const returnToCredentialsRef = useRef(false);
  const returnProjectIdRef = useRef<string | null>(project?.id ?? null);
  const returnCareerIdRef = useRef<string | null>(career?.id ?? null);
  const returnCertificateIdRef = useRef<string | null>(
    certificate ? certificationRouteId(certificate) : null,
  );

  const order = viewerProfiles.find(
    (profile) => profile.id === profileId,
  )!.order;

  // Manage opening/profile screen scroll lock.
  useEffect(() => {
    if (stage === 'home') return;

    lock();

    return unlock;
  }, [stage, lock, unlock]);

  // Profile selection.
  const pickProfile = useCallback(
    (id: ProfileId) => {
      setProfileId(id);

      try {
        sessionStorage.setItem(STORAGE_KEY, id);
      } catch {
        // Profile persistence is optional.
      }

      if (stage !== 'home') {
        scrollTo(0, { offset: 0, immediate: true });
        setStage('home');
      } else {
        const selectedProfile = viewerProfiles.find(
          (profile) => profile.id === id,
        )!;

        setToast(
          `Now watching as ${selectedProfile.name} - ${selectedProfile.blurb.toLowerCase()}`,
        );

        scrollTo(0, { offset: 0, immediate: true });
      }
    },
    [stage, scrollTo],
  );

  // Toast timeout.
  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(
      () => setToast(null),
      3200,
    );

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const closeIntro = useCallback(() => {
    setPlaying(false);
    setStage('profiles');
  }, []);

  // OPEN PROJECT:
  // Reset Lenis before displaying project details.
  const openProject = useCallback(
    (nextProject: Project) => {
      const url = new URL(window.location.href);

      url.searchParams.delete('career');
      url.searchParams.delete('certificate');
      url.searchParams.set('project', nextProject.id);

      window.history.pushState(
        { projectId: nextProject.id },
        '',
        url,
      );

      returnProjectIdRef.current = nextProject.id;
      returnToProjectsRef.current = false;
      returnToCareerRef.current = false;
      returnToCredentialsRef.current = false;

      scrollTo(0, {
        offset: 0,
        immediate: true,
      });

      setCareer(null);
      setCertificate(null);
      setProject(nextProject);
    },
    [scrollTo],
  );

  // OPEN CAREER ROLE:
  // Career records use the same standalone detail-page routing as project cases.
  const openCareer = useCallback(
    (nextCareer: CareerExperienceItem) => {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      url.searchParams.delete('certificate');
      url.searchParams.set('career', nextCareer.id);

      window.history.pushState({ careerId: nextCareer.id }, '', url);
      returnCareerIdRef.current = nextCareer.id;
      returnToProjectsRef.current = false;
      returnToCareerRef.current = false;
      returnToCredentialsRef.current = false;

      scrollTo(0, { offset: 0, immediate: true });
      setProject(null);
      setCertificate(null);
      setCareer(nextCareer);
    },
    [scrollTo],
  );

  // OPEN CERTIFICATE:
  // Certificates use a dedicated page and a shareable query-string route.
  const openCertificate = useCallback(
    (nextCertificate: Certification) => {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      url.searchParams.delete('career');
      const certificateId = certificationRouteId(nextCertificate);
      url.searchParams.set('certificate', certificateId);

      window.history.pushState({ certificateId }, '', url);
      returnCertificateIdRef.current = certificateId;
      returnToProjectsRef.current = false;
      returnToCareerRef.current = false;
      returnToCredentialsRef.current = false;

      scrollTo(0, { offset: 0, immediate: true });
      setProject(null);
      setCareer(null);
      setCertificate(nextCertificate);
    },
    [scrollTo],
  );

  // SWITCH PROJECT:
  // Replace the current project history entry.
  // Every new project starts from the top.
  const switchProject = useCallback(
    (nextProject: Project) => {
      const url = new URL(window.location.href);

      url.searchParams.delete('career');
      url.searchParams.delete('certificate');
      url.searchParams.set('project', nextProject.id);

      window.history.pushState(
        {
          projectId: null,
          returnToProjects: true,
          returnProjectId: nextProject.id,
        },
        '',
        url,
      );

      returnProjectIdRef.current = nextProject.id;
      returnToProjectsRef.current = false;
      returnToCareerRef.current = false;
      returnToCredentialsRef.current = false;

      scrollTo(0, {
        offset: 0,
        immediate: true,
      });

      setCareer(null);
      setCertificate(null);
      setProject(nextProject);
    },
    [scrollTo],
  );

  // CLOSE PROJECT:
  // Restore the portfolio route first.
  // Scrolling happens after React mounts the home page.
  const closeProject = useCallback(() => {
    const url = new URL(window.location.href);

    url.searchParams.delete('project');
    url.searchParams.delete('certificate');

    const projectId = project?.id ?? returnProjectIdRef.current;
    if (projectId) returnProjectIdRef.current = projectId;

    window.history.replaceState(
      {
        projectId: null,
        returnToProjects: true,
        returnProjectId: projectId,
      },
      '',
      url,
    );

    returnToProjectsRef.current = true;

    setProject(null);
  }, [project]);

  const closeCareer = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('career');

    const careerId = career?.id ?? returnCareerIdRef.current;
    if (careerId) returnCareerIdRef.current = careerId;

    window.history.replaceState(
      {
        careerId: null,
        returnToCareer: true,
        returnCareerId: careerId,
      },
      '',
      url,
    );

    returnToCareerRef.current = true;
    setCareer(null);
  }, [career]);

  const closeCertificate = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('certificate');

    const certificateId = certificate
      ? certificationRouteId(certificate)
      : returnCertificateIdRef.current;

    if (certificateId) returnCertificateIdRef.current = certificateId;

    window.history.replaceState(
      {
        certificateId: null,
        returnToCredentials: true,
        returnCertificateId: certificateId,
      },
      '',
      url,
    );

    returnToCredentialsRef.current = true;
    setCertificate(null);
  }, [certificate]);

  // Return to the exact card that launched a standalone project/career/certificate page.
  // Native rails are centered with scrollLeft; desktop pinned tracks are restored through
  // their existing vertical-to-horizontal scroll mapping without changing their animation.
  useLayoutEffect(() => {
    if (stage !== 'home' || project !== null || career !== null || certificate !== null) return;

    const targetId = returnToCareerRef.current
      ? 'career'
      : returnToProjectsRef.current
        ? 'originals'
        : returnToCredentialsRef.current
          ? 'certified-credentials'
          : null;
    const returnProjectId = returnProjectIdRef.current;
    const returnCareerId = returnCareerIdRef.current;
    const returnCertificateId = returnCertificateIdRef.current;

    if (!targetId) return;

    returnToCareerRef.current = false;
    returnToProjectsRef.current = false;
    returnToCredentialsRef.current = false;
    returnProjectIdRef.current = null;
    returnCareerIdRef.current = null;
    returnCertificateIdRef.current = null;

    let firstFrame = 0;
    let secondFrame = 0;
    let thirdFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.getElementById(targetId);
        if (target) scrollTo(target, { offset: 0, immediate: true });

        thirdFrame = window.requestAnimationFrame(() => {
          const centerListingCard = (cardId: string) => {
            const card = document.getElementById(cardId);
            if (!card) return;

            const rail = card.closest<HTMLElement>('.rail');
            if (rail) {
              const cardRect = card.getBoundingClientRect();
              const railRect = rail.getBoundingClientRect();
              const centeredLeft =
                rail.scrollLeft +
                (cardRect.left - railRect.left) -
                (rail.clientWidth - card.clientWidth) / 2;

              rail.scrollTo({
                left: Math.max(0, centeredLeft),
                behavior: 'auto',
              });
              return;
            }

            // Desktop pinned tracks translate horizontally as the page scrolls.
            // At the start of their section, the card's left offset is the exact
            // vertical scroll distance needed to bring that card to viewport center.
            const cardRect = card.getBoundingClientRect();
            const desiredLeft = (window.innerWidth - cardRect.width) / 2;
            const verticalDelta = cardRect.left - desiredLeft;

            if (Math.abs(verticalDelta) > 1) {
              scrollTo(window.scrollY + verticalDelta, { immediate: true });
            }
          };

          if (targetId === 'originals' && returnProjectId) {
            centerListingCard(`project-card-${returnProjectId}`);
          } else if (targetId === 'career' && returnCareerId) {
            centerListingCard(`career-card-${returnCareerId}`);
          } else if (targetId === 'certified-credentials' && returnCertificateId) {
            centerListingCard(`certificate-card-${returnCertificateId}`);
          }
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.cancelAnimationFrame(thirdFrame);
    };
  }, [stage, project, career, certificate, scrollTo]);

  // BROWSER BACK / FORWARD:
  useEffect(() => {
    const syncDetailRoute = () => {
      const nextProject = readProjectFromUrl();
      const nextCertificate = nextProject ? null : readCertificateFromUrl();
      const nextCareer = nextProject || nextCertificate ? null : readCareerFromUrl();

      if (nextProject) {
        returnProjectIdRef.current = nextProject.id;
        returnToProjectsRef.current = false;
        returnToCareerRef.current = false;
        returnToCredentialsRef.current = false;
        scrollTo(0, { offset: 0, immediate: true });
        setCareer(null);
        setCertificate(null);
        setProject(nextProject);
      } else if (nextCareer) {
        returnCareerIdRef.current = nextCareer.id;
        returnToProjectsRef.current = false;
        returnToCareerRef.current = false;
        returnToCredentialsRef.current = false;
        scrollTo(0, { offset: 0, immediate: true });
        setProject(null);
        setCertificate(null);
        setCareer(nextCareer);
      } else if (nextCertificate) {
        returnCertificateIdRef.current = certificationRouteId(nextCertificate);
        returnToProjectsRef.current = false;
        returnToCareerRef.current = false;
        returnToCredentialsRef.current = false;
        scrollTo(0, { offset: 0, immediate: true });
        setProject(null);
        setCareer(null);
        setCertificate(nextCertificate);
      } else {
        if (certificate) {
          returnToCredentialsRef.current = true;
          returnCertificateIdRef.current = certificationRouteId(certificate);
        } else if (career) {
          returnToCareerRef.current = true;
          returnCareerIdRef.current = career.id;
        } else if (project) {
          returnToProjectsRef.current = true;
          returnProjectIdRef.current = project.id;
        }
        setProject(null);
        setCareer(null);
        setCertificate(null);
      }
    };

    window.addEventListener('popstate', syncDetailRoute);
    return () => window.removeEventListener('popstate', syncDetailRoute);
  }, [scrollTo, career, project, certificate]);

  const closeResume = useCallback(() => {
    setResumeOpen(false);
  }, []);

  // Portfolio sections.
  const sections: Record<SectionId, ReactNode> = {
    about: <About />,
    journey: <Seasons />,
    career: <CareerExperience onOpen={openCareer} />,
    originals: <Originals onOpen={openProject} />,
    picks: <TopPicks />,
    skills: <Skills />,
    moments: <Achievements onOpenCertificate={openCertificate} />,
    story: <ResumeSection onView={() => setResumeOpen(true)} />,
  };

  return (
    <LayoutGroup>
      <div className="grain" aria-hidden />

      <InteractiveCanvas />
      <CustomCursor />

      {/* OPENING AND PROFILE SELECTION */}
      <AnimatePresence>
        {stage === 'opening' && (
          <OpeningSequence
            key="opening"
            onDone={() => setStage('profiles')}
            onPlay={() => setPlaying(true)}
          />
        )}

        {stage === 'profiles' && (
          <ProfileSelector
            key="profiles"
            onPick={pickProfile}
          />
        )}
      </AnimatePresence>

      {/* MAIN PORTFOLIO */}
      {stage === 'home' && !project && !career && !certificate && (
        <motion.div
          initial={{
            opacity: 0,
            scale: 1.03,
            filter: 'blur(10px)',
          }}
          animate={{
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
          }}
          transition={{
            duration: 1,
            ease: EASE,
          }}
        >
          <Navbar
            order={order}
            profileId={profileId}
            onSwitch={pickProfile}
          />

          <main>
            <Hero
              key={`hero-${profileId}`}
              onPlay={() => setPlaying(true)}
              onResume={() => setResumeOpen(true)}
              profileId={profileId}
            />

            <ContinueWatching order={order} />

            {order.map((id) => (
              <Scene
                key={id}
                id={id}
                className={
                  id === 'originals' || id === 'career'
                    ? '!py-0 sm:!py-0'
                    : ''
                }
              >
                {sections[id]}
              </Scene>
            ))}

            <FinalCTA
              onReplay={() => setStage('opening')}
            />
          </main>
        </motion.div>
      )}

      {/* PROJECT, INTRO AND RESUME OVERLAYS */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {playing && (
            <PlayIntro
              key="intro"
              onClose={closeIntro}
            />
          )}
        </AnimatePresence>

        {project && (
          <ProjectModal
            key={project.id}
            project={project}
            onClose={closeProject}
            onSwitch={switchProject}
          />
        )}

        {career && (
          <CareerModal
            key={career.id}
            career={career}
            onClose={closeCareer}
          />
        )}

        <AnimatePresence mode="wait">
          {certificate && (
            <CertificateDetails
              key={certificationRouteId(certificate)}
              certificate={certificate}
              onClose={closeCertificate}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {resumeOpen && (
            <ResumeModal
              key="resume"
              onClose={closeResume}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="glass fixed bottom-6 left-1/2 z-[150] w-[min(92vw,420px)] -translate-x-1/2 rounded-xl px-5 py-3 text-center text-sm text-bone"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
