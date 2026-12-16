"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  MapPin,
  Phone,
  Play,
  Plus,
  Search,
  Sparkles,
  Wallet,
} from "lucide-react";
import { WorkspaceLink as Link } from "./workspace-link";
import { SaveButton } from "./save-button";
import { UniversityLogo } from "./primitives";
import { CoverageBadge, VerifiedMark } from "./essentials-check";
import { FitPicker, RequirementChecklist, ScoreBars, fitLabel, useMyColleges } from "./my-colleges";
import { useChanceProfile } from "./admission-chip";
import { useCollege } from "./provider";
import { useI18n } from "./i18n";
import { DataGaps } from "./data-gaps";
import { UniversityMedia, hasMedia } from "./university-media";
import {
  ApplyBody,
  CheckedLine,
  CostsBody,
  FaqBody,
  GuidesBody,
  OutcomesBody,
  RankingsBody,
  ScholarshipsBody,
  SourcesLine,
  applyChecked,
  costsChecked,
  outcomesData,
} from "./university-profile-sections";
import { countryName, currency, type University } from "@/lib/domain";
import type { MessageKey } from "@/lib/i18n/messages";
import { displayName } from "@/lib/university-display-name";
import { establishedYear, institutionType } from "@/lib/institution-facts";
import { profileKeyFacts, type KeyFactId } from "@/lib/profile-key-facts";
import { campusPhotos, glanceModel, type SectionId } from "@/lib/university-profile-data";
import { campusAssets } from "@/lib/university-assets";
import { chanceFor, type ChanceProfile } from "@/lib/admission-chance";
import { scoreBands, studentScores, suggestedFit, type StudentScores } from "@/lib/my-colleges";
import { formatDay, relativeDays, type ReportNote, type UniversityView, type WhereView } from "@/lib/university-view";
import { essayPromptsFor } from "@/lib/essay-prompts";
import type { ProfileExtras } from "@/server/profile-extras";
import "./university-profile.css";
import "./university-dossier.css";

const ProgramLibrary = dynamic(() => import("@/components/college/program-library").then((m) => m.ProgramLibrary), {
  loading: () => <p className="up-note" role="status">Loading programmes…</p>,
});

export type DossierTab = "overview" | "admissions" | "rankings" | "costs" | "programmes" | "campus";

const FACT_LABELS: Record<KeyFactId, MessageKey> = {
  rank: "uni.fact.rank",
  tuition: "uni.fact.tuition",
  admission: "uni.fact.admission",
  sat: "oc.fact.sat",
  english: "uni.fact.english",
  deadline: "uni.fact.deadline",
};

const DOT: Record<string, string> = { reach: "is-reach", target: "is-target", likely: "is-likely", unknown: "" };

const REASON: Record<WhereView["reason"], MessageKey> = {
  verified: "u2.where.r.verified",
  member: "u2.where.r.member",
  institution: "u2.where.r.institution",
  region: "u2.where.r.region",
  country: "u2.where.r.country",
  fallback: "u2.where.r.fallback",
};
const OPEN: Record<NonNullable<WhereView["official"]>["kind"], MessageKey> = {
  apply: "u2.where.open.apply",
  admissions: "u2.where.open.admissions",
  website: "u2.where.open.website",
};

const parseNum = (v: string, min: number, max: number): number | undefined => {
  if (!v.trim()) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

const compactNum = (n?: number | null) => {
  if (n == null || !Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 10_000) return (n / 1_000).toFixed(0) + "K";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString("en-US");
};

const safeHex = (c?: string | null) => (c && /^#[0-9a-f]{6}$/i.test(c) ? c : null);

function cleanSummary(u: University): string | null {
  const raw = u.history?.history || u.description?.trim() || null;
  if (!raw) return null;
  if (/Explore its admissions, published research and official application resources\.$/.test(raw) || /^Explore .+ official resources\.?$/.test(raw)) return null;
  // Trim cleanly at sentence boundary (~190 chars) so we never chop mid-word ("It wa...")
  if (raw.length <= 200) return raw;
  const sentences = raw.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    let acc = sentences[0].trim();
    if (acc.length < 130 && sentences[1] && (acc.length + sentences[1].length) <= 230) {
      acc += " " + sentences[1].trim();
    }
    return acc;
  }
  return raw.slice(0, 195).replace(/\s+\S*$/, "") + ".";
}

function mapInitialTab(target: SectionId | null): DossierTab {
  switch (target) {
    case "apply":
      return "admissions";
    case "rankings":
      return "rankings";
    case "costs":
    case "scholarships":
      return "costs";
    case "programmes":
    case "outcomes":
      return "programmes";
    case "media":
    case "faq":
      return "campus";
    default:
      return "overview";
  }
}

/* ── SVG Data Visualizations ──────────────────────────────────────────────── */
function AcceptanceDonut({ rate, label }: { rate: number; label: string }) {
  const clamped = Math.min(100, Math.max(0.5, rate));
  const r = 34;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  return (
    <div className="ud-donut" aria-label={`${label}: ${rate}%`}>
      <svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true">
        <circle className="ud-donut-track" cx="42" cy="42" r={r} />
        <circle
          className="ud-donut-fill"
          cx="42"
          cy="42"
          r={r}
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 42 42)"
        />
      </svg>
      <div className="ud-donut-center">
        <strong>{rate < 10 ? rate.toFixed(1) : Math.round(rate)}%</strong>
        <span>admit</span>
      </div>
    </div>
  );
}

