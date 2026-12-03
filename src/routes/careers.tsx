import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowDown, ArrowUpRight, CheckCircle2, ChevronDown, Loader2, MapPin, Briefcase, Calendar, Users, DollarSign, Sparkles, Search, SearchX, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { useSectionTitle } from "@/lib/titles-store";
import { mockJobs } from "@/data/careers-mock";
import { toast } from "sonner";
import { z } from "zod";
import { sendApplicationConfirmation, sendApplicationSms } from "@/lib/career-track.functions";
import { AboutRichText, aboutPlainText } from "@/components/site/AboutRichText";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Integrated Technics" },
      { name: "description", content: "Join a team of certified engineers building mission-critical systems across the region." },
      { property: "og:title", content: "Careers at Integrated Technics" },
      { property: "og:description", content: "Open engineering roles in security, ICT, AV and data center integration. Apply online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ]
  }),
  component: CareersPage,
});

type Job = {
  id: string;
  title_en: string; title_ar: string;
  location_en: string; location_ar: string;
  department_en: string; department_ar: string;
  description_en: string; description_ar: string;
  responsibilities_en: string; responsibilities_ar: string;
  requirements_en: string; requirements_ar: string;
  nice_to_have_en: string; nice_to_have_ar: string;
  benefits_en: string; benefits_ar: string;
  employment_type: "full_time" | "part_time" | "contract" | "internship";
  experience_level: "intern" | "junior" | "mid" | "senior" | "lead";
  remote_policy: "onsite" | "hybrid" | "remote";
  min_years_experience: number;
  openings: number;
  deadline: string | null;
  salary_min: number | null; salary_max: number | null; salary_currency: string;
  skills: string[];
};

const TYPE_LABEL: Record<string, { en: string; ar: string }> = {
  full_time: { en: "Full-time", ar: "دوام كامل" },
  part_time: { en: "Part-time", ar: "دوام جزئي" },
  contract: { en: "Contract", ar: "عقد" },
  internship: { en: "Internship", ar: "تدريب" },
};
const LEVEL_LABEL: Record<string, { en: string; ar: string }> = {
  intern: { en: "Intern", ar: "متدرب" }, junior: { en: "Junior", ar: "مبتدئ" },
  mid: { en: "Mid-level", ar: "متوسط" }, senior: { en: "Senior", ar: "خبير" }, lead: { en: "Lead", ar: "قيادي" },
};
const REMOTE_LABEL: Record<string, { en: string; ar: string }> = {
  onsite: { en: "On-site", ar: "حضوري" }, hybrid: { en: "Hybrid", ar: "هجين" }, remote: { en: "Remote", ar: "عن بُعد" },
};

