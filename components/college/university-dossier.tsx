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
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  DollarSign,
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
  Trophy,
  Users,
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
import { BellCurveScore, PictogramFunnel, SegmentedDonut, SemiGauge, type DonutSlice } from "./dossier-charts";
import { countryName, currency, type University } from "@/lib/domain";
import type { MessageKey } from "@/lib/i18n/messages";
import { displayName } from "@/lib/university-display-name";
import { establishedYear, institutionType } from "@/lib/institution-facts";
import { profileKeyFacts } from "@/lib/profile-key-facts";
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

export type DossierTab = "overview" | "admissions" | "rankings" | "costs" | "programmes" | "students" | "campus";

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

const STEPPED_BLUES = ["#0ea5e9", "#2563eb", "#38bdf8", "#60a5fa", "#818cf8", "#94a3b8", "#cbd5e1"];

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

/** Ensure the full-bleed hero backdrop always has rich, dark AAA contrast for white text. */
function heroBrandHex(c?: string | null): string {
  if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return "#162a4a";
  const r = parseInt(c.slice(1, 3), 16) / 255;
  const g = parseInt(c.slice(3, 5), 16) / 255;
  const b = parseInt(c.slice(5, 7), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum > 0.45) return "#162a4a"; // Skip overly bright/yellow colors so hero stays regal
  return c;
}

function cleanText(u: University): string | null {
  const raw = u.history?.history || u.description?.trim() || null;
  if (!raw) return null;
  if (/Explore its admissions, published research and official application resources\.$/.test(raw) || /^Explore .+ official resources\.?$/.test(raw)) return null;
  return raw;
}

function firstSentences(text: string): string {
  if (text.length <= 220) return text;
  const sentences = text.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    let acc = sentences[0].trim();
    if (acc.length < 140 && sentences[1] && acc.length + sentences[1].length <= 260) {
      acc += " " + sentences[1].trim();
    }
    return acc;
  }
  return text.slice(0, 210).replace(/\s+\S*$/, "") + ".";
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

