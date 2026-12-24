import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, useRouteContext, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  CircleHelp,
  Compass,
  FileText,
  Headphones,
  House,
  KeyRound,
  Library,
  ListChecks,
  Medal,
  Mic,
  MoreHorizontal,
  ScrollText,
  Lightbulb,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { snapshotOf, useStudy } from "@/lib/store";
import { loadProgress, saveProgress } from "@/lib/progress";
import { loadHand, mergeHand, subscribeHand } from "@/lib/hand-style";
import { loadHandBank, saveHandBank } from "@/lib/hand-sync";
import { RedirectToSignIn, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { BrandLockup } from "@/components/brand-lockup";
import { OnboardingWizardModal } from "@/components/onboarding-wizard-modal";
import { Panel } from "@/components/panel";
import { SfxToggle } from "@/components/sfx-toggle";
import { ScreenLamp } from "@/components/screen-lamp";
import { getAdminStatus } from "@/lib/admin";
import { STUDY_MENU_BLOG } from "@/lib/public-nav";
import { getMyPath, type MyPath } from "@/lib/learner-path";
import { shouldShowOnboarding } from "@/lib/onboarding";
import { blockedDestination, currentDoor, homeForAccount, ownerDoorBlock, secondTermBlock, subscribeHall, subscribeTerm, termForAccount, termHallOpen, termRevisionNow, noteServerTerm } from "@/lib/path";
import { enterTermWeek } from "@/lib/term-week";
import { scoreboard } from "@/lib/rewards";
import { HonorBadge, CrownBadge } from "@/components/honor-badge";
import { VisitorBeacon } from "@/components/visitor-beacon";
import { NavTip } from "@/components/nav-tip";
import { isPublicReadingPath } from "@/lib/seo";
import { NavMenu, type NavItem } from "@/components/nav-menu";

type ShellTab = {
  to: "/bbh" | "/iibs" | "/iibs/learn" | "/iibs/study" | "/iibs/vocab" | "/iibs/road" | "/hub/learn" | "/hub/practice" | "/hub/play" | "/hub/listen";
  label: string;
  icon: typeof House;
  on: boolean;
};

function tabFrom(search: unknown): "learn" | "practice" | "play" | "home" | null {
  if (!search || typeof search !== "object" || !("from" in search)) return null;
  const from = (search as { from?: unknown }).from;
  return from === "learn" || from === "practice" || from === "play" || from === "home" ? from : null;
}

function shellTabs(room: "scripture" | "grammar" | "home-only", pathname: string, search: unknown): ShellTab[] {
  const from = tabFrom(search);
  if (room === "home-only") return [{ to: "/bbh", label: "Home", icon: House, on: pathname === "/bbh" }];
  if (room === "scripture") {
    const verbLab = pathname === "/iibs/verb-lab" || pathname.startsWith("/iibs/verb-lab/");
    const inRoom =
      !verbLab &&
      (pathname === "/iibs" ||
        (pathname.startsWith("/iibs/") &&
          !pathname.startsWith("/iibs/learn") &&
          !pathname.startsWith("/iibs/study") &&
          !pathname.startsWith("/iibs/vocab") &&
          !pathname.startsWith("/iibs/road") &&
          !pathname.startsWith("/iibs/wlc")));
    return [
      { to: "/iibs", label: "Home", icon: House, on: inRoom || (verbLab && from === "home") },
      { to: "/iibs/learn", label: "Learn", icon: Library, on: pathname.startsWith("/iibs/learn") || pathname.startsWith("/iibs/wlc") || pathname.startsWith("/iibs/parse-lab") || (verbLab && from === "learn") },
      { to: "/iibs/study", label: "Practice", icon: ListChecks, on: pathname.startsWith("/iibs/study") || (verbLab && (from === "practice" || from == null)) },
      { to: "/iibs/vocab", label: "Play", icon: Compass, on: pathname.startsWith("/iibs/vocab") || (verbLab && from === "play") },
      { to: "/iibs/road", label: "Listen", icon: Headphones, on: pathname.startsWith("/iibs/road") },
    ];
  }
  const verbLab = pathname === "/verb-lab" || pathname.startsWith("/verb-lab/");
  const practice = verbLab
    ? from === "practice" || from == null
    : ["/hub/practice", "/drill", "/quiz", "/write", "/match", "/weak", "/cards", "/type", "/self-quiz", "/keep"].some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      );
  return [
    { to: "/bbh", label: "Home", icon: House, on: pathname === "/bbh" || (verbLab && from === "home") },
    {
      to: "/hub/learn",
      label: "Learn",
      icon: Library,
      on:
        (verbLab && from === "learn") ||
        pathname.startsWith("/hub/learn") ||
        pathname.startsWith("/rules") ||
        pathname.startsWith("/alphabet") ||
        pathname.startsWith("/browse") ||
        pathname.startsWith("/finder") ||
        pathname.startsWith("/lessons") ||
        pathname.startsWith("/paradigms") ||
        (pathname.startsWith("/study") &&
          !pathname.startsWith("/study/term2/game") &&
          !pathname.startsWith("/study/term2/listen") &&
          !pathname.startsWith("/study/term2/exam")),
    },
    { to: "/hub/practice", label: "Practice", icon: ListChecks, on: practice },
    {
      to: "/hub/play",
      label: "Play",
      icon: Compass,
      on:
        (verbLab && from === "play") ||
        pathname.startsWith("/hub/play") ||
        pathname.startsWith("/game") ||
        pathname.startsWith("/challenge") ||
        pathname.startsWith("/study/term2/game") ||
        pathname.startsWith("/study/term2/exam"),
    },
    {
      to: "/hub/listen",
      label: "Listen",
      icon: Headphones,
      on: pathname.startsWith("/hub/listen") || pathname.startsWith("/listen") || pathname.startsWith("/study/term2/listen") || pathname.startsWith("/parse-lab"),
    },
  ];
}

