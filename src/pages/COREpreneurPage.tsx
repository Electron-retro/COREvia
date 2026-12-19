import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  Lightbulb,
  Map as MapIcon,
  Wallet,
  Trophy,
  TrendingUp,
  Rocket,
  ExternalLink,
  Info,
  ShieldCheck,
  Cpu,
  Layers,
  CircuitBoard,
  Wifi,
  Bot,
  Zap,
  Radio,
  BrainCircuit,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Users,
  Target,
  Plus,
  Trash2,
  Calculator,
  BookOpen,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import {
  eceStartupDomains,
  costEstimates,
  competitions,
  earningMethods,
  roadmapSteps,
  productToStartupSteps,
  type CostEstimate,
} from '@/lib/corepreneur-data';

type Module = 'ideas' | 'roadmap' | 'cost' | 'competitions' | 'earn' | 'startup';

const MODULES: { key: Module; label: string; icon: typeof Lightbulb; desc: string }[] = [
  { key: 'ideas', label: 'Startup Ideas', icon: Lightbulb, desc: 'AI-personalized ECE startup ideas' },
  { key: 'roadmap', label: 'Roadmap', icon: MapIcon, desc: 'Step-by-step prototype guide' },
  { key: 'cost', label: 'Cost Estimation', icon: Wallet, desc: 'Itemized budget breakdown' },
  { key: 'competitions', label: 'Competitions', icon: Trophy, desc: 'Hackathons & incubation' },
  { key: 'earn', label: 'How to Earn', icon: TrendingUp, desc: 'Earning methods & profit calculator' },
  { key: 'startup', label: 'Product to Startup', icon: Rocket, desc: 'Turn your product into a business' },
];

const DOMAIN_ICONS: Record<string, typeof Cpu> = {
  'Embedded Systems': Cpu,
  VLSI: Layers,
  'PCB Design': CircuitBoard,
  IoT: Wifi,
  Robotics: Bot,
  Electronics: Zap,
  'Communication Systems': Radio,
  'AI in Electronics': BrainCircuit,
};

const QUALIFICATION_OPTIONS = [
  'B.E./B.Tech ECE',
  'Diploma in ECE',
  'M.E./M.Tech ECE',
  'B.Sc Electronics',
  'ECE Student (Other)',
];

const YEAR_OPTIONS = [
  '1st year',
  '2nd year',
  '3rd year',
  '4th year',
  'Final year',
  'Postgraduate',
];

const EXPERIENCE_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'];

const BUDGET_OPTIONS = [
  'Under ₹1,000',
  '₹1,000 - ₹3,000',
  '₹3,000 - ₹5,000',
  '₹5,000 - ₹10,000',
  'Above ₹10,000',
];

interface StartupIdea {
  title: string;
  domain: string;
  problem: string;
  solution: string;
  targetCustomers: string;
  requiredSkills: string[];
  difficulty: string;
  practicalApplications: string;
}

interface MentorResponse {
  success: boolean;
  ideas: StartupIdea[];
  disclaimer: string;
  error?: string;
}

export default function COREpreneurPage() {
  const { user, loading } = useAuth();
  const [activeModule, setActiveModule] = useState<Module>('ideas');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist-100">
        <Loader2 className="h-7 w-7 animate-spin text-teal-500" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-mist-100">
      <header className="border-b border-mist-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ COREpreneur</span>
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
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-navy-700 text-white shadow-lg">
            <Rocket className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">COREpreneur</h1>
            <p className="mt-1 text-sm text-navy-500">
              AI-powered ECE startup mentor. Turn your electronics skills into real products and potential businesses — from idea to prototype to earning.
            </p>
          </div>
        </div>

        {/* ECE-only notice */}
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
          <ShieldCheck className="h-4 w-4 shrink-0 text-teal-600" />
          <p className="text-sm text-teal-800">
            <span className="font-semibold">ECE-exclusive:</span> COREpreneur focuses only on Electronics and Communication Engineering — embedded systems, VLSI, PCB design, IoT, robotics, communication systems, and AI in electronics. Generic software or CSE startups are excluded.
          </p>
        </div>

        {/* Domain overview */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {eceStartupDomains.map((d) => {
            const Icon = DOMAIN_ICONS[d.name] ?? Cpu;
            return (
              <div key={d.name} className="rounded-xl border border-mist-200 bg-white p-3 text-center shadow-sm">
                <Icon className="mx-auto h-5 w-5 text-teal-600" />
                <p className="mt-1.5 text-[10px] font-semibold leading-tight text-navy-700">{d.name}</p>
              </div>
            );
          })}
        </div>

        {/* Module tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {MODULES.map((m) => {
            const Icon = m.icon;
            const active = activeModule === m.key;
            return (
              <button
                key={m.key}
                onClick={() => setActiveModule(m.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-teal-500 text-white shadow-lg'
                    : 'border border-mist-200 bg-white text-navy-700 hover:bg-mist-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{m.label}</span>
                <span className="sm:hidden">{m.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Module content */}
        {activeModule === 'ideas' && <IdeasModule />}
        {activeModule === 'roadmap' && <RoadmapModule />}
        {activeModule === 'cost' && <CostModule />}
        {activeModule === 'competitions' && <CompetitionsModule />}
        {activeModule === 'earn' && <EarnModule />}
        {activeModule === 'startup' && <StartupModule />}
      </main>
    </div>
  );
}