/* ── Main Layered Editorial University Dossier ────────────────────────────── */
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
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [costMode, setCostMode] = useState<"sticker" | "aid">("sticker");
  const [satDraft, setSatDraft] = useState("");
  const [ieltsDraft, setIeltsDraft] = useState("");
  const [subjectQuery, setSubjectQuery] = useState("");
  const [heroPhotoBroken, setHeroPhotoBroken] = useState(false);

  const name = displayName(u.name);
  const shortName = u.short_name || name;
  const inCompare = s.compare.includes(u.id);
  const kind = institutionType(u) ?? extras.facts?.type?.value ?? null;
  const founded = establishedYear(u) ?? extras.facts?.founded?.year ?? null;
  const facts = useMemo(() => profileKeyFacts(u), [u]);
  const fullSummary = useMemo(() => cleanText(u), [u]);
  const shortSummary = useMemo(() => (fullSummary ? firstSentences(fullSummary) : null), [fullSummary]);
  const canExpandSummary = !!fullSummary && !!shortSummary && fullSummary.length > shortSummary.length + 12;

  const photos = useMemo(() => campusPhotos(u), [u]);
  const heroPhoto = photos[0];
  const glance = useMemo(() => glanceModel(u, extras), [u, extras]);
  const out = useMemo(() => outcomesData(u), [u]);
  const prompts = useMemo(() => essayPromptsFor(u), [u]);
  const insights = u.insights;
  const heroBg = heroBrandHex(u.brand_color);

  // Live "You vs Admitted" state
  const savedScores = useMemo<StudentScores>(() => (signedIn ? studentScores(s.profile?.preferences) : {}), [signedIn, s.profile?.preferences]);
  const activeSat = parseNum(satDraft, 400, 1600) ?? savedProfile?.sat ?? savedScores.sat;
  const activeAct = savedProfile?.act ?? savedScores.act;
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

  const satBand = bands.find((b) => b.test === "SAT");
  const actBand = bands.find((b) => b.test === "ACT");
  const englishBands = bands.filter((b) => b.test === "IELTS" || b.test === "TOEFL");

  // SAT Reading & Math split from us_current (2025/26 federal data)
  const satReading = u.us_current?.sat_reading_25 && u.us_current?.sat_reading_75 ? [u.us_current.sat_reading_25, u.us_current.sat_reading_75] : null;
  const satMath = u.us_current?.sat_math_25 && u.us_current?.sat_math_75 ? [u.us_current.sat_math_25, u.us_current.sat_math_75] : null;

  // Admissions funnel numbers (single consistent admit rate)
  const applicants = u.cds?.applicants?.total ?? u.admission_summary?.applicants ?? null;
  const admitted = u.cds?.admitted?.total ?? u.admission_summary?.admitted ?? null;
  const enrolled = u.cds?.enrolled_first_year ?? u.admission_summary?.enrolled ?? null;
  const funnelPct = applicants && admitted ? Math.round((admitted / applicants) * 1000) / 10 : null;
  const admitRate = liveChance.rate != null ? Math.round(liveChance.rate * 10) / 10 : funnelPct;
  const yieldPct = admitted && enrolled ? Math.round((enrolled / admitted) * 1000) / 10 : null;

  // Consistent tuition & cost breakdown
  const cModel = view.costs;
  const verifiedIntlTuition = u.costs
    ?.filter((c) => !c.program_id && c.category === "tuition" && c.period === "year" && c.student_category === "international" && c.verification_status === "verified" && Number.isFinite(c.amount) && c.amount > 0)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];
  const tuitionAmt = verifiedIntlTuition?.amount ?? cModel.tuition?.amount ?? null;
  const tuitionCur = verifiedIntlTuition?.currency ?? cModel.tuition?.currency ?? "USD";
  const livingParts = cModel.living.filter((l) => l.currency === tuitionCur);
  const livingSum = livingParts.reduce((acc, l) => acc + l.amount, 0);
  const totalBudget = tuitionAmt != null && livingSum > 0 ? tuitionAmt + livingSum : (cModel.total?.currency === tuitionCur ? cModel.total.amount : tuitionAmt);

  const costSlices: DonutSlice[] = useMemo(() => {
    if (tuitionAmt == null) return [];
    const list: DonutSlice[] = [{ label: "Tuition", value: tuitionAmt, display: currency(tuitionAmt, tuitionCur), color: STEPPED_BLUES[0] }];
    livingParts.forEach((l, i) => {
      const label =
        l.key === "room_board" ? "Housing & meals" :
        l.key === "housing" ? "Housing" :
        l.key === "food" ? "Food & dining" :
        l.key === "books" ? "Books & supplies" :
        l.key === "personal" ? "Personal expenses" : "Living costs";
      list.push({ label, value: l.amount, display: currency(l.amount, l.currency), color: STEPPED_BLUES[(i + 1) % STEPPED_BLUES.length] });
    });
    return list;
  }, [tuitionAmt, tuitionCur, livingParts]);

  // Student body demographics (from IPEDS us_stats)
  const enrollmentAll = u.us_stats?.enrollment?.all;
  const enrollmentUG = u.us_stats?.enrollment?.undergraduate;
  const enrollmentGrad = u.us_stats?.enrollment?.graduate;
  const demographics: DonutSlice[] = useMemo(() => {
    const race = enrollmentAll?.race || enrollmentUG?.race;
    const total = enrollmentAll?.total || enrollmentUG?.total || 0;
    if (!race || !total) return [];
    const entries = Object.entries(race)
      .filter(([, v]) => typeof v === "number" && v > 0)
      .sort((a, b) => b[1] - a[1]);
    const top = entries.slice(0, 5);
    const otherSum = entries.slice(5).reduce((acc, [, v]) => acc + v, 0);
    const merged = otherSum > 0 ? [...top, ["Other", otherSum] as [string, number]] : top;
    return merged.map(([k, v], i) => {
      const cleanLabel = k.replace(" (non-resident)", "").replace(" or African American", "").replace(" or Latino", "");
      return {
        label: cleanLabel,
        value: v,
        display: ((v / total) * 100).toFixed(1) + "%",
        color: STEPPED_BLUES[i % STEPPED_BLUES.length],
      };
    });
  }, [enrollmentAll, enrollmentUG]);

  // Research impact
  const researchStats = insights?.research_stats || (u.research_identity ? {
    works: u.research_identity.works_count,
    citations: u.research_identity.cited_by_count,
    source_url: u.research_identity.source_url,
  } : null);

  // Subject rankings ("yo'nalish")
  const subjectRanks = insights?.subject_ranks || [];
  const filteredSubjectRanks = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase();
    return q ? subjectRanks.filter((r) => r.field.toLowerCase().includes(q)) : subjectRanks;
  }, [subjectRanks, subjectQuery]);

  // Consistent programme count (never shifts on hydration)
  const programmeCount = Math.max(
    u.reported_programs?.length || 0,
    (u.deferred ? deferredCount : u.university_programs.length) + extras.programmes.length,
  );

  // Checklist
  const rows = view.checklist;
  const entry = entries[u.id];
  const done = rows.filter((r) => entry?.done?.includes(r.id)).length;
  const left = rows.length - done;
  const checklistPct = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;

  // Sidebar At-a-Glance facts
  const gradRate = u.us_current?.grad_rate ? u.us_current.grad_rate * 100 : u.scorecard?.completion_6yr_pct ?? null;
  const retentionRate = u.scorecard?.retention_pct ?? null;
  const intlShare = u.us_current?.international_share
    ? u.us_current.international_share * 100
    : u.scorecard?.international_pct ?? u.publisher_students?.international_percent ?? null;
  const totalStudents = enrollmentAll?.total ?? u.publisher_students?.students ?? u.scorecard?.undergrads ?? null;
  const medianSalary = u.us_current?.median_earnings_10y ?? u.scorecard?.earnings_10yr ?? null;
  const ratioVal = u.scorecard?.student_faculty_ratio ?? u.us_stats?.student_faculty_ratio ?? u.publisher_students?.student_staff_ratio ?? null;
  const mottoTile = glance.tiles.find((x) => x.id === "motto");

  // Top world rank for Hero metadata
  const topRankFact = facts.find((f) => f.id === "rank");
  const w = view.where;
  const direct = w.platform.id === "direct";

  // Verdict text for personal fit card
  const pctFmt = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 1 });
  const showSatInput = !!satBand || u.country_code === "US";
  const showIeltsInput = englishBands.some((b) => b.test === "IELTS") || liveChance.english?.test === "IELTS" || !showSatInput;
  let verdictTone = "";
  let verdictTitle = signedIn ? t("u2.ch.noscores.title") : "Check your chances";
  let verdictHint = signedIn ? t("u2.ch.noscores.text") : "Enter your SAT or IELTS score to plot yourself on the admitted distribution.";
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
  }

  // Tab navigation synced to URL hash
  const switchTab = (next: DossierTab) => {
    setTab(next);
    if (typeof window !== "undefined") {
      history.replaceState(null, "", next === "overview" ? window.location.pathname + window.location.search : "#" + next);
    }
  };
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1) as DossierTab | SectionId;
      if (["overview", "admissions", "rankings", "costs", "programmes", "students", "campus"].includes(h)) {
        setTab(h as DossierTab);
      } else if (h) {
        setTab(mapInitialTab(h as SectionId));
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const tabs: { id: DossierTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: t("up.nav.overview"), icon: <Compass size={15} aria-hidden="true" /> },
    { id: "admissions", label: t("up.nav.apply"), icon: <FileText size={15} aria-hidden="true" /> },
    { id: "rankings", label: t("up.nav.rankings"), icon: <Award size={15} aria-hidden="true" /> },
    { id: "costs", label: t("up.nav.costs"), icon: <Wallet size={15} aria-hidden="true" /> },
    { id: "programmes", label: t("up.nav.programmes"), icon: <GraduationCap size={15} aria-hidden="true" /> },
    ...(demographics.length > 0 || enrollmentAll || out.split
      ? [{ id: "students" as const, label: "Student body", icon: <Users size={15} aria-hidden="true" /> }]
      : []),
    { id: "campus", label: t("up.nav.media"), icon: <Building2 size={15} aria-hidden="true" /> },
  ];

  const heroStyle = { "--ud-hero-bg": heroBg } as CSSProperties;

  return (
    <div
      className="up-page ud-shell"
      data-shell={dashboard ? "dashboard" : "public"}
      data-signed-in={signedIn ? "true" : "false"}
      style={heroStyle}
    >
      {/* ── LAYER 1: Full-Bleed School-Brand-Tinted Atmospheric Hero ─────── */}
      <header className="ud-banner">
        {heroPhoto && !heroPhotoBroken && (
          <div className="ud-banner-bg" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={campusAssets[heroPhoto.url] || heroPhoto.url}
              alt=""
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setHeroPhotoBroken(true)}
            />
          </div>
        )}
        <div className="ud-banner-scrim" aria-hidden="true" />

        <div className="ud-banner-inner">
          <div className="ud-banner-top">
            <Link className="ud-back-link" href="/universities">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{t("up.back")}</span>
            </Link>
            <div className="ud-banner-meta-right">
              <CoverageBadge university={u} compact />
              {heroPhoto?.creator && (
                <a
                  href={heroPhoto.source_url || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="ud-photo-credit"
                  title={t("up.media.credit", { name: heroPhoto.creator })}
                >
                  Photo: {heroPhoto.creator}
                </a>
              )}
            </div>
          </div>

          <div className="ud-banner-main">
            <div className="ud-banner-logo">
              <UniversityLogo university={u} size="xl" />
            </div>

            <div className="ud-banner-id">
              <h1>
                {name} <VerifiedMark university={u} />
              </h1>
              <ul className="ud-banner-facts">
                {(u.city || u.country_code) && (
                  <li>
                    <MapPin size={14} aria-hidden="true" />
                    <span>{[u.city, countryName(u.country_code)].filter(Boolean).join(", ")}</span>
                  </li>
                )}
                {kind && (
                  <li>
                    <GraduationCap size={14} aria-hidden="true" />
                    <span>{kind}</span>
                  </li>
                )}
                {admitRate != null && (
                  <li>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>{pctFmt(admitRate)}% acceptance rate</span>
                  </li>
                )}
                {topRankFact && (
                  <li>
                    <Trophy size={14} aria-hidden="true" />
                    <span>
                      {topRankFact.detail.find((d) => typeof d === "string") || "World"} {topRankFact.value}
                    </span>
                  </li>
                )}
              </ul>
            </div>

            <div className="ud-banner-actions">
              <SaveButton id={u.id} />
              <button type="button" className="ud-hero-btn" aria-pressed={inCompare} onClick={() => s.toggleCompare(u.id)}>
                {inCompare ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                {t("up.compare")}
              </button>
              <a
                className="ud-hero-btn"
                rel="nofollow"
                href={"/dashboard/assistant?ask=" + encodeURIComponent(t("up.askai.q", { name: u.name }))}
              >
                <Sparkles size={14} aria-hidden="true" />
                {t("up.askai")}
              </a>
              {u.website && (
                <a className="ud-hero-btn is-solid" href={u.website} target="_blank" rel="noreferrer">
                  {t("uni.next.website")} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Integrated Hero Tab Strip */}
          <nav className="ud-hero-tabs" role="tablist" aria-label={t("up.nav.label")}>
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={"ud-hero-tab" + (tab === item.id ? " is-active" : "")}
                onClick={() => switchTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ── LAYER 2: 2-Column Editorial Grid (760px Main + 304px Overlapping Sidebar) ─ */}
      <div className="ud-body">
        <div className="ud-main">
          {/* ══ TAB 1: OVERVIEW ══ */}
          {tab === "overview" && (
            <>
              {/* 1. Summary Card (soft sky-blue hairline + borderless grey inner tiles) */}
              <section className="ud-box ud-summary-box">
                <div className="ud-box-top">
                  <h2 className="ud-box-title">Summary</h2>
                  {canExpandSummary && (
                    <button type="button" className="ud-expand-btn" onClick={() => setSummaryExpanded((v) => !v)}>
                      {summaryExpanded ? <>Collapse <ChevronUp size={14} /></> : <>Expand <ChevronDown size={14} /></>}
                    </button>
                  )}
                </div>
                {fullSummary && (
                  <p className="ud-prose">{summaryExpanded ? fullSummary : shortSummary}</p>
                )}
                <div className="ud-summary-tiles">
                  {mottoTile && (
                    <div className="ud-soft-tile">
                      <span>Motto</span>
                      <strong className="is-italic">{mottoTile.value}</strong>
                    </div>
                  )}
                  {founded && (
                    <div className="ud-soft-tile">
                      <span>Founded</span>
                      <strong className="is-big">{founded}</strong>
                    </div>
                  )}
                  {tuitionAmt != null && (
                    <div className="ud-soft-tile">
                      <span>Int’l tuition / yr</span>
                      <strong className="is-big">{currency(tuitionAmt, tuitionCur)}</strong>
                    </div>
                  )}
                  {w.deadline && (
                    <div className="ud-soft-tile">
                      <span>Next deadline</span>
                      <strong className="is-med">{formatDay(w.deadline.date, lang)}</strong>
                      <small>{relativeDays(w.deadline.days, lang)}</small>
                    </div>
                  )}
                </div>
              </section>

              {/* 2. Personal Fit & Interactive Score Tester */}
              <section className="ud-section">
                <div className="ud-sec-head">
                  <h2>Your chances at {shortName}</h2>
                  {signedIn && s.user && (
                    <FitPicker id={u.id} size="sm" value={entry?.fit} suggested={suggestedFit(u)} onChange={(fit) => void setFit(u.id, fit)} />
                  )}
                </div>
                <div className={"ud-box ud-chance-box " + verdictTone}>
                  <div className="ud-chance-top">
                    <div>
                      <span className={"ud-verdict-badge " + verdictTone}>
                        <i aria-hidden="true" />
                        {verdictTitle}
                      </span>
                      <p className="ud-muted">{verdictHint}</p>
                    </div>
                    <div className="ud-score-inputs" aria-label="Test your scores">
                      {showSatInput && (
                        <label className="ud-input-pill">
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
                        <label className="ud-input-pill">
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
                        <button type="button" className="ud-clear-btn" onClick={() => { setSatDraft(""); setIeltsDraft(""); }} aria-label="Clear scores">
                          ×
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="ud-chance-chips">
                    {hasAnyScore && liveChance.english && (
                      <span className={"ud-status-chip " + (liveChance.english.meets === false ? "is-warn" : liveChance.english.meets ? "is-ok" : "")}>
                        {t(liveChance.english.meets === false ? "pf.ch.english.below" : liveChance.english.meets ? "pf.ch.english.meets" : "pf.ch.english.min", {
                          test: liveChance.english.test,
                          min: liveChance.english.minimum,
                        })}
                      </span>
                    )}
                    {signedIn && liveChance.overBudget && liveChance.tuition != null && (
                      <span className="ud-status-chip is-warn">
                        {t("pf.ch.budget.over", { tuition: currency(liveChance.tuition, "USD") })}
                      </span>
                    )}
                    {signedIn && rows.length > 0 && (
                      <span className={"ud-status-chip" + (done === rows.length ? " is-ok" : "")}>
                        Checklist: {done}/{rows.length} ({checklistPct}%)
                      </span>
                    )}
                    {!signedIn && (
                      <Link className="ud-link-accent" rel="nofollow" href={"/auth/sign-in?next=" + encodeURIComponent("/university/" + u.slug)}>
                        Sign in to save scores across all 14k colleges <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  {view.report && <ReportBanner note={view.report} />}
                </div>
              </section>

              {/* 3. Admissions Outcomes (Semi-circle Gauges + 40-Person Pictogram) */}
              {(admitRate != null || (applicants && admitted)) && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>Admissions outcomes</h2>
                    <button type="button" className="ud-link-accent" onClick={() => switchTab("admissions")}>
                      Deadlines & essays <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="ud-box">
                    <div className="ud-gauges-row">
                      {admitRate != null && <SemiGauge pct={admitRate} label="Acceptance rate" sub={u.admission_summary?.year ? `Fall ${u.admission_summary.year}` : undefined} tone="blue" />}
                      {yieldPct != null && <SemiGauge pct={yieldPct} label="Yield rate" sub="Admitted who enroll" tone="emerald" />}
                      {gradRate != null && <SemiGauge pct={gradRate} label="Graduation rate" sub="6-year" tone="indigo" />}
                    </div>
                    {applicants && admitted && (
                      <div className="ud-divider-top">
                        <PictogramFunnel applicants={applicants} admitted={admitted} enrolled={enrolled} />
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 4. Typical Test Scores (Bell Curve Area Charts + Reading/Math + IELTS) */}
              {(satBand || actBand || englishBands.length > 0) && (
                <section className="ud-section">
                  <h2>Typical test scores</h2>
                  {(satBand || actBand) && (
                    <div className="ud-bell-grid">
                      {satBand && (
                        <BellCurveScore
                          test="SAT"
                          low={satBand.low}
                          high={satBand.high}
                          min={400}
                          max={1600}
                          you={activeSat}
                          subtitle={satReading && satMath ? `Reading ${satReading[0]}–${satReading[1]} · Math ${satMath[0]}–${satMath[1]}` : "Middle 50% of admitted students"}
                        />
                      )}
                      {actBand && (
                        <BellCurveScore
                          test="ACT"
                          low={actBand.low}
                          high={actBand.high}
                          min={1}
                          max={36}
                          you={activeAct}
                          subtitle="Middle 50% of admitted students"
                        />
                      )}
                    </div>
                  )}
                  {englishBands.length > 0 && (
                    <div className="ud-box ud-english-strip">
                      <ScoreBars bands={englishBands} />
                    </div>
                  )}
                </section>
              )}

              {/* 5. Top Subject Rankings ("Yo'nalish") */}
              {subjectRanks.length > 0 && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>Top subject rankings</h2>
                    <button type="button" className="ud-link-accent" onClick={() => switchTab("rankings")}>
                      All {subjectRanks.length} subjects & QS/THE pillars <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="ud-box">
                    <ul className="ud-bar-list">
                      {subjectRanks.slice(0, 6).map((sr, i) => {
                        const maxPapers = Math.max(...subjectRanks.slice(0, 6).map((x) => x.top_papers), 1);
                        const barW = Math.max(12, Math.round((sr.top_papers / maxPapers) * 100));
                        return (
                          <li key={sr.field}>
                            <div className="ud-bar-row-top">
                              <span className="ud-bar-label">{sr.field}</span>
                              <span className="ud-bar-meta">{compactNum(sr.top_papers)} top-10% papers</span>
                              <strong className="ud-bar-val">#{sr.rank}</strong>
                            </div>
                            <div className="ud-bar-track">
                              <span style={{ width: `${barW}%`, background: STEPPED_BLUES[i % STEPPED_BLUES.length] }} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              )}

              {/* 6. Student Body Snapshot (Segmented Donut from IPEDS) */}
              {demographics.length > 0 && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>Student body</h2>
                    <button type="button" className="ud-link-accent" onClick={() => switchTab("students")}>
                      Full breakdown <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="ud-box ud-donut-split">
                    <SegmentedDonut
                      slices={demographics}
                      centerValue={totalStudents ? totalStudents.toLocaleString("en-US") : undefined}
                      centerLabel="students"
                    />
                    <ul className="ud-donut-legend">
                      {demographics.map((s) => (
                        <li key={s.label}>
                          <i style={{ background: s.color }} />
                          <span>{s.label}</span>
                          <b>{s.display}</b>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ TAB 2: ADMISSIONS & ESSAYS ══ */}
          {tab === "admissions" && (
            <>
              {(admitRate != null || (applicants && admitted)) && (
                <section className="ud-section">
                  <h2>Admissions funnel</h2>
                  <div className="ud-box">
                    <div className="ud-gauges-row">
                      {admitRate != null && <SemiGauge pct={admitRate} label="Acceptance rate" tone="blue" />}
                      {yieldPct != null && <SemiGauge pct={yieldPct} label="Yield rate" tone="emerald" />}
                    </div>
                    {applicants && admitted && (
                      <div className="ud-divider-top">
                        <PictogramFunnel applicants={applicants} admitted={admitted} enrolled={enrolled} />
                      </div>
                    )}
                  </div>
                </section>
              )}

              {(satReading || satMath) && (
                <section className="ud-section">
                  <h2>SAT section breakdown</h2>
                  <div className="ud-box">
                    <ul className="ud-bar-list">
                      {satReading && (
                        <li>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">Evidence-Based Reading & Writing</span>
                            <strong className="ud-bar-val">{satReading[0]}–{satReading[1]}</strong>
                          </div>
                          <div className="ud-range-track">
                            <span style={{ left: `${((satReading[0] - 200) / 600) * 100}%`, width: `${((satReading[1] - satReading[0]) / 600) * 100}%` }} />
                          </div>
                        </li>
                      )}
                      {satMath && (
                        <li>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">Math</span>
                            <strong className="ud-bar-val">{satMath[0]}–{satMath[1]}</strong>
                          </div>
                          <div className="ud-range-track">
                            <span style={{ left: `${((satMath[0] - 200) / 600) * 100}%`, width: `${((satMath[1] - satMath[0]) / 600) * 100}%` }} />
                          </div>
                        </li>
                      )}
                    </ul>
                  </div>
                </section>
              )}

              <section className="ud-section">
                <h2>Deadlines, exams & requirements</h2>
                <div className="ud-box">
                  <ApplyBody university={u} model={view.apply} />
                  <CheckedLine date={applyChecked(u)} />
                </div>
              </section>

              {prompts && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>{prompts.title} ({prompts.cycle})</h2>
                    <Link className="ud-link-accent" rel="nofollow" href="/dashboard/prepare?section=Writing">
                      <BookOpen size={13} aria-hidden="true" /> Open Writing Desk
                    </Link>
                  </div>
                  <div className="ud-box">
                    {prompts.note && <p className="ud-muted">{prompts.note}</p>}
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
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ TAB 3: RANKINGS & SUBJECTS ("Specific Yo'nalish") ══ */}
          {tab === "rankings" && (
            <>
              {subjectRanks.length > 0 && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>Subject-specific rankings ({subjectRanks.length})</h2>
                    <label className="ud-search-input">
                      <Search size={14} aria-hidden="true" />
                      <input
                        type="search"
                        placeholder="Filter subjects…"
                        value={subjectQuery}
                        onChange={(e) => setSubjectQuery(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="ud-box">
                    <p className="ud-muted">Global rank among universities by top-10% most cited research papers (2022–2026, OpenAlex).</p>
                    <ul className="ud-bar-list">
                      {filteredSubjectRanks.map((sr, i) => {
                        const maxP = Math.max(...subjectRanks.map((x) => x.top_papers), 1);
                        const pct = Math.max(10, Math.round((sr.top_papers / maxP) * 100));
                        return (
                          <li key={sr.field}>
                            <div className="ud-bar-row-top">
                              <span className="ud-bar-label">{sr.field}</span>
                              <span className="ud-bar-meta">{sr.top_papers.toLocaleString("en-US")} top-10% papers</span>
                              <strong className="ud-bar-val">#{sr.rank}</strong>
                            </div>
                            <div className="ud-bar-track">
                              <span style={{ width: `${pct}%`, background: STEPPED_BLUES[i % STEPPED_BLUES.length] }} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              )}

              {insights?.qs2027 && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>QS World University Rankings 2027</h2>
                    <span className="ud-big-rank">#{insights.qs2027.rank}</span>
                  </div>
                  <div className="ud-box">
                    <ul className="ud-bar-list">
                      {insights.qs2027.pillars.map((p, i) => (
                        <li key={p.key}>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">{p.label}</span>
                            {p.rank && <span className="ud-bar-meta">World #{p.rank}</span>}
                            <strong className="ud-bar-val">{p.score.toFixed(1)}</strong>
                          </div>
                          <div className="ud-bar-track">
                            <span style={{ width: `${Math.min(100, Math.max(3, p.score))}%`, background: STEPPED_BLUES[i % 4] }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}

              {insights?.the2026 && (
                <section className="ud-section">
                  <div className="ud-sec-head">
                    <h2>Times Higher Education 2026</h2>
                    <span className="ud-big-rank">#{insights.the2026.rank}</span>
                  </div>
                  <div className="ud-box">
                    <ul className="ud-bar-list">
                      {insights.the2026.pillars.map((p, i) => (
                        <li key={p.key}>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">{p.label}</span>
                            {p.rank && <span className="ud-bar-meta">World #{p.rank}</span>}
                            <strong className="ud-bar-val">{p.score.toFixed(1)}</strong>
                          </div>
                          <div className="ud-bar-track">
                            <span style={{ width: `${Math.min(100, Math.max(3, p.score))}%`, background: STEPPED_BLUES[i % 4] }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}

              {view.positions.length > 0 && (
                <section className="ud-section">
                  <h2>All published rankings</h2>
                  <div className="ud-box">
                    <RankingsBody positions={view.positions} />
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ TAB 4: COSTS & AID ══ */}
          {tab === "costs" && (
            <>
              <section className="ud-section">
                <div className="ud-sec-head">
                  <h2>Cost breakdown</h2>
                  {cModel.netPrice && (
                    <div className="ud-seg" role="group" aria-label="Cost view">
                      <button type="button" className={costMode === "sticker" ? "is-active" : undefined} onClick={() => setCostMode("sticker")}>
                        Sticker price
                      </button>
                      <button type="button" className={costMode === "aid" ? "is-active" : undefined} onClick={() => setCostMode("aid")}>
                        After financial aid
                      </button>
                    </div>
                  )}
                </div>

                {costMode === "sticker" && costSlices.length > 0 ? (
                  <div className="ud-box ud-donut-split">
                    <SegmentedDonut
                      slices={costSlices}
                      centerValue={totalBudget ? currency(totalBudget, tuitionCur) : undefined}
                      centerLabel="per academic year"
                    />
                    <ul className="ud-bar-list">
                      {costSlices.map((s) => {
                        const pct = totalBudget ? Math.max(4, Math.round((s.value / totalBudget) * 100)) : 50;
                        return (
                          <li key={s.label}>
                            <div className="ud-bar-row-top">
                              <span className="ud-bar-label">{s.label}</span>
                              <strong className="ud-bar-val">{s.display}</strong>
                            </div>
                            <div className="ud-bar-track">
                              <span style={{ width: `${pct}%`, background: s.color }} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <div className="ud-box">
                    <CostsBody university={u} model={view.costs} extras={extras} />
                    <CheckedLine date={costsChecked(u)} />
                  </div>
                )}

                {costMode === "sticker" && (
                  <div className="ud-box">
                    <CostsBody university={u} model={view.costs} extras={extras} />
                    <CheckedLine date={costsChecked(u)} />
                  </div>
                )}
              </section>

              {extras.scholarships && extras.scholarships.length > 0 && (
                <section className="ud-section">
                  <h2>{t("ud.sch.title")}</h2>
                  <div className="ud-box">
                    <ScholarshipsBody items={extras.scholarships} />
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ TAB 5: PROGRAMMES & OUTCOMES ══ */}
          {tab === "programmes" && (
            <>
              {(gradRate != null || retentionRate != null || researchStats) && (
                <section className="ud-section">
                  <h2>Academic & research outcomes</h2>
                  <div className="ud-box">
                    {(gradRate != null || retentionRate != null) && (
                      <div className="ud-gauges-row">
                        {gradRate != null && <SemiGauge pct={gradRate} label="Graduation rate" sub="6-year" tone="blue" />}
                        {retentionRate != null && <SemiGauge pct={retentionRate} label="Retention rate" sub="First-year" tone="emerald" />}
                        {u.scorecard?.earning_above_hs_pct != null && (
                          <SemiGauge pct={u.scorecard.earning_above_hs_pct} label="Earning above HS" sub="10 yrs after entry" tone="indigo" />
                        )}
                      </div>
                    )}
                    {researchStats && (
                      <div className="ud-summary-tiles ud-divider-top">
                        {researchStats.works != null && (
                          <div className="ud-soft-tile">
                            <span>Published works</span>
                            <strong className="is-big">{compactNum(researchStats.works)}</strong>
                          </div>
                        )}
                        {researchStats.citations != null && (
                          <div className="ud-soft-tile">
                            <span>Total citations</span>
                            <strong className="is-big">{compactNum(researchStats.citations)}</strong>
                          </div>
                        )}
                        {researchStats.h_index != null && (
                          <div className="ud-soft-tile">
                            <span>OpenAlex h-index</span>
                            <strong className="is-big">{researchStats.h_index.toLocaleString("en-US")}</strong>
                          </div>
                        )}
                        {researchStats.impact_2yr != null && (
                          <div className="ud-soft-tile">
                            <span>2-yr citation impact</span>
                            <strong className="is-big">{researchStats.impact_2yr}</strong>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="ud-divider-top">
                      <OutcomesBody university={u} />
                    </div>
                  </div>
                </section>
              )}

              {programmeCount > 0 && (
                <section className="ud-section" id="up-programmes">
                  <h2>{t("up.nav.programmes")} ({programmeCount})</h2>
                  <div className="ud-box">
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
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ TAB 6: STUDENT BODY ══ */}
          {tab === "students" && (
            <>
              <section className="ud-section">
                <h2>Enrollment & diversity</h2>
                <div className="ud-box">
                  <div className="ud-gauges-row">
                    {intlShare != null && <SemiGauge pct={intlShare} label="International" sub="Student share" tone="blue" />}
                    {enrollmentAll && enrollmentUG && (
                      <SemiGauge pct={(enrollmentUG.total / enrollmentAll.total) * 100} label="Undergraduate" sub={`${enrollmentUG.total.toLocaleString("en-US")} students`} tone="indigo" />
                    )}
                    {enrollmentAll && enrollmentGrad && (
                      <SemiGauge pct={(enrollmentGrad.total / enrollmentAll.total) * 100} label="Graduate" sub={`${enrollmentGrad.total.toLocaleString("en-US")} students`} tone="emerald" />
                    )}
                  </div>

                  {demographics.length > 0 && (
                    <div className="ud-donut-split ud-divider-top">
                      <SegmentedDonut
                        slices={demographics}
                        centerValue={totalStudents ? totalStudents.toLocaleString("en-US") : undefined}
                        centerLabel="total enrolled"
                      />
                      <ul className="ud-donut-legend">
                        {demographics.map((s) => (
                          <li key={s.label}>
                            <i style={{ background: s.color }} />
                            <span>{s.label}</span>
                            <b>{s.display}</b>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {out.split && (
                    <div className="ud-divider-top">
                      <ul className="ud-bar-list">
                        <li>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">Women</span>
                            <strong className="ud-bar-val">{out.split.women}%</strong>
                          </div>
                          <div className="ud-bar-track"><span style={{ width: `${out.split.women}%`, background: "#0ea5e9" }} /></div>
                        </li>
                        <li>
                          <div className="ud-bar-row-top">
                            <span className="ud-bar-label">Men</span>
                            <strong className="ud-bar-val">{out.split.men}%</strong>
                          </div>
                          <div className="ud-bar-track"><span style={{ width: `${out.split.men}%`, background: "#2563eb" }} /></div>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* ══ TAB 7: CAMPUS, CONTACT & FAQ ══ */}
          {tab === "campus" && (
            <>
              {hasMedia(u) && (
                <section className="ud-section" id="up-media">
                  <h2>{t("up.nav.media")}</h2>
                  <div className="ud-box">
                    <UniversityMedia university={u} />
                  </div>
                </section>
              )}

              <section className="ud-section">
                <h2>Contact & official portals</h2>
                <div className="ud-box">
                  <ul className="ud-contact-list">
                    {u.address && <li><MapPin size={15} /><span>{u.address}</span></li>}
                    {u.phone && <li><Phone size={15} /><span>{u.phone}</span></li>}
                    {glance.location && (
                      <li>
                        <Globe size={15} />
                        <a href={`https://www.openstreetmap.org/?mlat=${glance.location.lat}&mlon=${glance.location.lon}#map=14/${glance.location.lat}/${glance.location.lon}`} target="_blank" rel="noreferrer">
                          Open campus map ({glance.location.lat.toFixed(3)}, {glance.location.lon.toFixed(3)}) ↗
                        </a>
                      </li>
                    )}
                  </ul>
                  <div className="ud-link-chips">
                    {u.website && <a href={u.website} target="_blank" rel="noreferrer">Official website ↗</a>}
                    {u.admissions_url && <a href={u.admissions_url} target="_blank" rel="noreferrer">Admissions ↗</a>}
                    {u.application_url && <a href={u.application_url} target="_blank" rel="noreferrer">Apply portal ↗</a>}
                    {u.financial_aid_url && <a href={u.financial_aid_url} target="_blank" rel="noreferrer">Financial aid ↗</a>}
                    {u.net_price_url && <a href={u.net_price_url} target="_blank" rel="noreferrer">Net price calculator ↗</a>}
                    {(u.social_links || []).map((sl) => (
                      <a key={sl.url} href={sl.url} target="_blank" rel="noreferrer">{sl.label} ↗</a>
                    ))}
                  </div>
                </div>
              </section>

              {extras.guides && extras.guides.length > 0 && (
                <section className="ud-section">
                  <h2>{t("ud.guides.title", { country: countryName(u.country_code) })}</h2>
                  <div className="ud-box">
                    <GuidesBody items={extras.guides} />
                  </div>
                </section>
              )}

              <section className="ud-section">
                <h2>{t("oc.faq.title")}</h2>
                <div className="ud-box">
                  <FaqBody university={u} />
                </div>
              </section>
            </>
          )}

          <DataGaps name={name} website={u.website} present={sections} />
          <SourcesLine university={u} />
        </div>

        {/* ── RIGHT COMPLEMENTARY SIDEBAR (Overlaps Hero Edge!) ───────────── */}
        <aside className="ud-sidebar" aria-label="At a glance and application summary">
          {/* 1. Elevated At a Glance Card */}
          <section className="ud-side-card is-elevated">
            <h3>At a glance</h3>
            <dl className="ud-glance-list">
              {(u.city || u.country_code) && (
                <div>
                  <dt><MapPin size={15} />Location</dt>
                  <dd>{[u.city, countryName(u.country_code)].filter(Boolean).join(", ")}</dd>
                </div>
              )}
              {admitRate != null && (
                <div>
                  <dt><CheckCircle2 size={15} />Acceptance</dt>
                  <dd>{pctFmt(admitRate)}%</dd>
                </div>
              )}
              {tuitionAmt != null && (
                <div>
                  <dt><DollarSign size={15} />Int’l tuition</dt>
                  <dd>{currency(tuitionAmt, tuitionCur)}</dd>
                </div>
              )}
              {totalStudents != null && (
                <div>
                  <dt><Users size={15} />Enrollment</dt>
                  <dd>{totalStudents.toLocaleString("en-US")}</dd>
                </div>
              )}
              {gradRate != null && (
                <div>
                  <dt><GraduationCap size={15} />Graduation</dt>
                  <dd>{Math.round(gradRate)}%</dd>
                </div>
              )}
              {ratioVal != null && (
                <div>
                  <dt><Users size={15} />Student : faculty</dt>
                  <dd>{Math.round(ratioVal)}:1</dd>
                </div>
              )}
              {founded && (
                <div>
                  <dt><Calendar size={15} />Founded</dt>
                  <dd>{founded}</dd>
                </div>
              )}
              {medianSalary != null && (
                <div>
                  <dt><Wallet size={15} />Median salary</dt>
                  <dd>{currency(medianSalary, "USD")}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* 2. Where & When to Apply Card */}
          <section className="ud-side-card">
            <h3>Where to apply</h3>
            <p className="ud-side-platform">
              {direct ? w.portal || t("u2.where.direct") : w.platform.url ? (
                <a href={w.platform.url} target="_blank" rel="noreferrer">{w.platform.name} <ExternalLink size={12} /></a>
              ) : w.platform.name}
            </p>
            <p className="ud-side-note">{t(REASON[w.reason], { country: countryName(u.country_code) })}</p>

            {w.deadline ? (
              <div className="ud-deadline-pill">
                <CalendarDays size={16} aria-hidden="true" />
                <div>
                  <strong>{formatDay(w.deadline.date, lang)}</strong>
                  <span>{w.deadline.title}</span>
                </div>
                <em className={w.deadline.days <= 30 ? "is-soon" : undefined}>{relativeDays(w.deadline.days, lang)}</em>
              </div>
            ) : w.lastCycle ? (
              <div className="ud-deadline-pill is-past">
                <CalendarDays size={16} aria-hidden="true" />
                <div>
                  <strong>{formatDay(w.lastCycle.date, lang)}</strong>
                  <span>{w.lastCycle.title}</span>
                </div>
                <em>{t("u2.where.last")}</em>
              </div>
            ) : null}

            {w.fee && (
              <p className="ud-side-note">{t("u2.where.fee", { fee: currency(w.fee.amount, w.fee.currency) })}</p>
            )}

            <div className="ud-side-btns">
              {w.official && (
                <a className="ud-side-primary" href={w.official.url} target="_blank" rel="noreferrer">
                  {t(OPEN[w.official.kind])} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              <Link className="ud-side-secondary" rel="nofollow" href={"/dashboard/application-practice?u=" + encodeURIComponent(u.slug)}>
                <Play size={13} aria-hidden="true" /> {t("u2.where.practise")}
              </Link>
            </div>
          </section>

          {/* 3. Compact Rankings Card */}
          {view.positions.length > 0 && (
            <section className="ud-side-card">
              <div className="ud-side-head">
                <h3>Rankings</h3>
                <button type="button" className="ud-link-accent" onClick={() => switchTab("rankings")}>Details</button>
              </div>
              <ul className="ud-side-ranks">
                {view.positions.slice(0, 5).map((p) => (
                  <li key={`${p.provider}-${p.scope}-${p.subject}`}>
                    <Trophy size={14} aria-hidden="true" />
                    <span>{p.provider.toUpperCase()}{p.scope !== "World" ? ` (${p.scope})` : ""}</span>
                    <b>{p.label}</b>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 4. Interactive Checklist Card (for signed-in or prep) */}
          {rows.length > 0 && (
            <section className="ud-side-card">
              <div className="ud-side-head">
                <h3>{signedIn ? (left ? `${left} left to prepare` : "All set") : `${rows.length} things to prepare`}</h3>
                {signedIn && <span className="ud-side-count">{done}/{rows.length}</span>}
              </div>
              <RequirementChecklist university={u} rows={rows} interactive={signedIn} />
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function ReportBanner({ note }: { note: NonNullable<ReportNote> }) {
  const { t } = useI18n();
  const tier = note.tier === "reach" || note.tier === "target" || note.tier === "safety" ? fitLabel(t, note.tier) : note.tier;
  return (
    <div className="ud-report-note">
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