function MiniRing({ pct, label, sub }: { pct: number; label: string; sub?: string }) {
  const clamped = Math.min(100, Math.max(1, pct));
  const r = 20;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  return (
    <div className="ud-miniring">
      <svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true">
        <circle className="ud-donut-track" cx="25" cy="25" r={r} />
        <circle
          className="ud-donut-fill"
          cx="25"
          cy="25"
          r={r}
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 25 25)"
        />
      </svg>
      <div>
        <strong>{Math.round(pct)}%</strong>
        <span>{label}</span>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

function PillarScoreChart({
  title,
  badge,
  overall,
  pillars,
  sourceUrl,
}: {
  title: string;
  badge?: string | null;
  overall?: number | null;
  pillars: { key: string; label: string; score: number; rank?: string }[];
  sourceUrl: string;
}) {
  return (
    <article className="ud-card">
      <header className="ud-card-head">
        <div>
          <h3>{title}</h3>
          {overall != null && <span className="ud-sub-metric">Overall score <b>{overall}</b> / 100</span>}
        </div>
        <div className="ud-card-head-right">
          {badge && <span className="ud-rank-pill">#{badge.replace(/^#/, "")}</span>}
          <a className="up-src" href={sourceUrl} target="_blank" rel="noreferrer">Source</a>
        </div>
      </header>
      <ul className="ud-pillars">
        {pillars.map((p) => (
          <li key={p.key}>
            <div className="ud-pillar-top">
              <span className="ud-pillar-name">{p.label}</span>
              <span className="ud-pillar-vals">
                <b>{p.score.toFixed(1)}</b>
                {p.rank && <small>#{p.rank}</small>}
              </span>
            </div>
            <div className="ud-pillar-bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, Math.max(2, p.score))}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

/* ── Main Engineered Tabbed Bento Dossier ────────────────────────────────── */
export function UniversityDossier({
  university: u,
  view,
  extras,
  sections,
  initialTarget,
  signedIn,
  dashboard,
  deferredCount,
  heavyFailed,
  onRetryHeavy,
}: {
  university: University;
  view: UniversityView;
  extras: ProfileExtras;
  sections: SectionId[];
  initialTarget: SectionId | null;
  signedIn: boolean;
  dashboard: boolean;
  deferredCount: number;
  heavyFailed: boolean;
  onRetryHeavy: () => void;
}) {
  const { t, lang } = useI18n();
  const s = useCollege();
  const savedProfile = useChanceProfile();
  const { entries, setFit } = useMyColleges();

  const [tab, setTab] = useState<DossierTab>(() => mapInitialTab(initialTarget));
  const [satDraft, setSatDraft] = useState("");
  const [ieltsDraft, setIeltsDraft] = useState("");
  const [subjectQuery, setSubjectQuery] = useState("");
  const [photoBroken, setPhotoBroken] = useState(false);

  const name = displayName(u.name);
  const shortName = u.short_name || name;
  const inCompare = s.compare.includes(u.id);
  const kind = institutionType(u) ?? extras.facts?.type?.value ?? null;
  const founded = establishedYear(u) ?? extras.facts?.founded?.year ?? null;
  const facts = useMemo(() => profileKeyFacts(u), [u]);
  const summary = useMemo(() => cleanSummary(u), [u]);
  const photos = useMemo(() => campusPhotos(u), [u]);
  const heroPhoto = photos[0];
  const glance = useMemo(() => glanceModel(u, extras), [u, extras]);
  const out = useMemo(() => outcomesData(u), [u]);
  const prompts = useMemo(() => essayPromptsFor(u), [u]);
  const insights = u.insights;
  const brand = safeHex(u.brand_color);

  // Live "You vs Admitted" state (pre-filled from signed-in account, interactive for all)
  const savedScores = useMemo<StudentScores>(() => (signedIn ? studentScores(s.profile?.preferences) : {}), [signedIn, s.profile?.preferences]);
  const activeSat = parseNum(satDraft, 400, 1600) ?? savedProfile?.sat ?? savedScores.sat;
  const activeIelts = parseNum(ieltsDraft, 0, 9) ?? savedProfile?.ielts ?? savedScores.ielts;
  const hasDraft = satDraft.trim() !== "" || ieltsDraft.trim() !== "";

  const liveProfile = useMemo<ChanceProfile>(
    () => ({
      ...(signedIn && savedProfile ? savedProfile : {}),
      ...(activeSat != null ? { sat: activeSat } : {}),
      ...(activeIelts != null ? { ielts: activeIelts } : {}),
    }),
    [signedIn, savedProfile, activeSat, activeIelts],
  );
  const liveScores = useMemo<StudentScores>(
    () => ({
      ...savedScores,
      ...(activeSat != null ? { sat: activeSat } : {}),
      ...(activeIelts != null ? { ielts: activeIelts } : {}),
    }),
    [savedScores, activeSat, activeIelts],
  );

  const hasAnyScore = liveProfile.sat != null || liveProfile.act != null || liveProfile.ielts != null || liveProfile.toefl != null;
  const liveChance = useMemo(() => chanceFor(liveProfile, u), [liveProfile, u]);
  const bands = useMemo(() => scoreBands(u, liveScores), [u, liveScores]);

  const rows = view.checklist;
  const entry = entries[u.id];
  const done = rows.filter((r) => entry?.done?.includes(r.id)).length;
  const left = rows.length - done;
  const checklistPct = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;

  // Funnel numbers — single consistent admit rate across hero, pills, and donut
  const applicants = u.cds?.applicants?.total ?? u.admission_summary?.applicants ?? null;
  const admitted = u.cds?.admitted?.total ?? u.admission_summary?.admitted ?? null;
  const enrolled = u.cds?.enrolled_first_year ?? u.admission_summary?.enrolled ?? null;
  const funnelPct = applicants && admitted ? Math.round((admitted / applicants) * 1000) / 10 : null;
  const admitRate = liveChance.rate != null ? Math.round(liveChance.rate * 10) / 10 : funnelPct;
  const yieldPct = admitted && enrolled ? Math.round((enrolled / admitted) * 1000) / 10 : null;
  const enrolledShare = applicants && enrolled ? Math.max((enrolled / applicants) * 100, 1.8) : 0;
  const admittedOtherShare = applicants && admitted ? Math.max(((admitted - (enrolled || 0)) / applicants) * 100, enrolled ? 1 : 2.5) : 0;

  // Cost snapshot — always matches hero verified tuition & consistent math
  const cModel = view.costs;
  const heroTuitionFact = facts.find((f) => f.id === "tuition");
  const verifiedIntlTuition = u.costs
    ?.filter((c) => !c.program_id && c.category === "tuition" && c.period === "year" && c.student_category === "international" && c.verification_status === "verified" && Number.isFinite(c.amount) && c.amount > 0)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];
  const tuitionAmt = verifiedIntlTuition?.amount ?? cModel.tuition?.amount ?? null;
  const tuitionCur = verifiedIntlTuition?.currency ?? cModel.tuition?.currency ?? "USD";
  const livingSum = cModel.living.filter((l) => l.currency === tuitionCur).reduce((acc, l) => acc + l.amount, 0);
  const totalAmt = tuitionAmt != null && livingSum > 0 ? tuitionAmt + livingSum : (cModel.total?.currency === tuitionCur ? cModel.total.amount : null);
  const tuitionShare = totalAmt && tuitionAmt ? Math.min(92, Math.max(12, (tuitionAmt / totalAmt) * 100)) : 70;
  void heroTuitionFact;

  // Research impact (OpenAlex live insights OR embedded research_identity)
  const researchStats = insights?.research_stats || (u.research_identity ? {
    works: u.research_identity.works_count,
    citations: u.research_identity.cited_by_count,
    source_url: u.research_identity.source_url,
  } : null);

  // Subject rankings + offered subjects
  const subjectRanks = insights?.subject_ranks || [];
  const filteredSubjectRanks = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase();
    return q ? subjectRanks.filter((r) => r.field.toLowerCase().includes(q)) : subjectRanks;
  }, [subjectRanks, subjectQuery]);

  // Programme count badge
  const programmeCount =
    (u.reported_programs?.length || 0) +
    (u.deferred ? deferredCount : u.university_programs.length) +
    extras.programmes.length;

  const pctFmt = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 1 });
  const showSatInput = bands.some((b) => b.test === "SAT") || u.country_code === "US";
  const showIeltsInput = bands.some((b) => b.test === "IELTS") || liveChance.english?.test === "IELTS" || !showSatInput;

  // Verdict text — tool-like calculator header when no score entered yet
  let verdictTone = "";
  let verdictTitle = "Admission chances & test scores";
  let verdictHint = "Enter your SAT or IELTS score to plot yourself against admitted students.";
  if (hasAnyScore) {
    if (liveChance.category === "unknown") {
      verdictTone = liveChance.english?.meets === false ? "is-reach" : liveChance.english?.meets ? "is-likely" : "";
      verdictTitle = t(liveChance.english?.meets === false ? "u2.ch.eng.short" : liveChance.english?.meets ? "u2.ch.eng.ok" : "u2.ch.eng.check");
      verdictHint = t("u2.ch.norate", { name: shortName });
    } else {
      verdictTone = DOT[liveChance.category] || "";
      verdictTitle = t(("pf.ch." + liveChance.category) as MessageKey);
      verdictHint = t(("pf.ch." + liveChance.category + ".hint") as MessageKey);
    }
  } else if (signedIn) {
    verdictTitle = t("u2.ch.noscores.title");
    verdictHint = t("u2.ch.noscores.text");
  }

  // Sync URL hash when switching tabs
  const switchTab = (next: DossierTab) => {
    setTab(next);
    if (typeof window !== "undefined") {
      history.replaceState(null, "", next === "overview" ? window.location.pathname + window.location.search : "#" + next);
    }
  };
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1) as DossierTab | SectionId;
      if (["overview", "admissions", "rankings", "costs", "programmes", "campus"].includes(h)) {
        setTab(h as DossierTab);
      } else if (h) {
        setTab(mapInitialTab(h as SectionId));
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const tabs: { id: DossierTab; label: string; count?: number | string; icon: React.ReactNode }[] = [
    { id: "overview", label: t("up.nav.overview"), icon: <Compass size={14} aria-hidden="true" /> },
    { id: "admissions", label: t("up.nav.apply"), count: prompts ? prompts.items.length : undefined, icon: <FileText size={14} aria-hidden="true" /> },
    {
      id: "rankings",
      label: t("up.nav.rankings"),
      count: subjectRanks.length > 0 ? subjectRanks.length : view.positions.length || undefined,
      icon: <Award size={14} aria-hidden="true" />,
    },
    {
      id: "costs",
      label: t("up.nav.costs"),
      count: extras.scholarships?.length ? extras.scholarships.length : undefined,
      icon: <Wallet size={14} aria-hidden="true" />,
    },
    {
      id: "programmes",
      label: t("up.nav.programmes"),
      count: programmeCount > 0 ? programmeCount : undefined,
      icon: <GraduationCap size={14} aria-hidden="true" />,
    },
    { id: "campus", label: t("up.nav.media"), icon: <Building2 size={14} aria-hidden="true" /> },
  ];

  // QS YoY rank delta
  const qsDelta = useMemo(() => {
    const cur = insights?.qs2027?.rank ? parseInt(insights.qs2027.rank, 10) : NaN;
    const prev = insights?.qs2027?.prev_rank ? parseInt(insights.qs2027.prev_rank, 10) : NaN;
    if (!Number.isFinite(cur) || !Number.isFinite(prev)) return null;
    return prev - cur; // positive = improved
  }, [insights?.qs2027]);

  const w = view.where;
  const direct = w.platform.id === "direct";

  const rootStyle = undefined as CSSProperties | undefined;
  void brand;

  return (
    <div
      className="up-page ud-root"
      data-shell={dashboard ? "dashboard" : "public"}
      data-signed-in={signedIn ? "true" : "false"}
      style={rootStyle}
    >
      {/* ── LAYER 1: Clean Editorial Split Hero ──────────────────────────── */}
      <header className="ud-hero">
        <div className="ud-hero-top">
          <Link className="up-back" href="/universities">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{t("up.back")}</span>
          </Link>
          <div className="ud-hero-badges">
            {insights?.qs2027?.research && <span className="ud-meta-pill">{insights.qs2027.research} research</span>}
            <CoverageBadge university={u} compact />
          </div>
        </div>

        <div className={"ud-hero-body" + (heroPhoto && !photoBroken ? " has-photo" : "")}>
          <div className="ud-hero-left">
            <div className="ud-hero-id">
              <UniversityLogo university={u} size="xl" />
              <div className="ud-hero-titles">
                <h1>
                  {name} <VerifiedMark university={u} />
                </h1>
                <p className="ud-place">
                  <MapPin size={13} aria-hidden="true" />
                  <span>
                    {[u.city, countryName(u.country_code)].filter(Boolean).join(", ")}
                    {kind ? ` · ${kind}` : ""}
                    {founded ? ` · ${t("up.founded", { year: founded })}` : ""}
                  </span>
                </p>
              </div>
            </div>

            {summary && <p className="ud-summary">{summary}</p>}

            <div className="ud-hero-actions">
              <SaveButton id={u.id} />
              <button type="button" className="up-btn" aria-pressed={inCompare} onClick={() => s.toggleCompare(u.id)}>
                {inCompare ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                {t("up.compare")}
              </button>
              <a
                className="up-btn"
                rel="nofollow"
                href={"/dashboard/assistant?ask=" + encodeURIComponent(t("up.askai.q", { name: u.name }))}
              >
                <Sparkles size={14} aria-hidden="true" />
                {t("up.askai")}
              </a>
              {u.website && (
                <a className="up-btn is-primary" href={u.website} target="_blank" rel="noreferrer">
                  {t("uni.next.website")} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {signedIn && s.user && (
                <div className="ud-hero-fit">
                  <FitPicker id={u.id} size="sm" value={entry?.fit} suggested={suggestedFit(u)} onChange={(fit) => void setFit(u.id, fit)} />
                </div>
              )}
            </div>
          </div>

          {heroPhoto && !photoBroken && (
            <button type="button" className="ud-hero-photo" onClick={() => switchTab("campus")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={campusAssets[heroPhoto.url] || heroPhoto.url}
                alt={name + " campus"}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setPhotoBroken(true)}
              />
              <span className="ud-hero-photo-tag">
                <Camera size={12} aria-hidden="true" />
                {photos.length > 1 ? `${photos.length} photos` : "Campus"}
              </span>
            </button>
          )}
        </div>

        {/* Engineered 6-column KPI strip */}
        {facts.length > 0 && (
          <dl className="ud-kpis" aria-label={t("uni.facts.label")}>
            {facts.map((f) => {
              const detail = f.detail.map((p) => (typeof p === "string" ? p : t(("uni.note." + p.t) as MessageKey))).join(" · ");
              return (
                <div key={f.id}>
                  <dt>{t(FACT_LABELS[f.id])}</dt>
                  <dd>
                    <strong>
                      {f.valueKey ? t(f.valueKey) : f.value}
                      {f.id === "rank" && qsDelta != null && qsDelta !== 0 && (
                        <em className={qsDelta > 0 ? "ud-delta is-up" : "ud-delta is-down"}>
                          {qsDelta > 0 ? `▲${qsDelta}` : `▼${Math.abs(qsDelta)}`}
                        </em>
                      )}
                    </strong>
                    {detail && <span>{detail}</span>}
                    {f.href && (
                      <a className="up-src" href={f.href} target="_blank" rel="noreferrer">
                        {t("up.source")}
                      </a>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </header>

      {/* ── LAYER 2: Engineered Tab Workspace Navigation ─────────────────── */}
      <nav className="ud-tabs" role="tablist" aria-label={t("up.nav.label")}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={"ud-tab" + (tab === item.id ? " is-active" : "")}
            onClick={() => switchTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.count != null && <b className="ud-tab-count">{item.count}</b>}
          </button>
        ))}
      </nav>

      {/* ── LAYER 3: Tab Panels ──────────────────────────────────────────── */}

      {/* TAB 1: OVERVIEW (Engineered Bento Dashboard — the matter first) */}
      {tab === "overview" && (
        <div className="ud-panel" role="tabpanel">
          {/* Row 1: Admissions & Live Fit (Left) + Apply & Checklist (Right) */}
          <div className="ud-bento-main">
            <section className={"ud-card ud-fit-card " + verdictTone}>
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">{t("u2.ch.title")}</span>
                  <h2 className={"ud-verdict-title " + verdictTone}>
                    <i aria-hidden="true" />
                    {verdictTitle}
                  </h2>
                </div>
                <div className="ud-score-inputs" aria-label="Test your scores">
                  {showSatInput && (
                    <label className="up-score-field">
                      <span>SAT</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={400}
                        max={1600}
                        step={10}
                        placeholder={savedProfile?.sat ? String(savedProfile.sat) : "1500"}
                        value={satDraft}
                        onChange={(e) => setSatDraft(e.target.value)}
                        aria-label="Your SAT score"
                      />
                    </label>
                  )}
                  {showIeltsInput && (
                    <label className="up-score-field">
                      <span>IELTS</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={9}
                        step={0.5}
                        placeholder={savedProfile?.ielts ? String(savedProfile.ielts) : "7.0"}
                        value={ieltsDraft}
                        onChange={(e) => setIeltsDraft(e.target.value)}
                        aria-label="Your IELTS score"
                      />
                    </label>
                  )}
                  {hasDraft && (
                    <button type="button" className="up-score-reset" onClick={() => { setSatDraft(""); setIeltsDraft(""); }} aria-label="Reset scores">
                      ×
                    </button>
                  )}
                </div>
              </header>

              <p className="ud-muted-copy">{verdictHint}</p>

              {/* Status chips — only show non-redundant personal match signals */}
              {(hasAnyScore || signedIn || !signedIn) && (
                <div className="ud-chips-row">
                  {hasAnyScore && liveChance.english && (
                    <span className={"up-chip " + (liveChance.english.meets === false ? "is-short" : liveChance.english.meets ? "is-ok" : "")}>
                      {t(liveChance.english.meets === false ? "pf.ch.english.below" : liveChance.english.meets ? "pf.ch.english.meets" : "pf.ch.english.min", {
                        test: liveChance.english.test,
                        min: liveChance.english.minimum,
                      })}
                    </span>
                  )}
                  {signedIn && liveChance.overBudget && liveChance.tuition != null && (
                    <span className="up-chip is-short">
                      {t("pf.ch.budget.over", { tuition: currency(liveChance.tuition, "USD") })}
                    </span>
                  )}
                  {signedIn && rows.length > 0 && (
                    <span className={"up-chip up-chip-prog" + (done === rows.length ? " is-ok" : "")}>
                      <CheckCircle2 size={12} aria-hidden="true" />
                      {done}/{rows.length} ready
                      <span className="up-prog-track" aria-hidden="true"><span style={{ width: `${checklistPct}%` }} /></span>
                    </span>
                  )}
                  {!signedIn && (
                    <Link className="ud-inline-cta" rel="nofollow" href={"/auth/sign-in?next=" + encodeURIComponent("/university/" + u.slug)}>
                      Save scores across all colleges <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}

              {/* Visual SVG Acceptance Donut + Funnel side by side */}
              {(admitRate != null || (applicants && admitted)) && (
                <div className="ud-visual-adm">
                  {admitRate != null && <AcceptanceDonut rate={admitRate} label={t("uni.fact.admission")} />}
                  <div className="ud-visual-adm-right">
                    {applicants && admitted ? (
                      <>
                        <div className="ud-funnel-bar-wrap">
                          <div className="ud-funnel-bar" aria-hidden="true">
                            {enrolled ? <span className="is-enrolled" style={{ width: `${enrolledShare}%` }} /> : null}
                            <span className="is-admitted" style={{ width: `${admittedOtherShare}%` }} />
                          </div>
                        </div>
                        <dl className="ud-mini-funnel">
                          <div>
                            <dt><i className="is-total" />{t("ud.snap.applicants")}</dt>
                            <dd>{applicants.toLocaleString("en-US")}</dd>
                          </div>
                          <div>
                            <dt><i className="is-admitted" />{t("ud.snap.admitted")}</dt>
                            <dd>{admitted.toLocaleString("en-US")}</dd>
                          </div>
                          {enrolled ? (
                            <div>
                              <dt><i className="is-enrolled" />{t("ud.snap.enrolled")}</dt>
                              <dd>{enrolled.toLocaleString("en-US")}{yieldPct != null ? <small>{yieldPct}% yield</small> : null}</dd>
                            </div>
                          ) : null}
                        </dl>
                      </>
                    ) : (
                      <div className="ud-adm-fallback">
                        <strong>{pctFmt(admitRate!)}% {t("u2.ch.rate")}</strong>
                        <span>Enter your SAT or IELTS score above to check your personal match against published ranges.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Plotted 25th-75th Score Range Bars */}
              {bands.length > 0 && (
                <div className="ud-scorebars-box">
                  <ScoreBars bands={bands} />
                </div>
              )}

              {view.report && <ReportBanner note={view.report} />}
            </section>

            {/* Right: Apply & Deadlines + Compact Checklist */}
            <aside className="ud-side-stack">
              <section className="ud-card ud-apply-card">
                <span className="ud-kicker">{t("u2.where.title")}</span>
                <h3 className="uq-platform">
                  {direct ? w.portal || t("u2.where.direct") : w.platform.url ? (
                    <a href={w.platform.url} target="_blank" rel="noreferrer">{w.platform.name}</a>
                  ) : w.platform.name}
                  {!direct && w.portal && <small>{t("u2.where.then", { portal: w.portal })}</small>}
                </h3>
                <p className="uq-reason">
                  {t(REASON[w.reason], { country: countryName(u.country_code) })}
                  {w.reasonSource && (
                    <> · <a className="up-src" href={w.reasonSource} target="_blank" rel="noreferrer">{t("up.source")}</a></>
                  )}
                </p>

                {w.deadline ? (
                  <div className="uq-deadline">
                    <CalendarDays size={16} aria-hidden="true" />
                    <div>
                      <strong>{formatDay(w.deadline.date, lang)}</strong>
                      <span>{w.deadline.title}</span>
                    </div>
                    <em className={w.deadline.days <= 30 ? "is-soon" : undefined}>{relativeDays(w.deadline.days, lang)}</em>
                  </div>
                ) : w.lastCycle ? (
                  <div className="uq-deadline is-past">
                    <CalendarDays size={16} aria-hidden="true" />
                    <div>
                      <strong>{formatDay(w.lastCycle.date, lang)}</strong>
                      <span>{w.lastCycle.title}</span>
                    </div>
                    <em>{t("u2.where.last")}</em>
                  </div>
                ) : (
                  <p className="uq-quiet">{w.deadlineText || t("u2.where.nodate")}</p>
                )}

                {(w.fee || w.alternatives.length > 0) && (
                  <p className="uq-quiet">
                    {[
                      w.fee ? t("u2.where.fee", { fee: currency(w.fee.amount, w.fee.currency) }) : null,
                      w.alternatives.length ? t("u2.where.also", { names: w.alternatives.map((a) => a.name).join(", ") }) : null,
                    ].filter(Boolean).join(" · ")}
                  </p>
                )}

                <div className="ud-side-actions">
                  {w.official && (
                    <a className="up-btn is-primary" href={w.official.url} target="_blank" rel="noreferrer">
                      {t(OPEN[w.official.kind])} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                  <Link className="up-btn" rel="nofollow" href={"/dashboard/application-practice?u=" + encodeURIComponent(u.slug)}>
                    <Play size={13} aria-hidden="true" /> {t("u2.where.practise")}
                  </Link>
                </div>
              </section>

              <section className="ud-card ud-checklist-card">
                <div className="up-rail-head">
                  <div>
                    <span className="ud-kicker">{t("u2.need.title")}</span>
                    <h3>{signedIn ? (left ? t("u2.need.left", { n: left }) : t("u2.need.done")) : t("u2.need.count", { n: rows.length })}</h3>
                  </div>
                  {signedIn && rows.length > 0 && <span className="up-rail-count">{done}/{rows.length}</span>}
                </div>
                <RequirementChecklist university={u} rows={rows.slice(0, 5)} interactive />
                {rows.length > 5 && (
                  <button type="button" className="ud-text-link" onClick={() => switchTab("admissions")}>
                    All {rows.length} requirements & essays <ArrowRight size={13} aria-hidden="true" />
                  </button>
                )}
              </section>
            </aside>
          </div>

          {/* Row 2: 3-Column Engineered Bento Strip (Subject Ranks | Costs & Aid | Research & Outcomes) */}
          <div className="ud-bento-3">
            {/* Card A: Subject-Specific Rankings ("Yo'nalish") */}
            <article className="ud-card">
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">Subject rankings</span>
                  <h3>Top fields & majors</h3>
                </div>
                <button type="button" className="ud-text-link" onClick={() => switchTab("rankings")}>
                  All <ArrowRight size={13} aria-hidden="true" />
                </button>
              </header>
              {subjectRanks.length > 0 ? (
                <ul className="ud-subj-mini">
                  {subjectRanks.slice(0, 6).map((sr) => (
                    <li key={sr.field}>
                      <span className={"ud-rank-badge" + (sr.rank <= 10 ? " is-top10" : sr.rank <= 50 ? " is-top50" : "")}>
                        #{sr.rank}
                      </span>
                      <span className="ud-subj-name">{sr.field}</span>
                      <small>{compactNum(sr.top_papers)} top papers</small>
                    </li>
                  ))}
                </ul>
              ) : u.publisher_students?.subjects?.length ? (
                <ul className="up-tags ud-compact-tags">
                  {u.publisher_students.subjects.slice(0, 10).map((sub) => <li key={sub}>{sub}</li>)}
                </ul>
              ) : (
                <p className="ud-empty-note">Subject rankings are listed when published by OpenAlex or THE for this university.</p>
              )}
            </article>

            {/* Card B: Cost & Aid Visual Snapshot */}
            <article className="ud-card">
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">Cost & financial aid</span>
                  <h3>Annual budget</h3>
                </div>
                <button type="button" className="ud-text-link" onClick={() => switchTab("costs")}>
                  Breakdown <ArrowRight size={13} aria-hidden="true" />
                </button>
              </header>
              {tuitionAmt != null ? (
                <div className="ud-cost-snap">
                  <div className="ud-cost-big">
                    <strong>{currency(tuitionAmt, tuitionCur)}</strong>
                    <span>international tuition / yr</span>
                  </div>
                  {totalAmt != null && livingSum > 0 && (
                    <>
                      <div className="ud-stackbar" aria-hidden="true">
                        <span className="is-tuition" style={{ width: `${tuitionShare}%` }} />
                        <span className="is-living" style={{ width: `${100 - tuitionShare}%` }} />
                      </div>
                      <dl className="ud-cost-legend">
                        <div>
                          <dt><i className="is-tuition" />Tuition</dt>
                          <dd>{currency(tuitionAmt, tuitionCur)}</dd>
                        </div>
                        <div>
                          <dt><i className="is-living" />Living & fees</dt>
                          <dd>{currency(livingSum, tuitionCur)}</dd>
                        </div>
                        <div>
                          <dt>Est. total</dt>
                          <dd><b>{currency(totalAmt, tuitionCur)}</b></dd>
                        </div>
                      </dl>
                    </>
                  )}
                  {cModel.netPrice?.average && (
                    <p className="ud-cost-net">
                      Avg. net price after aid: <b>{currency(cModel.netPrice.average, "USD")}</b>
                    </p>
                  )}
                  <div className="ud-mini-links">
                    {u.net_price_url && (
                      <a href={u.net_price_url} target="_blank" rel="noreferrer">
                        Net Price Calculator <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                    {extras.scholarships?.length ? (
                      <button type="button" className="ud-text-link" onClick={() => switchTab("costs")}>
                        {extras.scholarships.length} {extras.scholarships.length === 1 ? "scholarship" : "scholarships"}
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="ud-empty-note">International tuition is not published yet. Check the official fees page for current rates.</p>
              )}
            </article>

            {/* Card C: Research Impact & Graduate Outcomes */}
            <article className="ud-card">
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">Outcomes & research</span>
                  <h3>Impact & campus</h3>
                </div>
                <button type="button" className="ud-text-link" onClick={() => switchTab("programmes")}>
                  Details <ArrowRight size={13} aria-hidden="true" />
                </button>
              </header>

              {(u.us_current?.grad_rate || u.scorecard?.completion_6yr_pct || u.scorecard?.retention_pct) && (
                <div className="ud-rings-row">
                  {(u.us_current?.grad_rate || u.scorecard?.completion_6yr_pct) && (
                    <MiniRing
                      pct={u.us_current?.grad_rate ? u.us_current.grad_rate * 100 : u.scorecard!.completion_6yr_pct!}
                      label="Grad rate"
                      sub="6-year"
                    />
                  )}
                  {u.scorecard?.retention_pct && (
                    <MiniRing pct={u.scorecard.retention_pct} label="Retention" sub="1st year" />
                  )}
                </div>
              )}

              <dl className="ud-stat-list">
                {out.earnings.length > 0 && (
                  <div>
                    <dt>Median earnings (10 yr)</dt>
                    <dd>{currency(out.earnings[out.earnings.length - 1][1], "USD")}</dd>
                  </div>
                )}
                {researchStats?.works && (
                  <div>
                    <dt>Published research</dt>
                    <dd>{compactNum(researchStats.works)} works</dd>
                  </div>
                )}
                {researchStats?.citations && (
                  <div>
                    <dt>Total citations</dt>
                    <dd>{compactNum(researchStats.citations)}</dd>
                  </div>
                )}
                {researchStats?.h_index && (
                  <div>
                    <dt>OpenAlex h-index</dt>
                    <dd>{researchStats.h_index.toLocaleString("en-US")}</dd>
                  </div>
                )}
                {researchStats?.impact_2yr != null && (
                  <div>
                    <dt>2-yr citation impact</dt>
                    <dd>{researchStats.impact_2yr}</dd>
                  </div>
                )}
              </dl>
            </article>
          </div>

          {/* Row 3: Clean At-a-Glance (no orphan Motto box) + Known For */}
          {(glance.tiles.length > 0 || u.history?.known_for?.length) && (
            <section className="ud-card">
              <header className="ud-card-head">
                <div>
                  <h3>{t("ud.glance.title")}</h3>
                  {glance.tiles.find((x) => x.id === "motto") && (
                    <p className="ud-motto-line">“{glance.tiles.find((x) => x.id === "motto")!.value}”</p>
                  )}
                </div>
                {u.history?.sources?.[0]?.url && (
                  <a className="up-src" href={u.history.sources[0].url} target="_blank" rel="noreferrer">{t("up.source")}</a>
                )}
              </header>
              {glance.tiles.filter((x) => x.id !== "motto").length > 0 && (
                <dl className="up-stats up-stats-dense ud-glance-grid">
                  {glance.tiles.filter((x) => x.id !== "motto").map((x) => (
                    <div key={x.id}>
                      <dt>{x.id === "students" ? t("up.stat.students") : x.id === "intl" ? t("up.stat.intl") : x.id === "staff" ? t("ud.stat.staff") : x.id === "ratio" ? t("up.stat.ratio") : x.id === "founded" ? t("ud.stat.founded") : x.id === "type" ? t("ud.stat.type") : x.id === "campus" ? t("up.stat.campus") : t("ud.stat.endowment")}</dt>
                      <dd>
                        {x.valueKey ? t(x.valueKey) : x.value}
                        {x.note && <small>{x.note}</small>}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {!!u.history?.known_for?.length && (
                <ul className="up-tags ud-known-tags">
                  {u.history.known_for.slice(0, 10).map((k) => <li key={k}>{k}</li>)}
                </ul>
              )}
            </section>
          )}
        </div>
      )}

      {/* TAB 2: ADMISSIONS, DEADLINES & ESSAYS */}
      {tab === "admissions" && (
        <div className="ud-panel" role="tabpanel">
          <div className="ud-bento-main">
            <div className="ud-main-stack">
              <section className="ud-card">
                <header className="ud-card-head">
                  <h2>{t("up.nav.apply")}</h2>
                </header>
                <ApplyBody university={u} model={view.apply} />
                <CheckedLine date={applyChecked(u)} />
              </section>

              {prompts && (
                <section className="ud-card">
                  <header className="ud-card-head">
                    <div>
                      <span className="ud-kicker">Essays · {prompts.cycle}</span>
                      <h2>{prompts.title}</h2>
                    </div>
                    <div className="ud-card-head-right">
                      <Link className="up-btn" rel="nofollow" href="/dashboard/prepare?section=Writing">
                        <BookOpen size={13} aria-hidden="true" /> Open Writing Desk
                      </Link>
                      <a className="up-src" href={prompts.source_url} target="_blank" rel="noreferrer">{t("up.source")}</a>
                    </div>
                  </header>
                  {prompts.note && <p className="ud-muted-copy">{prompts.note}</p>}
                  <ol className="ud-prompts-list">
                    {prompts.items.map((item, idx) => (
                      <li key={idx} className="ud-prompt-item">
                        <div className="ud-prompt-meta">
                          <span className="ud-prompt-num">Prompt {idx + 1}</span>
                          <span className={"ud-prompt-tag" + (item.required ? " is-req" : "")}>
                            {item.required ? "Required" : "Choice"}
                          </span>
                          <span className="ud-prompt-limit">{item.limit}</span>
                        </div>
                        <p>{item.prompt}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
            </div>

            <aside className="ud-side-stack">
              <section className="ud-card">
                <div className="up-rail-head">
                  <div>
                    <span className="ud-kicker">{t("u2.need.title")}</span>
                    <h3>{signedIn ? (left ? t("u2.need.left", { n: left }) : t("u2.need.done")) : t("u2.need.count", { n: rows.length })}</h3>
                  </div>
                  {signedIn && rows.length > 0 && <span className="up-rail-count">{done}/{rows.length}</span>}
                </div>
                <RequirementChecklist university={u} rows={rows} interactive />
              </section>
            </aside>
          </div>
        </div>
      )}

      {/* TAB 3: RANKINGS & SUBJECT RANKINGS ("Spesific Yo'nalish Ranking") */}
      {tab === "rankings" && (
        <div className="ud-panel" role="tabpanel">
          {view.positions.length > 0 && (
            <section className="ud-card">
              <header className="ud-card-head">
                <h2>Global & Regional Rankings</h2>
              </header>
              <RankingsBody positions={view.positions} />
            </section>
          )}

          {/* Subject-Specific Rankings Grid */}
          {subjectRanks.length > 0 && (
            <section className="ud-card">
              <header className="ud-card-head ud-card-head-wrap">
                <div>
                  <span className="ud-kicker">OpenAlex High-Impact Research · 2022–26</span>
                  <h2>Subject-Specific Rankings ({subjectRanks.length} fields)</h2>
                </div>
                <label className="ud-search-box">
                  <Search size={14} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Filter subjects…"
                    value={subjectQuery}
                    onChange={(e) => setSubjectQuery(e.target.value)}
                  />
                </label>
              </header>
              <p className="ud-muted-copy">
                Ranked globally among universities by volume of peer-reviewed papers in the top 10% most cited worldwide (2022–2026, OpenAlex CC0).
              </p>
              <ul className="ud-subjects-grid">
                {filteredSubjectRanks.map((sr) => (
                  <li key={sr.field} className="ud-subject-tile">
                    <div className="ud-subject-tile-top">
                      <span className={"ud-rank-badge" + (sr.rank <= 10 ? " is-top10" : sr.rank <= 50 ? " is-top50" : "")}>
                        #{sr.rank}
                      </span>
                      <a className="up-src" href={sr.source_url} target="_blank" rel="noreferrer">OpenAlex</a>
                    </div>
                    <strong>{sr.field}</strong>
                    <span>{sr.top_papers.toLocaleString("en-US")} top-10% papers · {sr.year}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Visual Pillar Breakdowns: QS 2027 (9 indicators) + THE 2026 (5 pillars) */}
          {(insights?.qs2027 || insights?.the2026) && (
            <div className="ud-bento-2">
              {insights?.qs2027 && (
                <PillarScoreChart
                  title="QS World University Rankings 2027 Indicators"
                  badge={insights.qs2027.rank}
                  overall={insights.qs2027.overall}
                  pillars={insights.qs2027.pillars}
                  sourceUrl={insights.qs2027.source_url}
                />
              )}
              {insights?.the2026 && (
                <PillarScoreChart
                  title="Times Higher Education 2026 Pillars"
                  badge={insights.the2026.rank}
                  overall={insights.the2026.overall}
                  pillars={insights.the2026.pillars}
                  sourceUrl={insights.the2026.source_url}
                />
              )}
            </div>
          )}

          {!!u.publisher_students?.subjects?.length && (
            <section className="ud-card">
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">Times Higher Education {u.publisher_students.edition}</span>
                  <h3>Subjects Offered ({u.publisher_students.subjects.length})</h3>
                </div>
                <a className="up-src" href={u.publisher_students.source_url} target="_blank" rel="noreferrer">{t("up.source")}</a>
              </header>
              <ul className="up-tags">
                {u.publisher_students.subjects.map((sub) => <li key={sub}>{sub}</li>)}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* TAB 4: COSTS, AID & SCHOLARSHIPS */}
      {tab === "costs" && (
        <div className="ud-panel" role="tabpanel">
          <section className="ud-card">
            <header className="ud-card-head">
              <h2>{t("up.nav.costs")}</h2>
              {u.net_price_url && (
                <a className="up-btn" href={u.net_price_url} target="_blank" rel="noreferrer">
                  Net Price Calculator <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </header>
            <CostsBody university={u} model={view.costs} extras={extras} />
            <CheckedLine date={costsChecked(u)} />
          </section>

          {extras.scholarships && extras.scholarships.length > 0 && (
            <section className="ud-card">
              <header className="ud-card-head">
                <h2>{t("ud.sch.title")}</h2>
              </header>
              <ScholarshipsBody items={extras.scholarships} />
            </section>
          )}
        </div>
      )}

      {/* TAB 5: PROGRAMMES & OUTCOMES */}
      {tab === "programmes" && (
        <div className="ud-panel" role="tabpanel">
          {(out.tiles.length > 0 || out.earnings.length > 0 || out.snapshot.length > 0 || out.split || researchStats) && (
            <section className="ud-card">
              <header className="ud-card-head">
                <div>
                  <span className="ud-kicker">Graduate & research outcomes</span>
                  <h2>{t("up.nav.outcomes")}</h2>
                </div>
                {researchStats?.source_url && (
                  <a className="up-src" href={researchStats.source_url} target="_blank" rel="noreferrer">OpenAlex</a>
                )}
              </header>
              {researchStats && (
                <dl className="up-stats up-stats-dense ud-research-strip">
                  {researchStats.works != null && <div><dt>Research Works</dt><dd>{researchStats.works.toLocaleString("en-US")}</dd></div>}
                  {researchStats.citations != null && <div><dt>Total Citations</dt><dd>{researchStats.citations.toLocaleString("en-US")}</dd></div>}
                  {researchStats.h_index != null && <div><dt>h-index</dt><dd>{researchStats.h_index.toLocaleString("en-US")}</dd></div>}
                  {researchStats.impact_2yr != null && <div><dt>2-yr Mean Citedness</dt><dd>{researchStats.impact_2yr}</dd></div>}
                </dl>
              )}
              <OutcomesBody university={u} />
            </section>
          )}

          {programmeCount > 0 && (
            <section className="ud-card" id="up-programmes">
              <header className="ud-card-head">
                <h2>{t("up.nav.programmes")} ({programmeCount})</h2>
              </header>
              {u.deferred && deferredCount > 0 ? (
                heavyFailed ? (
                  <p className="up-note" role="status">
                    {t("up.prog.failed")}{" "}
                    <button type="button" className="up-linkbtn" onClick={onRetryHeavy}>{t("up.retry")}</button>
                  </p>
                ) : (
                  <p className="up-note" role="status">{t("up.prog.loading")}</p>
                )
              ) : (
                <ProgramLibrary key={u.id} university={u} extras={extras.programmes} />
              )}
            </section>
          )}
        </div>
      )}

      {/* TAB 6: CAMPUS, CONTACT, GUIDES & FAQ */}
      {tab === "campus" && (
        <div className="ud-panel" role="tabpanel">
          {hasMedia(u) && (
            <section className="ud-card" id="up-media">
              <header className="ud-card-head">
                <h2>{t("up.nav.media")}</h2>
              </header>
              <UniversityMedia university={u} />
            </section>
          )}

          <div className="ud-bento-2">
            <section className="ud-card">
              <header className="ud-card-head">
                <h2>Contact & Official Links</h2>
              </header>
              <ul className="ud-contact-list">
                {u.address && (
                  <li>
                    <MapPin size={15} aria-hidden="true" />
                    <span>{u.address}</span>
                  </li>
                )}
                {u.phone && (
                  <li>
                    <Phone size={15} aria-hidden="true" />
                    <span>{u.phone}</span>
                  </li>
                )}
                {glance.location && (
                  <li>
                    <Globe size={15} aria-hidden="true" />
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${glance.location.lat}&mlon=${glance.location.lon}#map=14/${glance.location.lat}/${glance.location.lon}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open campus map ({glance.location.lat.toFixed(3)}, {glance.location.lon.toFixed(3)}) ↗
                    </a>
                  </li>
                )}
              </ul>
              <div className="ud-link-chips">
                {u.website && <a href={u.website} target="_blank" rel="noreferrer">Official site ↗</a>}
                {u.admissions_url && <a href={u.admissions_url} target="_blank" rel="noreferrer">Admissions ↗</a>}
                {u.application_url && <a href={u.application_url} target="_blank" rel="noreferrer">Apply portal ↗</a>}
                {u.financial_aid_url && <a href={u.financial_aid_url} target="_blank" rel="noreferrer">Financial aid ↗</a>}
                {u.net_price_url && <a href={u.net_price_url} target="_blank" rel="noreferrer">Net price calculator ↗</a>}
                {(u.social_links || []).map((sl) => (
                  <a key={sl.url} href={sl.url} target="_blank" rel="noreferrer">{sl.label} ↗</a>
                ))}
              </div>
            </section>

            <section className="ud-card">
              <header className="ud-card-head">
                <h2>{t("oc.faq.title")}</h2>
              </header>
              <FaqBody university={u} />
            </section>
          </div>

          {extras.guides && extras.guides.length > 0 && (
            <section className="ud-card">
              <header className="ud-card-head">
                <h2>{t("ud.guides.title", { country: countryName(u.country_code) })}</h2>
              </header>
              <GuidesBody items={extras.guides} />
            </section>
          )}
        </div>
      )}

      <DataGaps name={name} website={u.website} present={sections} />
      <SourcesLine university={u} />
    </div>
  );
}

function ReportBanner({ note }: { note: NonNullable<ReportNote> }) {
  const { t } = useI18n();
  const tier = note.tier === "reach" || note.tier === "target" || note.tier === "safety" ? fitLabel(t, note.tier) : note.tier;
  return (
    <div className="ud-report-row">
      <Sparkles size={14} aria-hidden="true" />
      <p>
        <b>{t("u2.report.title")}</b> <span className="uq-tag">{tier}</span> {note.reason}
      </p>
      <Link rel="nofollow" href="/dashboard/report">
        {t("u2.report.open")} <ArrowRight size={13} aria-hidden="true" />
      </Link>
    </div>
  );
}