function moreItems(admin: boolean, iibsSide: boolean): NavItem[] {
  const items: NavItem[] = [
    { to: "/account", label: "Account", hint: "Sign-in methods", icon: KeyRound },
    { to: "/ideas", label: "Suggest a feature", icon: Lightbulb },
  ];
  if (!iibsSide) {
    items.push({ to: "/leaderboard", label: "Leaderboard", hint: "Class standings", icon: Medal });
    items.push({ to: "/rewards", label: "Rewards", hint: "Ranks and badges", icon: Trophy });
  }
  if (admin) {
    items.push({ to: "/admin/blogs", label: "Blogs desk", hint: "Write a public post", icon: BookOpen });
    items.push({ to: "/admin", label: "Class roster", hint: "Visitors and learners", icon: Users });
    items.push({ to: "/admin/use", label: "What the class uses", hint: "Visits and practice", icon: BarChart3 });
    if (!iibsSide) items.push({ to: "/admin/voice", label: "Voice bank", hint: "Record class words", icon: Mic });
  }
  items.push({ to: "/", label: "Home page", hint: "The front door", icon: House });
  items.push({ to: "/how-to-memorize-biblical-hebrew-vocabulary", label: "Vocabulary method", hint: "How to learn the words", icon: Library });
  items.push({ ...STUDY_MENU_BLOG, icon: BookOpen });
  items.push({ to: "/about", label: "About", hint: "The teacher", icon: User });
  items.push({ to: "/legal", label: "Privacy", hint: "How we use your data", icon: FileText });
  items.push({ to: "/credits", label: "Credits", hint: "Audio, text, open works", icon: ScrollText });
  if (!iibsSide) items.push({ to: "/guide", label: "Guide", hint: "How to use HaDay", icon: CircleHelp });
  return items;
}

