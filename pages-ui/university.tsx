"use client";
import { recordRecent } from "@/lib/consent";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { toast } from "sonner";
import { WorkspaceLink as Link } from "@/components/college/workspace-link";
import { EmptyState } from "@/components/college/primitives";
import { useCollege } from "@/components/college/provider";
import { useT } from "@/components/college/i18n";
import { rememberUniversity } from "@/components/college/recent-exploration";
import { useChanceProfile } from "@/components/college/admission-chip";
import { UniversityDossier } from "@/components/college/university-dossier";
import { outcomesData } from "@/components/college/university-profile-sections";
import { profileSections, universityView } from "@/lib/university-view";
import { studentScores } from "@/lib/my-colleges";
import { readPersonalization } from "@/lib/personalize-ai";
import { hasMedia } from "@/components/college/university-media";
import { type University } from "@/lib/domain";
import { publicRequest, universityBySlug } from "@/lib/supabase/catalogue";
import { mergeHeavyProfile, type HeavyProfile } from "@/lib/profile-defer";
import { recordProviderView } from "@/services/provider-account";
import { legacyTabSection, type SectionId } from "@/lib/university-profile-data";
import type { ProfileExtras } from "@/server/profile-extras";

const hasOutcomes = (u: University) => {
  const o = outcomesData(u);
  return !!(o.tiles.length || o.earnings.length || o.snapshot.length || o.split);
};
const noExtras: ProfileExtras = { programmes: [] };

export default function UniversityPage({
  slug,
  initialUniversity,
  extras = noExtras,
  viewer,
}: {
  slug: string;
  initialUniversity?: University;
  extras?: ProfileExtras;
  /** Screenshot harness only (app/zz-u2): a signed-in student without an account. */
  viewer?: { prefs: unknown };
}) {
  const s = useCollege();
  const t = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  const [u, setU] = useState<University | undefined>(initialUniversity || s.universities.find((x) => x.slug === slug));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const owner = s.user?.id || null;
  // Recently viewed (only recorded when the student allowed personalization).
  useEffect(() => recordRecent(slug), [slug]);
  const generation = useSyncExternalStore(
    useCallback((listener) => s.accountScope.subscribe(listener), [s.accountScope]),
    () => s.accountScope.capture().generation,
    () => 0,
  );
  useEffect(() => {
    if (initialUniversity?.slug === slug) {
      setU((current) =>
        initialUniversity.deferred && current?.id === initialUniversity.id && !current.deferred ? current : initialUniversity,
      );
      setError("");
      setLoading(false);
      return;
    }
    let live = true;
    universityBySlug(slug)
      .then((row) => {
        if (live) {
          setU(row);
          setLoading(false);
        }
      })
      .catch(() => {
        if (live) {
          setError(t("up.error"));
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [slug, initialUniversity, t]);

  const universityId = u?.id;
  useEffect(() => {
    if (universityId) rememberUniversity(universityId);
    const token = { owner, generation };
    if (!universityId || !owner || !s.accountScope.isCurrent(token)) return;
    void recordProviderView(s.accountScope, universityId, token).catch(() => {
      if (s.accountScope.isCurrent(token)) toast.error(t("up.history.error"), { id: "research-history" });
    });
  }, [universityId, owner, generation, s.accountScope, t]);

  // Load deferred programme lists after page settles so Programmes tab opens instantly.
  const deferredCount = u?.deferred ? u.deferred.official_programmes + u.deferred.current_programmes : 0;
  const [near, setNear] = useState(false);
  const [heavyFailed, setHeavyFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const needHeavy = !!u?.deferred && deferredCount > 0;
  useEffect(() => {
    if (!needHeavy) return;
    const timer = window.setTimeout(() => setNear(true), 600);
    return () => window.clearTimeout(timer);
  }, [needHeavy]);
  const deferredSlug = needHeavy && near ? u!.slug : null;
  useEffect(() => {
    if (!deferredSlug) return;
    const controller = new AbortController();
    publicRequest<HeavyProfile>("slug=" + encodeURIComponent(deferredSlug) + "&part=heavy", controller.signal)
      .then((heavy) =>
        setU((current) => (current?.deferred && current.slug === deferredSlug ? mergeHeavyProfile(current, heavy) : current)),
      )
      .catch(() => {
        if (!controller.signal.aborted) setHeavyFailed(true);
      });
    return () => controller.abort();
  }, [deferredSlug, attempt]);

  const profile = useChanceProfile();
  const signedIn = !!s.user || !!viewer;
  const prefs = viewer ? viewer.prefs : s.user ? s.profile?.preferences : undefined;
  const model = useMemo(() => {
    if (!u) return null;
    const view = universityView(u, extras, { signedIn, profile, scores: studentScores(prefs), report: readPersonalization(prefs) });
    const programmes = (u.reported_programs?.length || 0) + (u.deferred ? deferredCount : 0) + extras.programmes.length;
    const listed = u.deferred ? programmes : programmes + u.university_programs.length;
    const sections = profileSections(u, view, extras, { programmes: listed > 0, media: hasMedia(u), outcomes: hasOutcomes(u) });
    return { view, sections };
  }, [u, extras, deferredCount, signedIn, profile, prefs]);

  const legacy = params.get("tab");
  const target = useMemo<SectionId | null>(() => {
    const hash = typeof window === "undefined" ? "" : window.location.hash.slice(1);
    return (legacyTabSection[legacy || ""] ?? (hash as SectionId)) || null;
  }, [legacy]);

  if (!u || !model)
    return (
      <EmptyState
        title={loading ? t("up.loading") : error || t("up.notfound")}
        description={t("up.notfound.text")}
        action={<Link href="/universities" className="button button-primary">{t("up.open.explorer")}</Link>}
      />
    );

  const dashboard = pathname.startsWith("/dashboard");
  return (
    <UniversityDossier
      university={u}
      view={model.view}
      extras={extras}
      sections={model.sections}
      initialTarget={target}
      signedIn={signedIn}
      dashboard={dashboard}
      deferredCount={deferredCount}
      heavyFailed={heavyFailed}
      onRetryHeavy={() => {
        setHeavyFailed(false);
        setAttempt((n) => n + 1);
      }}
    />
  );
}