function CareersPage() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const sectionTitle = useSectionTitle("page.careers");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Job | null>(null);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");

  useEffect(() => {
    let mounted = true;
    (async () => {
      let rows: any[] = [];
      try {
        const { data } = await supabase
          .from("career_jobs")
          .select("*")
          .eq("active", true)
          .order("sort_order", { ascending: true });
        rows = (data as any[]) ?? [];
      } catch {
        rows = [];
      }
      // Fall back to demo postings so the page is never empty.
      if (rows.length === 0) rows = mockJobs as any[];
      if (mounted) { setJobs(rows as Job[]); setLoading(false); }
    })();
    return () => { mounted = false; };
  }, []);

  const departments = useMemo(() => {
    const items = new Map<string, string>();
    jobs.forEach((job) => {
      const value = job.department_en || job.department_ar;
      const label = ar ? job.department_ar || job.department_en : job.department_en;
      if (value && label) items.set(value, label);
    });
    return Array.from(items, ([value, label]) => ({ value, label }));
  }, [jobs, ar]);

  const filteredJobs = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return jobs.filter((job) => {
      const departmentValue = job.department_en || job.department_ar;
      if (department !== "all" && departmentValue !== department) return false;
      if (!needle) return true;
      const searchable = [
        job.title_en, job.title_ar, job.location_en, job.location_ar,
        job.department_en, job.department_ar, ...(job.skills ?? []),
      ].join(" ").toLocaleLowerCase();
      return searchable.includes(needle);
    });
  }, [jobs, query, department]);

  const locationCount = useMemo(() => new Set(jobs.map((job) => ar ? job.location_ar || job.location_en : job.location_en).filter(Boolean)).size, [jobs, ar]);
  const hasFilters = query.trim().length > 0 || department !== "all";
  const clearFilters = () => { setQuery(""); setDepartment("all"); };

  return (
    <div className="bg-background">
      <section className="gradient-surface relative overflow-hidden border-b border-border/70">
        <div className="absolute inset-0 grid-bg opacity-40" aria-hidden="true" />
        <div className="container relative z-10 mx-auto px-4 py-8 sm:py-12 lg:px-8 lg:py-20">
          <div className="grid items-center gap-7 md:grid-cols-2 md:gap-12">
            <div>
              <div className="mb-4 inline-flex items-center rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                {sectionTitle.badge || (ar ? "الوظائف" : "Careers")}
              </div>
              <h1 className="max-w-xl text-[2rem] font-bold leading-[1.12] sm:text-5xl lg:text-6xl">
                {sectionTitle.title || (ar ? "ابنِ ما له معنى." : "Build what matters.")}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted-foreground sm:text-lg">
                {sectionTitle.subtitle || (ar ? "انضم إلى فريق من المهندسين المعتمدين الذين يقدمون أنظمة معقدة لأكثر مؤسسات المنطقة تطلباً." : "Join a team of certified engineers delivering complex systems for the region's most demanding enterprises.")}
              </p>
              <Button asChild size="lg" className="mt-5 h-12 w-full rounded-xl bg-accent px-5 text-accent-foreground shadow-sm hover:bg-accent/90 sm:w-auto">
                <a href="#open-roles">
                  {ar ? "استكشف الوظائف المتاحة" : "Explore open roles"}
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              {!loading && jobs.length > 0 && (
                <dl className="mt-6 grid max-w-sm grid-cols-2 gap-3">
                  <div className="rounded-xl border bg-card/80 px-4 py-3 shadow-sm">
                    <dt className="text-xs text-muted-foreground">{ar ? "وظائف متاحة" : "Open roles"}</dt>
                    <dd className="mt-1 text-2xl font-bold text-foreground">{jobs.length}</dd>
                  </div>
                  <div className="rounded-xl border bg-card/80 px-4 py-3 shadow-sm">
                    <dt className="text-xs text-muted-foreground">{ar ? "مواقع العمل" : "Work locations"}</dt>
                    <dd className="mt-1 text-2xl font-bold text-foreground">{locationCount}</dd>
                  </div>
                </dl>
              )}
            </div>
            <div className="relative aspect-[16/8] min-h-0 overflow-hidden rounded-2xl border border-border/70 shadow-lg sm:aspect-video md:aspect-auto md:h-full md:min-h-[360px]">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop"
                alt={ar ? "فريق العمل" : "Our team"}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-primary/85 p-3 text-primary-foreground backdrop-blur-sm sm:p-4">
                <p className="text-sm font-medium">{ar ? "خبرة حقيقية. عمل جماعي. أثر يدوم." : "Real expertise. Shared purpose. Lasting impact."}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section id="open-roles" className="py-8 sm:py-12 md:py-16">
        <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent">{ar ? "فرصك القادمة" : "Your next opportunity"}</p>
            <h2 className="text-2xl font-bold sm:text-3xl">{ar ? "ابحث عن دورك المناسب" : "Find your next role"}</h2>
          </div>
          {!loading && jobs.length > 0 && (
            <span className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground" aria-live="polite">
              {filteredJobs.length} {ar ? "وظائف" : filteredJobs.length === 1 ? "role" : "roles"}
            </span>
          )}
        </div>

        {!loading && jobs.length > 0 && (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={ar ? "ابحث بالمسمى الوظيفي أو المهارة أو الموقع" : "Search by role, skill, or location"}
                aria-label={ar ? "البحث في الوظائف" : "Search open roles"}
                className="h-12 rounded-xl bg-card ps-11 pe-11 text-sm shadow-sm"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label={ar ? "مسح البحث" : "Clear search"} className="absolute end-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger
                aria-label={ar ? "تصفية حسب القسم" : "Filter by department"}
                className="h-12 w-full rounded-xl bg-card text-sm shadow-sm sm:w-64"
              >
                <SelectValue placeholder={ar ? "كل الأقسام" : "All departments"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{ar ? "كل الأقسام" : "All departments"}</SelectItem>
                {departments.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {loading ? (
          <div className="grid gap-3" role="status" aria-label={ar ? "جارٍ تحميل الوظائف" : "Loading open roles"}>
            {[0, 1, 2].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl border bg-muted/60" />)}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed px-5 py-16 text-center text-muted-foreground">
            {ar ? "لا توجد وظائف مفتوحة حالياً. تابعنا قريباً." : "No open positions right now. Check back soon."}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-muted/20 px-5 py-12 text-center">
            <SearchX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold">{ar ? "لا توجد نتائج مطابقة" : "No matching roles"}</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{ar ? "جرّب عبارة بحث أخرى أو اعرض جميع الأقسام." : "Try a different keyword or browse all departments."}</p>
            {hasFilters && <Button variant="outline" onClick={clearFilters} className="mt-5 h-11 rounded-xl">{ar ? "مسح عوامل التصفية" : "Clear filters"}</Button>}
          </div>
        ) : (
          <div className="grid gap-3 sm:gap-4">
            {filteredJobs.map((job) => <JobCard key={job.id} job={job} ar={ar} onApply={() => setActive(job)} />)}
          </div>
        )}
      </Section>
      <ApplyDialog job={active} onClose={() => setActive(null)} ar={ar} />
    </div>
  );
}

function JobCard({ job: j, ar, onApply }: { job: Job; ar: boolean; onApply: () => void }) {
  const [open, setOpen] = useState(false);
  const title = ar ? j.title_ar || j.title_en : j.title_en;
  const loc = ar ? j.location_ar || j.location_en : j.location_en;
  const dept = ar ? j.department_ar || j.department_en : j.department_en;
  const desc = ar ? j.description_ar || j.description_en : j.description_en;
  const resp = ar ? j.responsibilities_ar || j.responsibilities_en : j.responsibilities_en;
  const req = ar ? j.requirements_ar || j.requirements_en : j.requirements_en;
  const nice = ar ? j.nice_to_have_ar || j.nice_to_have_en : j.nice_to_have_en;
  const ben = ar ? j.benefits_ar || j.benefits_en : j.benefits_en;
  const skills = Array.isArray(j.skills) ? j.skills : [];
  const detailsId = `job-details-${j.id}`;
  const salary = j.salary_min || j.salary_max
    ? `${j.salary_min ?? "?"}–${j.salary_max ?? "?"} ${j.salary_currency}`
    : null;

  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-md">
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {dept && <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">{dept}</p>}
            <h3 className="text-lg font-semibold leading-snug sm:text-xl">{title}</h3>
          </div>
          <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-medium text-accent">{LEVEL_LABEL[j.experience_level]?.[ar ? "ar" : "en"]}</span>
        </div>

        <div className="mt-4 grid gap-2.5 text-sm text-muted-foreground sm:grid-cols-2">
          {loc && <span className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted"><MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" /></span>{loc}</span>}
          <span className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted"><Briefcase className="h-3.5 w-3.5 text-accent" aria-hidden="true" /></span>{TYPE_LABEL[j.employment_type]?.[ar ? "ar" : "en"]} · {REMOTE_LABEL[j.remote_policy]?.[ar ? "ar" : "en"]}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
          {j.min_years_experience > 0 && <span className="inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" />{j.min_years_experience}+ {ar ? "سنوات خبرة" : "years' experience"}</span>}
          {j.openings > 1 && <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" aria-hidden="true" />{j.openings} {ar ? "شواغر" : "openings"}</span>}
          {salary && <span className="inline-flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" aria-hidden="true" /><span dir="ltr">{salary}</span></span>}
          {j.deadline && <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" aria-hidden="true" />{ar ? "آخر موعد" : "Closes"} <span dir="ltr">{j.deadline}</span></span>}
        </div>

        {!open && desc && <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">{aboutPlainText(desc)}</p>}
        {!open && skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.slice(0, 3).map((skill) => <span key={skill} className="rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">{skill}</span>)}
            {skills.length > 3 && <span className="rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">+{skills.length - 3}</span>}
          </div>
        )}

        <div className="mt-5 grid grid-cols-[0.9fr_1.1fr] gap-2.5 sm:ms-auto sm:max-w-xs">
          <Button variant="outline" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls={detailsId} className="h-11 rounded-xl">
            {open ? (ar ? "إخفاء التفاصيل" : "Hide details") : (ar ? "عرض التفاصيل" : "View details")}
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </Button>
          <Button onClick={onApply} className="h-11 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90">
            {ar ? "قدّم الآن" : "Apply now"}
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {open && (
        <div id={detailsId} className="grid animate-in gap-5 border-t bg-muted/20 p-4 text-sm fade-in slide-in-from-top-2 sm:p-6">
          {desc && <AboutRichText value={desc} className="leading-6 text-muted-foreground [&_p]:mb-2" />}
          {skills.length > 0 && (
            <div>
              <div className="font-semibold mb-2">{ar ? "المهارات" : "Skills"}</div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs sm:text-sm text-muted-foreground">
                {skills.map((skill) => (
                  <li key={skill} className="flex items-start gap-2 rounded-lg border bg-card px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent mt-0.5" aria-hidden="true" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {resp && <Bulleted title={ar ? "المسؤوليات" : "Responsibilities"} text={resp} />}
          {req && <Bulleted title={ar ? "المتطلبات" : "Requirements"} text={req} />}
          {nice && <Bulleted title={ar ? "مرغوب فيه" : "Nice to have"} text={nice} />}
          {ben && <Bulleted title={ar ? "المزايا" : "Benefits"} text={ben} />}
        </div>
      )}
    </article>
  );
}

function Bulleted({ title, text }: { title: string; text: string }) {
  const isHtml = /<[a-z][\s\S]*>/i.test(text);
  const items = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  return (
    <div>
      <div className="font-semibold mb-1.5">{title}</div>
      {isHtml ? (
        <AboutRichText value={text} className="text-muted-foreground [&_ul]:my-1 [&_ol]:my-1 [&_p]:mb-2" />
      ) : (
        <ul className="list-disc ps-5 space-y-1 text-muted-foreground">
          {items.map((it, i) => <li key={i}>{it.replace(/^[-•]\s*/, "")}</li>)}
        </ul>
      )}
    </div>
  );
}

const applySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().regex(/^[0-9+\s\-()]{7,20}$/, "Invalid phone"),
  nationality: z.string().trim().max(80).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  gender: z.string().trim().min(2).max(20),
  current_title: z.string().trim().max(120).optional().default(""),
  current_company: z.string().trim().max(120).optional().default(""),
  years_experience: z.number().int().min(0).max(60),
  highest_education: z.string().trim().min(2).max(120),
  university: z.string().trim().max(160).optional().default(""),
  expected_salary: z.number().min(0).max(10_000_000).optional().nullable(),
  salary_currency: z.string().trim().min(1).max(4).default("USD"),
  notice_period_days: z.number().int().min(0).max(365).optional().nullable(),
  earliest_start_date: z.string().optional().default(""),
  source: z.string().trim().max(80).optional().default(""),
  resume_url: z.string().trim().max(500).optional().default(""),
  linkedin_url: z.string().trim().url().max(500).optional().or(z.literal("")),
  portfolio_url: z.string().trim().url().max(500).optional().or(z.literal("")),
  skills: z.string().trim().max(500).optional().default(""),
  languages: z.string().trim().max(200).optional().default(""),
  cover_letter: z.string().trim().min(50, "Please write at least 50 characters").max(3000),
  consent_processing: z.literal(true, { errorMap: () => ({ message: "Consent required" }) }),
});

const EDU_OPTIONS = [
  { v: "high_school", en: "High school", ar: "ثانوية عامة" },
  { v: "diploma", en: "Diploma", ar: "دبلوم" },
  { v: "bachelor", en: "Bachelor's", ar: "بكالوريوس" },
  { v: "master", en: "Master's", ar: "ماجستير" },
  { v: "phd", en: "PhD", ar: "دكتوراه" },
];
const SOURCE_OPTIONS = ["LinkedIn", "Company website", "Referral", "Job board", "Social media", "Other"];

// We're keeping COUNTRIES_OPTIONS as fallback or removing? Let's just remove it if unused, but it's okay to keep if needed elsewhere.
const COUNTRIES_OPTIONS = [
  { v: "Saudi Arabia", ar: "السعودية" },
  { v: "United Arab Emirates", ar: "الإمارات العربية المتحدة" },
  { v: "Kuwait", ar: "الكويت" },
  { v: "Qatar", ar: "قطر" },
  { v: "Bahrain", ar: "البحرين" },
  { v: "Oman", ar: "عمان" },
  { v: "Egypt", ar: "مصر" },
  { v: "Jordan", ar: "الأردن" },
  { v: "Lebanon", ar: "لبنان" },
  { v: "Syria", ar: "سوريا" },
  { v: "Iraq", ar: "العراق" },
  { v: "United States", ar: "الولايات المتحدة" },
  { v: "United Kingdom", ar: "المملكة المتحدة" },
  { v: "India", ar: "الهند" },
  { v: "Pakistan", ar: "باكستان" },
  { v: "Philippines", ar: "الفلبين" },
  { v: "Other", ar: "أخرى" },
];

const GENDER_OPTIONS = [
  { v: "male", en: "Male", ar: "ذكر" },
  { v: "female", en: "Female", ar: "أنثى" },
];

function ApplyDialog({ job, onClose, ar }: { job: Job | null; onClose: () => void; ar: boolean }) {
  const [locations, setLocations] = useState<any[]>([]);
  const [nationalities, setNationalities] = useState<any[]>([]);

  useEffect(() => {
    if (job) {
      (supabase as any).from("sys_locations").select("*").eq("is_active", true).order("country_en").then((res: any) => setLocations(res.data || []));
      (supabase as any).from("sys_nationalities").select("*").eq("is_active", true).order("name_en").then((res: any) => setNationalities(res.data || []));
    }
  }, [job]);

  const countries = useMemo(() => {
    const map = new Map<string, any>();
    locations.forEach(l => {
      if (!map.has(l.country_en)) {
        map.set(l.country_en, { en: l.country_en, ar: l.country_ar });
      }
    });
    return Array.from(map.values());
  }, [locations]);

  const initial = {
    full_name: "", email: "", phone: "",
    nationality: "", country: "", city: "", gender: "",
    current_title: "", current_company: "",
    years_experience: 0, highest_education: "bachelor", university: "",
    expected_salary: null as number | null, salary_currency: "USD",
    notice_period_days: null as number | null, earliest_start_date: "",
    source: "", resume_url: "", linkedin_url: "", portfolio_url: "",
    skills: "", languages: "", cover_letter: "", consent_processing: false,
  };
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const currentCities = useMemo(() => {
    return locations.filter(l => l.country_en === form.country || l.country_ar === form.country);
  }, [locations, form.country]);

  useEffect(() => { if (job) { setForm(initial); setDone(null); setResumeFile(null); } /* eslint-disable-next-line */ }, [job]);

  const update = <K extends keyof typeof form>(k: K, v: typeof form[K]) => setForm(prev => ({ ...prev, [k]: v }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setResumeFile(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error(ar ? "يجب أن يكون حجم الملف أقل من 2 ميغابايت" : "File size must be less than 2MB");
      e.target.value = "";
      return;
    }
    const allowedMime = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['pdf', 'doc', 'docx'].includes(ext) || (file.type && !allowedMime.includes(file.type))) {
      toast.error(ar ? "يرجى رفع ملف بصيغة PDF أو Word (.pdf, .doc, .docx)" : "Please upload a PDF or Word document (.pdf, .doc, .docx)");
      e.target.value = "";
      return;
    }
    setResumeFile(file);
    update("resume_url", "");
  };

  const submit = async () => {
    const parsed = applySchema.safeParse(form);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      toast.error(`${first.path.join(".")}: ${first.message}`);
      return;
    }
    if (!form.resume_url && !resumeFile) {
      toast.error(ar ? "يرجى تقديم السيرة الذاتية (رابط أو ملف)" : "Please provide a resume URL or upload a file");
      return;
    }
    setSubmitting(true);

    let uploadedUrl = form.resume_url;
    if (resumeFile) {
      const rawExt = resumeFile.name.split('.').pop() || "pdf";
      const ext = rawExt.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 5);
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upError } = await supabase.storage.from("career-resumes").upload(filename, resumeFile);
      if (upError) {
        toast.error(ar ? "تعذر رفع الملف" : "Could not upload file");
        setSubmitting(false);
        return;
      }
      const { data: pubData } = supabase.storage.from("career-resumes").getPublicUrl(filename);
      uploadedUrl = pubData.publicUrl;
    }

    const d = parsed.data;
    const isDemo = !!job?.id?.startsWith("mock-");
    if (isDemo) {
      // Demo posting: no database row to attach to, acknowledge locally.
      await new Promise(r => setTimeout(r, 600));
      setSubmitting(false);
      setDone(`DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      return;
    }
    const extraInfo = `
[Additional Info]
Location: ${[d.city, d.country].filter(Boolean).join(", ") || "-"} | Nationality: ${d.nationality || "-"} | Gender: ${d.gender}
Current: ${d.current_title} at ${d.current_company} | Exp: ${d.years_experience}y
Education: ${d.highest_education} (${d.university})
Salary: ${d.expected_salary} ${d.salary_currency} | Notice: ${d.notice_period_days}d | Start: ${d.earliest_start_date || "-"}
Source: ${d.source}
Portfolio: ${d.portfolio_url || "-"}
Skills: ${(d.skills || "").split(",").map(s => s.trim()).filter(Boolean).join(", ")}
Languages: ${(d.languages || "").split(",").map(s => s.trim()).filter(Boolean).join(", ")}

[Cover Letter]
${d.cover_letter}
`.trim();

    const payload = {
      job_id: job?.id,
      full_name: d.full_name,
      email: d.email,
      phone: d.phone,
      resume_url: uploadedUrl,
      linkedin_url: d.linkedin_url || "",
      cover_letter: extraInfo,
    };
    const { data, error } = await (supabase as any)
      .from("career_applications")
      .insert(payload)
      .select("ref")
      .single();
    setSubmitting(false);
    if (error) { toast.error(ar ? "تعذر إرسال الطلب" : "Could not submit"); return; }
    const applicationRef = data?.ref ?? null;
    setDone(applicationRef);
    if (applicationRef) {
      try {
        await sendApplicationConfirmation({ data: { ref: applicationRef, origin: window.location.origin } });
      } catch { /* confirmation email is best-effort */ }
      try {
        await sendApplicationSms({ data: { ref: applicationRef, origin: window.location.origin } });
      } catch { /* SMS / WhatsApp receipt is best-effort */ }
    }
  };

  return (
    <Dialog open={!!job} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bottom-0 left-0 top-auto max-h-[92dvh] max-w-none translate-x-0 translate-y-0 gap-5 overflow-y-auto rounded-t-3xl border-x-0 border-b-0 p-4 pb-0 sm:bottom-auto sm:left-[50%] sm:top-[50%] sm:max-w-4xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl sm:border sm:p-6 sm:pb-6">
        <DialogHeader className="pe-9 text-start">
          <DialogTitle className="text-xl leading-7">{done ? (ar ? "تم استلام طلبك" : "Application received") : (ar ? `التقديم على: ${job ? (job.title_ar || job.title_en) : ""}` : `Apply: ${job?.title_en ?? ""}`)}</DialogTitle>
          {!done && <DialogDescription className="leading-6">{ar ? "أكمل بياناتك أدناه. الحقول المميزة بعلامة * مطلوبة." : "Complete your details below. Fields marked * are required."}</DialogDescription>}
        </DialogHeader>
        {done ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
            <p className="text-sm">{ar ? "شكراً لك. سيقوم فريقنا بمراجعة طلبك والتواصل معك قريباً." : "Thanks. Our team will review your application and reach out shortly."}</p>
            <p className="text-xs text-muted-foreground">{ar ? "رقم المرجع:" : "Reference:"} <span className="font-mono">{done}</span></p>
            <p className="text-xs text-muted-foreground">{ar ? "أرسلنا تأكيداً بالبريد الإلكتروني ورسالة نصية / واتساب تحتوي على رقم المرجع ورابط التتبع." : "We sent a confirmation by email and an SMS / WhatsApp message with this reference number and tracking link."}</p>
            {!done.startsWith("DEMO-") && (
              <Button asChild variant="outline" className="w-full">
                <Link to="/track-application" search={{ ref: done, email: form.email }}>
                  {ar ? "تتبع حالة طلبي" : "Track my application"}
                </Link>
              </Button>
            )}
            <Button onClick={onClose} className="w-full">{ar ? "إغلاق" : "Close"}</Button>
          </div>
        ) : (
          <div className="space-y-5">
            <Fieldset title={ar ? "المعلومات الشخصية" : "Personal information"}>
              <div className="grid sm:grid-cols-3 gap-3">
                <Field label={ar ? "الاسم الكامل *" : "Full name *"}><Input value={form.full_name} onChange={e => update("full_name", e.target.value)} /></Field>
                <Field label={ar ? "البريد الإلكتروني *" : "Email *"}><Input dir="ltr" type="email" value={form.email} onChange={e => update("email", e.target.value)} /></Field>
                <Field label={ar ? "الهاتف *" : "Phone *"}><Input dir="ltr" value={form.phone} onChange={e => update("phone", e.target.value)} /></Field>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                <Field label={ar ? "الجنسية" : "Nationality"}>
                  <Select value={form.nationality} onValueChange={v => update("nationality", v)}>
                    <SelectTrigger><SelectValue placeholder={ar ? "اختر..." : "Select..."} /></SelectTrigger>
                    <SelectContent>
                      {nationalities.length > 0 ? nationalities.map(o => <SelectItem key={o.id} value={o.name_en}>{ar ? o.name_ar : o.name_en}</SelectItem>) : COUNTRIES_OPTIONS.map(o => <SelectItem key={o.v} value={o.v}>{ar ? o.ar : o.v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={ar ? "الدولة" : "Country"}>
                  <Select value={form.country} onValueChange={v => { update("country", v); update("city", ""); }}>
                    <SelectTrigger><SelectValue placeholder={ar ? "اختر..." : "Select..."} /></SelectTrigger>
                    <SelectContent>
                      {countries.length > 0 ? countries.map(o => <SelectItem key={o.en} value={o.en}>{ar ? o.ar : o.en}</SelectItem>) : COUNTRIES_OPTIONS.map(o => <SelectItem key={o.v} value={o.v}>{ar ? o.ar : o.v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={ar ? "المدينة" : "City"}>
                  {countries.length > 0 ? (
                    <Select value={form.city} onValueChange={v => update("city", v)}>
                      <SelectTrigger><SelectValue placeholder={ar ? "اختر..." : "Select..."} /></SelectTrigger>
                      <SelectContent>
                        {currentCities.map(o => <SelectItem key={o.id} value={o.city_en}>{ar ? o.city_ar : o.city_en}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input value={form.city} onChange={e => update("city", e.target.value)} />
                  )}
                </Field>
                <Field label={ar ? "الجنس *" : "Gender *"}>
                  <Select value={form.gender} onValueChange={v => update("gender", v)}>
                    <SelectTrigger><SelectValue placeholder={ar ? "اختر..." : "Select..."} /></SelectTrigger>
                    <SelectContent>
                      {GENDER_OPTIONS.map(o => <SelectItem key={o.v} value={o.v}>{ar ? o.ar : o.en}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </Fieldset>

            <Fieldset title={ar ? "الخبرة المهنية" : "Professional experience"}>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                <Field label={ar ? "المسمى الوظيفي الحالي" : "Current job title"}><Input value={form.current_title} onChange={e => update("current_title", e.target.value)} /></Field>
                <Field label={ar ? "الشركة الحالية" : "Current company"}><Input value={form.current_company} onChange={e => update("current_company", e.target.value)} /></Field>
                <Field label={ar ? "سنوات الخبرة *" : "Years of experience *"}><Input type="number" min={0} max={60} value={form.years_experience} onChange={e => update("years_experience", Number(e.target.value) || 0)} /></Field>
                <Field label={ar ? "مدة الإشعار (أيام)" : "Notice period (days)"}><Input type="number" min={0} value={form.notice_period_days ?? ""} onChange={e => update("notice_period_days", e.target.value ? Number(e.target.value) : null)} /></Field>
              </div>
            </Fieldset>

            <Fieldset title={ar ? "التعليم" : "Education"}>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label={ar ? "أعلى مؤهل *" : "Highest education *"}>
                  <Select value={form.highest_education} onValueChange={v => update("highest_education", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EDU_OPTIONS.map(o => <SelectItem key={o.v} value={o.v}>{ar ? o.ar : o.en}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={ar ? "الجامعة / المؤسسة" : "University / institution"}><Input value={form.university} onChange={e => update("university", e.target.value)} /></Field>
              </div>
            </Fieldset>

            <Fieldset title={ar ? "التوفر والراتب" : "Availability & compensation"}>
              <div className="grid sm:grid-cols-3 gap-3">
                <Field label={ar ? "الراتب المتوقع" : "Expected salary"}><Input type="number" min={0} value={form.expected_salary ?? ""} onChange={e => update("expected_salary", e.target.value ? Number(e.target.value) : null)} /></Field>
                <Field label={ar ? "العملة" : "Currency"}><Input maxLength={4} value={form.salary_currency} onChange={e => update("salary_currency", e.target.value.toUpperCase())} /></Field>
                <Field label={ar ? "أقرب تاريخ للبدء" : "Earliest start"}><Input type="date" value={form.earliest_start_date} onChange={e => update("earliest_start_date", e.target.value)} /></Field>
              </div>
            </Fieldset>

            <Fieldset title={ar ? "الروابط والمهارات" : "Links & skills"}>
              <Field label={ar ? "السيرة الذاتية (رابط أو ملف) *" : "Resume (URL or File) *"}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <Input dir="ltr" placeholder="https://" value={form.resume_url} onChange={e => { update("resume_url", e.target.value); setResumeFile(null); }} disabled={!!resumeFile} className="flex-1" />
                  <span className="text-muted-foreground text-sm shrink-0">{ar ? "أو رفع ملف:" : "or upload:"}</span>
                  <Input type="file" className="flex-1" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                </div>
                {resumeFile && <p className="text-xs text-green-600 mt-1.5 font-medium">{resumeFile.name} ({Math.round(resumeFile.size / 1024)} KB)</p>}
              </Field>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                <Field label={ar ? "لينكدإن" : "LinkedIn"}><Input dir="ltr" placeholder="https://linkedin.com/in/..." value={form.linkedin_url} onChange={e => update("linkedin_url", e.target.value)} /></Field>
                <Field label={ar ? "معرض الأعمال" : "Portfolio"}><Input dir="ltr" placeholder="https://" value={form.portfolio_url} onChange={e => update("portfolio_url", e.target.value)} /></Field>
                <Field label={ar ? "المهارات (مفصولة بفواصل)" : "Skills (comma-separated)"}><Input placeholder="React, Node.js, SQL" value={form.skills} onChange={e => update("skills", e.target.value)} /></Field>
                <Field label={ar ? "اللغات" : "Languages"}><Input placeholder={ar ? "العربية, الإنجليزية" : "English, Arabic"} value={form.languages} onChange={e => update("languages", e.target.value)} /></Field>
              </div>
            </Fieldset>

            <Fieldset title={ar ? "معلومات إضافية" : "Additional info"}>
              <Field label={ar ? "كيف سمعت عنا؟" : "How did you hear about us?"}>
                <Select value={form.source} onValueChange={v => update("source", v)}>
                  <SelectTrigger><SelectValue placeholder={ar ? "اختر" : "Select"} /></SelectTrigger>
                  <SelectContent>{SOURCE_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label={ar ? "خطاب التقديم *" : "Cover letter *"}>
                <Textarea rows={5} placeholder={ar ? "أخبرنا عن نفسك ولماذا أنت مناسب لهذه الوظيفة..." : "Tell us about yourself and why you're a fit..."} value={form.cover_letter} onChange={e => update("cover_letter", e.target.value)} />
                <p className="text-xs text-muted-foreground mt-1">{form.cover_letter.length}/3000</p>
              </Field>
            </Fieldset>

            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={form.consent_processing} onCheckedChange={(v) => update("consent_processing", !!v)} className="mt-0.5" />
              <span>{ar ? "أوافق على معالجة بياناتي الشخصية لأغراض التوظيف وفقاً لسياسة الخصوصية." : "I consent to my personal data being processed for recruitment purposes per the privacy policy."}</span>
            </label>

            <DialogFooter className="sticky bottom-0 -mx-4 mt-2 grid grid-cols-[0.8fr_1.2fr] gap-2 border-t bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:mx-0 sm:flex sm:justify-end sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0">
              <Button variant="outline" onClick={onClose} className="h-12 w-full rounded-xl sm:w-auto">{ar ? "إلغاء" : "Cancel"}</Button>
              <Button onClick={submit} disabled={submitting} className="h-12 w-full rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 sm:w-auto">{submitting ? <><Loader2 className="h-4 w-4 animate-spin" />{ar ? "جارٍ الإرسال..." : "Submitting..."}</> : (ar ? "إرسال الطلب" : "Submit application")}</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Fieldset({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border bg-muted/20 p-3.5 sm:p-5">
      <h3 className="border-b pb-3 text-sm font-semibold text-foreground">{title}</h3>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="min-w-0 [&_button[role=combobox]]:h-11 [&_button[role=combobox]]:rounded-xl [&_input]:h-11 [&_input]:rounded-xl [&_textarea]:rounded-xl"><Label className="mb-2 block text-xs font-medium">{label}</Label>{children}</div>;
}