export function SignedInShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search });
  const { sessionUser } = useRouteContext({ from: "__root__" });
  const { user, isPending } = useCurrentUserState();
  const openReading = isPublicReadingPath(pathname);
  const isPublic =
    pathname === "/login" ||
    pathname === "/reset-password" ||
    (openReading && !user && sessionUser == null);
  const doorsForVisitor = pathname === "/" && !user && sessionUser == null;
  const userId = user?.id ?? null;
  const [progressReady, setProgressReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pathGate, setPathGate] = useState<MyPath | null>(null);
  const [doorReady, setDoorReady] = useState(false);
  const [hall, setHall] = useState(false);
  const [hideBars, setHideBars] = useState(false);
  const [rosterWide, setRosterWide] = useState(false);
  const game = useStudy((s) => s.game);
  const streak = useStudy((s) => s.streak);
  const board = scoreboard(game, streak);
  const honor = board.honor;

  useEffect(() => {
    const read = () => setRosterWide(window.localStorage.getItem("haday-admin-wide") === "1");
    read();
    window.addEventListener("haday-admin-wide", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("haday-admin-wide", read);
      window.removeEventListener("storage", read);
    };
  }, []);

  useEffect(() => {
    if (isPublic || !userId) {
      setProgressReady(false);
      setIsAdmin(false);
      setPathGate(null);
      return;
    }
    let cancelled = false;
    let unsub: (() => void) | undefined;
    let unsubHand: (() => void) | undefined;
    let timer: number | undefined;
    let handTimer: number | undefined;
    let onHide: (() => void) | undefined;
    let flush: (() => void) | undefined;

    (async () => {
      let remote: Awaited<ReturnType<typeof loadProgress>> | undefined;
      try {
        remote = await loadProgress();
      } catch {
        remote = undefined;
      }
      if (cancelled) return;

      if (remote) {
        useStudy.getState().hydrateRemote(remote, userId);
      } else if (remote === undefined) {
        await useStudy.persist.rehydrate();
        if (cancelled) return;
        if (useStudy.getState().ownerId !== userId) {
          useStudy.getState().reset();
          useStudy.setState({ ownerId: userId, cards: {}, streak: 0, lastStudyDay: 0, sessions: 0 });
        } else {
          useStudy.getState().keepFinalDrill();
        }
      } else {
        useStudy.getState().reset();
        useStudy.setState({ ownerId: userId, cards: {}, streak: 0, lastStudyDay: 0, sessions: 0 });
        void saveProgress({ data: snapshotOf(useStudy.getState()) }).catch(() => {});
      }

      if (cancelled) return;
      setProgressReady(true);

      void getAdminStatus()
        .then((s) => {
          if (!cancelled) setIsAdmin(s.admin);
        })
        .catch(() => {
          if (!cancelled) setIsAdmin(false);
        });

      const seenTerm = termRevisionNow();
      void getMyPath()
        .then((gate) => {
          if (cancelled) return;
          const term = noteServerTerm(termForAccount(gate), seenTerm);
          setPathGate({ ...gate, term });
        })
        .catch(() => {
          if (!cancelled) setPathGate({ path: "bbh", cleared: null, admin: false, term: 1 });
        });

      unsub = useStudy.subscribe((state) => {
        if (state.ownerId !== userId) return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          void saveProgress({ data: snapshotOf(state) }).catch(() => {});
        }, 700);
      });

      flush = () => {
        if (useStudy.getState().ownerId !== userId) return;
        void saveProgress({ data: snapshotOf(useStudy.getState()) }).catch(() => {});
      };
      onHide = () => {
        if (document.visibilityState === "hidden") flush?.();
      };
      document.addEventListener("visibilitychange", onHide);
      window.addEventListener("pagehide", flush);

      try {
        const remoteHand = await loadHandBank();
        if (!cancelled) mergeHand(remoteHand);
      } catch {
        /* keep local samples */
      }
      if (cancelled) return;
      unsubHand = subscribeHand(() => {
        window.clearTimeout(handTimer);
        handTimer = window.setTimeout(() => {
          void saveHandBank({ data: loadHand() }).catch(() => {});
        }, 800);
      });
    })();

    return () => {
      cancelled = true;
      unsub?.();
      unsubHand?.();
      document.removeEventListener("visibilitychange", onHide ?? (() => {}));
      if (flush) window.removeEventListener("pagehide", flush);
      if (timer !== undefined) window.clearTimeout(timer);
      if (handTimer !== undefined) window.clearTimeout(handTimer);
    };
  }, [isPublic, userId]);

  useEffect(() => {
    setDoorReady(true);
  }, []);

  useEffect(() => {
    setHall(termHallOpen());
  }, [pathname]);

  useEffect(() => subscribeHall(() => setHall(termHallOpen())), []);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const landscape = window.matchMedia("(orientation: landscape) and (max-height: 500px)").matches;
      if (!landscape) {
        setHideBars(false);
        last = y;
        return;
      }
      setHideBars(y > last && y > 48);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => subscribeTerm((term) => {
    setPathGate((gate) => (gate ? { ...gate, term } : gate));
  }), []);

  useEffect(() => {
    if (!pathGate) return;
    if (pathname.startsWith("/iibs")) return;
    if (hall) return;
    enterTermWeek(termForAccount(pathGate));
  }, [pathGate, hall, pathname]);

  if (isPublic) {
    return (
      <div className="min-h-dvh text-fg">
        <VisitorBeacon />
        {children}
      </div>
    );
  }

  if (doorsForVisitor) {
    return (
      <div className="min-h-dvh text-fg">
        <VisitorBeacon />
        <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">{children}</main>
      </div>
    );
  }

  if (isPending || (user && (!progressReady || !pathGate)) || (user && pathGate?.admin && !doorReady)) {
    return (
      <>
        <VisitorBeacon />
        <ShellSkeleton />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <VisitorBeacon />
        <RedirectToSignIn />
      </>
    );
  }

  const onIibs = pathname === "/iibs" || pathname.startsWith("/iibs/");
  const iibsOnly = onIibs || (pathGate?.path === "iibs" && !pathGate.admin);
  const studentHome = pathGate ? homeForAccount(pathGate) : null;
  const showOnboarding = shouldShowOnboarding({
    signedIn: true,
    resolved: pathGate != null,
    admin: Boolean(pathGate?.admin),
    path: pathGate?.path ?? null,
  });
  const blocked =
    pathGate?.admin && doorReady
      ? ownerDoorBlock(pathname, currentDoor(), search)
      : pathGate && !pathGate.admin
        ? blockedDestination(pathname, pathGate, search)
        : null;
  if (blocked) return <Navigate to={blocked} />;
  const term = pathGate ? termForAccount(pathGate) : 1;
  const choosingTerm = hall && !onIibs;
  const termHome = secondTermBlock(pathname, term, choosingTerm, search);
  if (termHome) return <Navigate to={termHome} replace />;
  const secondRoom = (term === 2 || choosingTerm) && !onIibs;
  const tabRoom = choosingTerm ? "home-only" : iibsOnly ? "scripture" : "grammar";
  const verbLabWide = pathname === "/verb-lab" || pathname.startsWith("/iibs/verb-lab");
  const frame = pathname === "/admin" && rosterWide ? "max-w-none" : verbLabWide ? "max-w-6xl" : "max-w-3xl";

  return (
    <div className="min-h-dvh text-fg">
      <VisitorBeacon />
      <header className={`sticky top-0 z-20 border-b border-border bg-card transition-transform ${hideBars ? "shell-hide-top" : ""}`}>
        <div className={`mx-auto flex h-14 w-full items-center justify-between gap-2 px-3 pt-[env(safe-area-inset-top)] ${frame}`}>
          <BrandLockup linked to={studentHome ?? "/"} />
          <div className="flex min-w-0 items-center gap-0.5">
            <Link
              to="/ask"
              aria-label="Ask HaDay"
              title="Ask HaDay"
              className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground dark-seg-off"
            >
              <CircleHelp className="size-5" />
            </Link>
            <NavTip label="Answer sounds">
              <SfxToggle />
            </NavTip>
            <NavTip label="Screen">
              <ScreenLamp />
            </NavTip>
            <NavMenu
              label="More"
              icon={MoreHorizontal}
              items={moreItems(isAdmin, iibsOnly || secondRoom)}
              active={["/account", "/guide", "/rewards", "/leaderboard", "/admin", "/admin/use", "/admin/voice", "/admin/query", "/ideas", "/legal", "/credits"].includes(pathname) || pathname.startsWith("/admin")}
            />
            {secondRoom ? null : <HonorBadge honor={honor} compact className="hidden max-w-[7.5rem] sm:inline-flex" />}
            {secondRoom || !board.crown ? null : <CrownBadge compact className="hidden sm:inline-flex" />}
            <div className="account-chip min-w-0 shrink">
              <UserButton />
            </div>
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full px-4 pb-[calc(var(--nav-h)+var(--dock-h,0px)+0.75rem)] pt-6 ${frame}`}>{children}</main>
      {showOnboarding ? (
        <OnboardingWizardModal
          onPlaced={(path) => {
            setPathGate((gate) => (gate ? { ...gate, path } : gate));
          }}
        />
      ) : null}

      <nav className={`fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] transition-transform ${hideBars ? "shell-hide-bottom" : ""}`}>
        <ul className={`mx-auto grid max-w-3xl ${tabRoom === "home-only" ? "grid-cols-1" : "grid-cols-5"}`}>
          {shellTabs(tabRoom, pathname, search).map((tab) => (
            <li key={tab.label}>
              <Link
                to={tab.to}
                className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-xs font-medium ${tab.on ? "text-primary" : "text-muted"}`}
              >
                <tab.icon className="size-5" strokeWidth={tab.on ? 2.2 : 1.8} />
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh text-fg">
      <header className="sticky top-0 z-20 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <BrandLockup />
          <div className="h-8 w-8 animate-pulse rounded-full bg-surface" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 pt-6">
        <Panel>
          <p className="text-xs font-semibold tracking-[0.08em] text-primary">HaDay · HebRabbAi Mentor</p>
        </Panel>
        <div className="mt-3 h-10 w-2/3 animate-pulse rounded-[var(--radius-md)] bg-surface/80" />
        <div className="mt-3 h-16 animate-pulse rounded-[var(--radius-lg)] bg-surface/80" />
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface/80" />
          <div className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface/80" />
          <div className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface/80" />
          <div className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-surface/80" />
        </div>
      </main>
    </div>
  );
}