/* ── Module 1: Personalized Startup Ideas (AI) ── */

function IdeasModule() {
  const [qualification, setQualification] = useState('');
  const [year, setYear] = useState('');
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [experience, setExperience] = useState('');
  const [budget, setBudget] = useState('');
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading2, setLoading2] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!qualification || !year) return;
    setLoading2(true);
    setError(null);
    setIdeas([]);
    setDisclaimer('');

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      const res = await fetch(`${supabaseUrl}/functions/v1/corepreneur-mentor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${anonKey}`,
          apikey: anonKey,
        },
        body: JSON.stringify({ qualification, year, skills, interests, experience, budget }),
      });
      const data: MentorResponse = await res.json();
      if (data.error) {
        setError(data.error);
        setIdeas([]);
      } else {
        setIdeas(data.ideas ?? []);
        setDisclaimer(data.disclaimer ?? '');
      }
      setHasGenerated(true);
    } catch {
      setError('Could not reach the AI mentor service. Please try again.');
      setHasGenerated(true);
    } finally {
      setLoading2(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-lg font-bold text-navy-900">Tell Us About You</h2>
        </div>
        <p className="mb-4 text-sm text-navy-500">
          Fill in your profile and our AI mentor will generate ECE startup ideas matched to your skills, interests, and budget.
        </p>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FieldSelect label="Qualification" value={qualification} onChange={setQualification} options={QUALIFICATION_OPTIONS} required />
          <FieldSelect label="Current Year" value={year} onChange={setYear} options={YEAR_OPTIONS} required />
          <FieldSelect label="Experience Level" value={experience} onChange={setExperience} options={EXPERIENCE_OPTIONS} />
          <FieldSelect label="Available Budget" value={budget} onChange={setBudget} options={BUDGET_OPTIONS} />
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
              Technical Skills
            </label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. C, Arduino, ESP32, Verilog, KiCad, Python..."
              className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder-navy-300 outline-none transition-colors focus:border-teal-500 focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-500">
              Interests
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. IoT, robotics, PCB design, healthcare devices..."
              className="w-full rounded-xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder-navy-300 outline-none transition-colors focus:border-teal-500 focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={!qualification || !year || loading2}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-teal-600 disabled:opacity-50"
            >
              {loading2 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading2 ? 'Generating Ideas...' : 'Generate My Startup Ideas'}
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {hasGenerated && !loading2 && ideas.length === 0 && !error && (
        <div className="rounded-2xl border border-mist-200 bg-white p-10 text-center shadow-card">
          <Lightbulb className="mx-auto mb-3 h-10 w-10 text-navy-200" />
          <p className="text-sm font-medium text-navy-400">No specific ideas matched your profile. Try adding more skills or interests.</p>
        </div>
      )}

      {ideas.length > 0 && (
        <>
          {disclaimer && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <Info className="h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-xs leading-relaxed text-amber-700">{disclaimer}</p>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {ideas.map((idea, i) => (
              <IdeaCard key={i} idea={idea} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function IdeaCard({ idea }: { idea: StartupIdea }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = DOMAIN_ICONS[idea.domain] ?? Cpu;
  const diffColor =
    idea.difficulty === 'Beginner-friendly'
      ? 'bg-teal-50 text-teal-700 border-teal-200'
      : idea.difficulty === 'Advanced'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';

  return (
    <div className="rounded-2xl border border-mist-200 bg-white shadow-card transition-all hover:shadow-lg">
      <div className="border-b border-mist-200 px-5 py-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-mist-200 bg-mist-50 px-2.5 py-1 text-[10px] font-bold text-navy-600">
            <Icon className="h-3 w-3" />
            {idea.domain}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${diffColor}`}>
            {idea.difficulty}
          </span>
        </div>
        <h3 className="font-display text-base font-bold text-navy-900">{idea.title}</h3>
      </div>
      <div className="px-5 py-4 space-y-3">
        <div>
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-red-500">Problem</p>
          <p className="text-sm leading-relaxed text-navy-600">{idea.problem}</p>
        </div>
        <div>
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-600">Solution</p>
          <p className="text-sm leading-relaxed text-navy-600">{idea.solution}</p>
        </div>

        <button onClick={() => setExpanded((v) => !v)} className="text-xs font-semibold text-teal-600 hover:text-teal-700">
          {expanded ? 'Show less' : 'View full details'}
        </button>

        {expanded && (
          <div className="space-y-3 border-t border-mist-200 pt-3">
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-400">Target Customers</p>
              <p className="text-sm leading-relaxed text-navy-600">{idea.targetCustomers}</p>
            </div>
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-navy-400">Required Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {idea.requiredSkills.map((s) => (
                  <span key={s} className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">{s}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-400">Practical Applications</p>
              <p className="text-sm leading-relaxed text-navy-600">{idea.practicalApplications}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Module 2: Complete Roadmap ── */

function RoadmapModule() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="flex gap-2.5">
          <BookOpen className="h-4 w-4 shrink-0 text-blue-600" />
          <p className="text-xs leading-relaxed text-blue-700">
            This roadmap takes you from zero to a working prototype in approximately 20 weeks. Each phase builds on the previous one. Adjust the timeline based on your schedule and prior knowledge.
          </p>
        </div>
      </div>

      {roadmapSteps.map((step, i) => (
        <div key={i} className="rounded-2xl border border-mist-200 bg-white shadow-card">
          <div className="flex items-center gap-3 border-b border-mist-200 px-5 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-sm font-bold text-white">
              {i + 1}
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-600">{step.phase}</p>
              <h3 className="font-display text-base font-bold text-navy-900">{step.title}</h3>
            </div>
          </div>
          <div className="grid gap-4 px-5 py-4 md:grid-cols-3">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-navy-400">Tasks</p>
              <ul className="space-y-1.5">
                {step.tasks.map((t, j) => (
                  <li key={j} className="flex items-start gap-1.5 text-sm text-navy-600">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-500" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-navy-400">Learning Resources</p>
              <ul className="space-y-1.5">
                {step.learningResources.map((r, j) => (
                  <li key={j} className="flex items-start gap-1.5 text-sm text-navy-600">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-navy-400">Electronics Concepts</p>
              <ul className="space-y-1.5">
                {step.electronicsConcepts.map((c, j) => (
                  <li key={j} className="flex items-start gap-1.5 text-sm text-navy-600">
                    <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Module 3: Cost Estimation ── */

function CostModule() {
  const [selectedDomain, setSelectedDomain] = useState(costEstimates[0].domain);
  const estimate = costEstimates.find((c) => c.domain === selectedDomain) ?? costEstimates[0];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <div className="flex gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-xs leading-relaxed text-amber-700">
            <span className="font-semibold">Estimates only.</span> Costs are indicative as of 2025 and vary by supplier, quality, and quantity. Always verify current prices before purchasing. Prices sourced from typical Indian electronics suppliers and PCB fabrication services.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {costEstimates.map((c) => {
          const Icon = DOMAIN_ICONS[c.domain] ?? Cpu;
          const active = selectedDomain === c.domain;
          return (
            <button
              key={c.domain}
              onClick={() => setSelectedDomain(c.domain)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                active ? 'bg-teal-500 text-white' : 'border border-mist-200 bg-white text-navy-700 hover:bg-mist-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {c.domain}
            </button>
          );
        })}
      </div>

      <CostTable estimate={estimate} />
    </div>
  );
}

function CostTable({ estimate }: { estimate: CostEstimate }) {
  return (
    <div className="rounded-2xl border border-mist-200 bg-white shadow-card">
      <div className="flex items-center justify-between border-b border-mist-200 px-5 py-4">
        <h3 className="font-display text-lg font-bold text-navy-900">{estimate.domain} — Prototype Cost</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-mist-200 bg-mist-50">
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-navy-400">Item</th>
              <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-navy-400">Min (₹)</th>
              <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-navy-400">Recommended (₹)</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-navy-400">Note</th>
            </tr>
          </thead>
          <tbody>
            {estimate.items.map((item, i) => (
              <tr key={i} className="border-b border-mist-100">
                <td className="px-5 py-3 font-medium text-navy-700">{item.item}</td>
                <td className="px-4 py-3 text-right text-navy-600">{item.minCost === 0 ? 'Free' : item.minCost.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-right text-navy-600">{item.recommendedCost === 0 ? 'Free' : item.recommendedCost.toLocaleString('en-IN')}</td>
                <td className="px-5 py-3 text-xs text-navy-400">{item.note}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-mist-200 bg-mist-50 font-bold">
              <td className="px-5 py-3 text-navy-900">Total Estimated Budget</td>
              <td className="px-4 py-3 text-right text-teal-600">₹{estimate.minTotal.toLocaleString('en-IN')}</td>
              <td className="px-4 py-3 text-right text-teal-600">₹{estimate.recommendedTotal.toLocaleString('en-IN')}</td>
              <td className="px-5 py-3" />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">Minimum Budget</p>
            <p className="mt-1 font-display text-2xl font-bold text-teal-700">₹{estimate.minTotal.toLocaleString('en-IN')}</p>
            <p className="mt-1 text-xs text-teal-600">Bare-bones prototype with cheapest components</p>
          </div>
          <div className="rounded-xl border border-navy-200 bg-navy-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy-600">Recommended Budget</p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-700">₹{estimate.recommendedTotal.toLocaleString('en-IN')}</p>
            <p className="mt-1 text-xs text-navy-600">Better quality components + enclosure + testing</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Module 4: Competitions & Opportunities ── */

function CompetitionsModule() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="flex gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-blue-600" />
          <p className="text-xs leading-relaxed text-blue-700">
            <span className="font-semibold">Verified listings.</span> Each competition is listed with its official source. Deadlines and prizes may change — always confirm on the official website before applying. We do not invent opportunities or eligibility criteria.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {competitions.map((comp) => (
          <div key={comp.id} className="rounded-2xl border border-mist-200 bg-white shadow-card transition-all hover:shadow-lg">
            <div className="border-b border-mist-200 px-5 py-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-mist-200 bg-mist-50 px-2.5 py-1 text-[10px] font-bold text-navy-600">
                  <Trophy className="h-3 w-3" />
                  {comp.type}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-navy-900">{comp.name}</h3>
              <p className="mt-0.5 text-xs font-medium text-navy-500">by {comp.organizer}</p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <div className="flex items-start gap-2">
                <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Eligibility</p>
                  <p className="text-sm text-navy-600">{comp.eligibility}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Deadline</p>
                  <p className="text-sm text-navy-600">{comp.deadline}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Prototype Stage</p>
                  <p className="text-sm text-navy-600">{comp.prototypeStage}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Prize</p>
                  <p className="text-sm text-navy-600">{comp.prize}</p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-mist-50 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-navy-400">Source: {comp.source}</span>
              </div>
              <a
                href={comp.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-teal-600"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Visit Official Site
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Module 5: How to Earn Money + Profit Calculator ── */

type CalcRow = {
  id: number;
  description: string;
  units: number;
  pricePerUnit: number;
  costPerUnit: number;
};

function EarnModule() {
  const [rows, setRows] = useState<CalcRow[]>([
    { id: 1, description: 'Product sales (e.g. IoT sensor node)', units: 10, pricePerUnit: 1500, costPerUnit: 600 },
    { id: 2, description: 'PCB design service', units: 5, pricePerUnit: 2000, costPerUnit: 0 },
  ]);
  const [fixedCosts, setFixedCosts] = useState(3000);
  const [nextId, setNextId] = useState(3);

  const totals = useMemo(() => {
    const revenue = rows.reduce((s, r) => s + r.units * r.pricePerUnit, 0);
    const variableCost = rows.reduce((s, r) => s + r.units * r.costPerUnit, 0);
    const profit = revenue - variableCost - fixedCosts;
    const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
    return { revenue, variableCost, profit, margin };
  }, [rows, fixedCosts]);

  function addRow() {
    setRows((r) => [...r, { id: nextId, description: '', units: 0, pricePerUnit: 0, costPerUnit: 0 }]);
    setNextId((n) => n + 1);
  }

  function updateRow(id: number, field: keyof CalcRow, value: string | number) {
    setRows((r) => r.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function removeRow(id: number) {
    setRows((r) => r.filter((row) => row.id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Earning methods */}
      <section>
        <div className="mb-4 flex items-center gap-2.5">
          <TrendingUp className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-lg font-bold text-navy-900">Earning Methods for ECE Students</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {earningMethods.map((m, i) => (
            <div key={i} className="rounded-2xl border border-mist-200 bg-white p-5 shadow-card">
              <h3 className="font-display text-base font-bold text-navy-900">{m.method}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{m.description}</p>
              <div className="mt-3 space-y-2">
                <div className="flex items-start gap-2">
                  <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Potential Customers</p>
                    <p className="text-sm text-navy-600">{m.potentialCustomers}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Wallet className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Pricing Range</p>
                    <p className="text-sm text-navy-600">{m.pricingRange}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                <p className="text-xs leading-relaxed text-amber-700">{m.realisticNote}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Profit calculator */}
      <section className="rounded-2xl border border-mist-200 bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-lg font-bold text-navy-900">Profit Calculator</h2>
        </div>
        <p className="mb-4 text-sm text-navy-500">
          Edit the rows below to estimate revenue and profit from your earning methods. All values are in INR (₹). This is a planning tool — actual earnings depend on market demand, execution, and pricing.
        </p>

        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="grid items-end gap-2 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-navy-400">Description</label>
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) => updateRow(row.id, 'description', e.target.value)}
                  placeholder="e.g. Custom IoT board"
                  className="w-full rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-navy-400">Units</label>
                <input
                  type="number"
                  min={0}
                  value={row.units}
                  onChange={(e) => updateRow(row.id, 'units', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-navy-400">Price / Unit (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={row.pricePerUnit}
                  onChange={(e) => updateRow(row.id, 'pricePerUnit', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-navy-400">Cost / Unit (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={row.costPerUnit}
                  onChange={(e) => updateRow(row.id, 'costPerUnit', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-navy-700">
                    ₹{(row.units * row.pricePerUnit).toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => removeRow(row.id)}
                    className="rounded-lg border border-mist-200 p-2 text-navy-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100"
          >
            <Plus className="h-4 w-4" />
            Add Row
          </button>
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-navy-600">Fixed costs (₹):</label>
            <input
              type="number"
              min={0}
              value={fixedCosts}
              onChange={(e) => setFixedCosts(parseInt(e.target.value) || 0)}
              className="w-32 rounded-lg border border-mist-200 bg-mist-50 px-3 py-2 text-sm text-navy-900 outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* Results */}
        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Total Revenue</p>
            <p className="mt-1 font-display text-xl font-bold text-navy-900">₹{totals.revenue.toLocaleString('en-IN')}</p>
          </div>
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Variable + Fixed Costs</p>
            <p className="mt-1 font-display text-xl font-bold text-navy-900">₹{(totals.variableCost + fixedCosts).toLocaleString('en-IN')}</p>
          </div>
          <div className={`rounded-xl border p-4 ${totals.profit >= 0 ? 'border-teal-200 bg-teal-50' : 'border-red-200 bg-red-50'}`}>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${totals.profit >= 0 ? 'text-teal-600' : 'text-red-600'}`}>Estimated Profit</p>
            <p className={`mt-1 font-display text-xl font-bold ${totals.profit >= 0 ? 'text-teal-700' : 'text-red-700'}`}>
              {totals.profit < 0 ? '-' : ''}₹{Math.abs(totals.profit).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Profit Margin</p>
            <p className="mt-1 font-display text-xl font-bold text-navy-900">{totals.margin}%</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <p className="text-xs leading-relaxed text-amber-700">
            These are planning estimates, not guaranteed earnings. Actual income depends on finding real customers, product quality, competition, and market conditions. Start small — validate with 5-10 customers before scaling.
          </p>
        </div>
      </section>
    </div>
  );
}

/* ── Module 6: Product to Startup ── */

function StartupModule() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="flex gap-2.5">
          <Rocket className="h-4 w-4 shrink-0 text-blue-600" />
          <p className="text-xs leading-relaxed text-blue-700">
            So you have a working prototype — now what? This guide walks you through turning it into a real startup, from customer research to funding.
          </p>
        </div>
      </div>

      {productToStartupSteps.map((step, i) => (
        <div key={i} className="rounded-2xl border border-mist-200 bg-white shadow-card">
          <div className="flex items-center gap-3 border-b border-mist-200 px-5 py-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-600 text-sm font-bold text-white">
              {i + 1}
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-400">{step.phase}</p>
              <h3 className="font-display text-base font-bold text-navy-900">{step.title}</h3>
            </div>
          </div>
          <div className="px-5 py-4">
            <p className="mb-3 text-sm leading-relaxed text-navy-600">{step.description}</p>
            <ul className="space-y-1.5">
              {step.actions.map((a, j) => (
                <li key={j} className="flex items-start gap-2 text-sm text-navy-600">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-500" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
          <div>
            <h3 className="font-display text-sm font-bold text-teal-800">Remember</h3>
            <p className="mt-1 text-xs leading-relaxed text-teal-700">
              Starting a business takes time and persistence. Most successful hardware startups iterate multiple times before finding product-market fit. Don't skip customer research — building something nobody wants is the most common startup failure. Use your college's resources, mentors, and incubation centers. Start small, validate fast, and grow from there.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Shared form field ── */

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
