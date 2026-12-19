import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  Search,
  MapPin,
  Calendar,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Trophy,
  Briefcase,
  Wrench,
  Filter,
  Info,
  ShieldCheck,
  GraduationCap,
  Cpu,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import {
  eceOpportunities,
  checkEligibility,
  qualificationOptions,
  yearOptions,
  specializationOptions,
  locationOptions,
  type OpportunityCategory,
  type StudentProfile,
  type Opportunity,
} from '@/lib/ece-opportunities';

export default function OpportunityFinderPage() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<StudentProfile>({
    qualification: '',
    yearOrSemester: '',
    skills: '',
    specialization: '',
    location: '',
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<OpportunityCategory | 'All'>('All');
  const [specializationFilter, setSpecializationFilter] = useState('All');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }
  if (!user) return null;

  const updateProfile = (key: keyof StudentProfile, value: string) => {
    setProfile((p) => ({ ...p, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.qualification && profile.yearOrSemester) {
      setHasSubmitted(true);
    }
  };

  const filteredOpportunities = useMemo(() => {
    let list = eceOpportunities;

    if (categoryFilter !== 'All') {
      list = list.filter((o) => o.category === categoryFilter);
    }

    if (specializationFilter !== 'All') {
      list = list.filter((o) => o.eceSpecialization.includes(specializationFilter));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.organizer.toLowerCase().includes(q) ||
          o.eceSpecialization.some((s) => s.toLowerCase().includes(q)) ||
          o.description.toLowerCase().includes(q)
      );
    }

    if (profile.location && profile.location !== 'Any location') {
      const loc = profile.location.toLowerCase();
      list = list.filter(
        (o) => o.location.toLowerCase().includes(loc) || o.location.toLowerCase().includes('pan-india')
      );
    }

    return list;
  }, [categoryFilter, specializationFilter, searchQuery, profile.location]);

  return (
    <div className="flex min-h-screen flex-col bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ ECE Opportunities</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 hover:bg-mist-100">
              <ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-6 sm:px-8 sm:py-8">
        {/* Hero */}
        <div className="mb-6 flex items-start gap-3">
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-600 to-teal-700 text-white shadow-lg">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">ECE Opportunity Finder</h1>
            <p className="mt-1 text-sm text-navy-500">
              Discover hackathons, internships, and apprenticeships exclusively for Electronics and Communication Engineering students. Filter CSE-only and IT-only listings are excluded.
            </p>
          </div>
        </div>

        {/* ECE-only notice */}
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
          <ShieldCheck className="h-4 w-4 shrink-0 text-teal-600" />
          <p className="text-sm text-teal-800">
            <span className="font-semibold">ECE-exclusive:</span> Every listing here has been filtered for ECE eligibility. Computer Science-only, IT-only, and generic software-development opportunities are excluded.
          </p>
        </div>

        {/* Student profile form */}
        <section className="mb-6 rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-teal-600" />
            <h2 className="font-display text-lg font-bold text-navy-900">Your Student Profile</h2>
          </div>
          <p className="mb-4 text-sm text-navy-500">
            Tell us your qualification and year so we can match you with eligible opportunities. Your information is matched against each listing's official eligibility criteria.
          </p>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldSelect
              label="Qualification"
              value={profile.qualification}
              onChange={(v) => updateProfile('qualification', v)}
              options={qualificationOptions}
              required
            />
            <FieldSelect
              label="Current Year / Semester"
              value={profile.yearOrSemester}
              onChange={(v) => updateProfile('yearOrSemester', v)}
              options={yearOptions}
              required
            />
            <FieldSelect
              label="ECE Specialization Interest"
              value={profile.specialization}
              onChange={(v) => updateProfile('specialization', v)}
              options={specializationOptions}
            />
            <FieldSelect
              label="Preferred Location"
              value={profile.location}
              onChange={(v) => updateProfile('location', v)}
              options={locationOptions}
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
                Technical Skills
              </label>
              <input
                type="text"
                value={profile.skills}
                onChange={(e) => updateProfile('skills', e.target.value)}
                placeholder="e.g. C, Arduino, Verilog, PCB Design, Python..."
                className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder-navy-300 outline-none transition-colors focus:border-teal-500 focus:bg-white"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                disabled={!profile.qualification || !profile.yearOrSemester}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-teal-600 disabled:opacity-50"
              >
                <Filter className="h-4 w-4" />
                Find My Eligible Opportunities
              </button>
            </div>
          </form>
        </section>

        {hasSubmitted ? (
          <>
            {/* Search + filters */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search opportunities..."
                  className="w-full rounded-xl border border-mist-200 bg-white px-10 py-2.5 text-sm font-medium text-navy-900 outline-none focus:border-teal-500"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-navy-400 hover:bg-mist-100">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as OpportunityCategory | 'All')}
                className="rounded-xl border border-mist-200 bg-white px-3 py-2.5 text-sm font-medium text-navy-900 outline-none focus:border-teal-500"
              >
                <option value="All">All Categories</option>
                <option value="Hackathon">Hackathons</option>
                <option value="Internship">Internships</option>
                <option value="Apprenticeship">Apprenticeships</option>
              </select>
              <select
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
                className="rounded-xl border border-mist-200 bg-white px-3 py-2.5 text-sm font-medium text-navy-900 outline-none focus:border-teal-500"
              >
                <option value="All">All Specializations</option>
                {specializationOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <span className="text-xs font-medium text-navy-400">
                {filteredOpportunities.length} opportunit{filteredOpportunities.length === 1 ? 'y' : 'ies'}
              </span>
            </div>

            {/* Opportunity cards */}
            {filteredOpportunities.length === 0 ? (
              <div className="rounded-2xl border border-mist-200 bg-white p-12 text-center shadow-card">
                <Search className="mx-auto mb-3 h-10 w-10 text-navy-200" />
                <p className="text-sm font-medium text-navy-400">No opportunities match your filters.</p>
                <p className="mt-1 text-xs text-navy-300">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredOpportunities.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opp={opp}
                    student={profile}
                  />
                ))}
              </div>
            )}

            {/* Disclaimer */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex gap-2.5">
                <Info className="h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Important note on eligibility</p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-700">
                    Eligibility results are based on publicly available information from official sources at the time of last verification. Eligibility criteria may change. Always confirm with the official opportunity link before applying. We do not fabricate opportunities or claim to provide live updates — each listing includes its source and last-verified date.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-mist-200 bg-white p-10 text-center shadow-card">
            <GraduationCap className="mx-auto mb-3 h-10 w-10 text-navy-200" />
            <p className="text-sm font-medium text-navy-400">
              Fill in your student profile above to see matched opportunities.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function categoryIcon(cat: OpportunityCategory) {
  if (cat === 'Hackathon') return <Trophy className="h-4 w-4" />;
  if (cat === 'Internship') return <Briefcase className="h-4 w-4" />;
  return <Wrench className="h-4 w-4" />;
}

function categoryColor(cat: OpportunityCategory) {
  if (cat === 'Hackathon') return 'bg-amber-100 text-amber-700 border-amber-200';
  if (cat === 'Internship') return 'bg-teal-100 text-teal-700 border-teal-200';
  return 'bg-navy-100 text-navy-700 border-navy-200';
}

function OpportunityCard({ opp, student }: { opp: Opportunity; student: StudentProfile }) {
  const [expanded, setExpanded] = useState(false);
  const eligibility = checkEligibility(student, opp);

  const eligibilityBadge = {
    eligible: {
      icon: <CheckCircle2 className="h-4 w-4 text-teal-600" />,
      bg: 'bg-teal-50 border-teal-200',
      text: 'text-teal-700',
      label: 'Eligible',
    },
    needs_verification: {
      icon: <AlertCircle className="h-4 w-4 text-amber-600" />,
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-700',
      label: 'Needs Verification',
    },
    not_eligible: {
      icon: <XCircle className="h-4 w-4 text-red-600" />,
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-700',
      label: 'Not Eligible',
    },
  }[eligibility.result];

  return (
    <div className="rounded-2xl border border-mist-200 bg-white shadow-card transition-all hover:shadow-lg">
      {/* Header */}
      <div className="border-b border-mist-200 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${categoryColor(opp.category)}`}>
                {categoryIcon(opp.category)}
                {opp.category}
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${eligibilityBadge.bg} ${eligibilityBadge.text}`}>
                {eligibilityBadge.icon}
                {eligibilityBadge.label}
              </span>
            </div>
            <h3 className="font-display text-base font-bold text-navy-900">{opp.name}</h3>
            <p className="mt-0.5 text-xs font-medium text-navy-500">by {opp.organizer}</p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4">
        {/* Specializations */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {opp.eceSpecialization.map((s) => (
            <span key={s} className="rounded-md bg-navy-50 px-2 py-0.5 text-[10px] font-semibold text-navy-600">
              {s}
            </span>
          ))}
        </div>

        <p className="text-sm leading-relaxed text-navy-600">{opp.description}</p>

        {/* Eligibility reason */}
        <div className={`mt-3 rounded-lg border px-3 py-2.5 ${eligibilityBadge.bg}`}>
          <div className="flex items-start gap-2">
            {eligibilityBadge.icon}
            <p className="text-xs leading-relaxed text-navy-700">{eligibility.reason}</p>
          </div>
        </div>

        {/* Quick info */}
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <InfoRow icon={<Calendar className="h-3.5 w-3.5" />} label="Deadline" value={opp.deadline} />
          <InfoRow icon={<MapPin className="h-3.5 w-3.5" />} label="Location" value={`${opp.location} · ${opp.format}`} />
          {opp.stipendOrPrize && (
            <InfoRow icon={<Trophy className="h-3.5 w-3.5" />} label="Stipend / Prize" value={opp.stipendOrPrize} />
          )}
        </div>

        {/* Expand button */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 text-xs font-semibold text-teal-600 hover:text-teal-700"
        >
          {expanded ? 'Show less' : 'View full details'}
        </button>

        {expanded && (
          <div className="mt-3 space-y-3 border-t border-mist-200 pt-3">
            <DetailSection label="Eligible Qualifications">
              <div className="flex flex-wrap gap-1.5">
                {opp.eligibleQualifications.map((q) => (
                  <span key={q} className="rounded-md border border-mist-200 bg-mist-50 px-2 py-0.5 text-[11px] font-medium text-navy-700">
                    {q}
                  </span>
                ))}
              </div>
            </DetailSection>
            <DetailSection label="Eligible Years">
              <div className="flex flex-wrap gap-1.5">
                {opp.eligibleYears.map((y) => (
                  <span key={y} className="rounded-md border border-mist-200 bg-mist-50 px-2 py-0.5 text-[11px] font-medium text-navy-700">
                    {y}
                  </span>
                ))}
              </div>
            </DetailSection>
            <DetailSection label="Required Skills">
              <div className="flex flex-wrap gap-1.5">
                {opp.requiredSkills.map((s) => (
                  <span key={s} className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                    {s}
                  </span>
                ))}
              </div>
            </DetailSection>
            <DetailSection label="Required Documents">
              <div className="flex flex-wrap gap-1.5">
                {opp.requiredDocuments.map((d) => (
                  <span key={d} className="rounded-md border border-mist-200 bg-white px-2 py-0.5 text-[11px] font-medium text-navy-600">
                    {d}
                  </span>
                ))}
              </div>
            </DetailSection>
            <div className="flex items-center justify-between rounded-lg bg-mist-50 px-3 py-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-400">Source</p>
                <p className="text-xs text-navy-600">{opp.source}</p>
                <p className="text-[10px] text-navy-400">Last verified: {opp.lastVerified}</p>
              </div>
            </div>
          </div>
        )}

        {/* Apply button */}
        <a
          href={opp.officialLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-teal-600"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Apply on Official Site
        </a>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-navy-400">{icon}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-navy-400">{label}:</span>
      <span className="text-xs font-medium text-navy-700">{value}</span>
    </div>
  );
}

function DetailSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-navy-400">{label}</p>
      {children}
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
        {label}{required && <span className="text-teal-500"> *</span>}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 outline-none transition-colors focus:border-teal-500 focus:bg-white"
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
