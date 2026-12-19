import { Code2, Compass, FlaskConical, Rocket, Sparkles, Target, Eye, Users, Wrench, Lightbulb, ShieldCheck, ArrowRight } from 'lucide-react';
import { navigate } from '@/lib/nav';
import Logo from '@/components/Logo';
import { useAuth } from '@/lib/auth';

const PLATFORM_FEATURES = [
  { icon: Compass, title: 'Career Guidance', desc: 'Structured roadmaps for embedded, VLSI and PCB design careers.' },
  { icon: Code2, title: 'Coding Practice', desc: 'Write and run code in CoreCode, right in the browser.' },
  { icon: FlaskConical, title: 'Virtual Electronics Labs', desc: 'Build and test circuits in CoreLab before touching hardware.' },
  { icon: Rocket, title: 'Entrepreneurship Guidance', desc: 'COREpreneur helps you turn engineering ideas into ventures.' },
  { icon: Sparkles, title: 'AI Opportunity Discovery', desc: 'Opportunity Finder surfaces internships, jobs and programs that fit you.' },
];

const CORE_VALUES = [
  { icon: Users, title: 'Equal Opportunities', desc: 'Every ECE student deserves access to quality career guidance, regardless of their background.' },
  { icon: Wrench, title: 'Practical & Project-Based Learning', desc: 'Real skills come from building real projects, not just reading theory.' },
  { icon: Target, title: 'Industry-Oriented Skill Development', desc: 'Focus on the skills employers actually need in the electronics industry.' },
  { icon: Lightbulb, title: 'Innovation & Entrepreneurship', desc: 'Encourage students to create, not just consume — turn ideas into ventures.' },
  { icon: ShieldCheck, title: 'Accessible Career Guidance', desc: 'Clear, structured paths from student to professional, available to everyone.' },
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white font-sans text-navy-900">
      <header className="sticky top-0 z-40 border-b border-mist-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-sm text-navy-400 sm:inline">/ About Us</span>
          </div>
          <button
            onClick={() => navigate(user ? '/dashboard' : '/')}
            className="group inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-mist-100 hover:text-navy-900"
          >
            {user ? 'Dashboard' : 'Home'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-5 sm:px-8">
        {/* Intro */}
        <section className="grid gap-8 py-16 sm:py-24 md:grid-cols-[1fr_1.2fr] md:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">About Us</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.15] text-navy-900 sm:text-5xl">About COREvia</h1>
          </div>
          <div className="space-y-5 text-base leading-[1.7] text-navy-600">
            <p>
              COREvia is an ECE-focused career development platform designed to help Electronics and Communication Engineering students transform their technical knowledge into practical skills, career opportunities and entrepreneurship.
            </p>
            <p>
              It brings together career guidance, coding practice, virtual electronics laboratories, entrepreneurship guidance and AI-powered opportunity discovery in one platform.
            </p>
            <p>
              COREvia aims to bridge the gap between classroom learning and real-world industry expectations by making practical learning and career development more accessible to ECE students.
            </p>
          </div>
        </section>

        {/* Platform features */}
        <section className="border-t border-mist-200 py-16 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">The Platform</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-navy-900 sm:text-3xl">Everything in one place</h2>
          <ul className="mt-10 divide-y divide-mist-100">
            {PLATFORM_FEATURES.map((f) => (
              <li key={f.title} className="group grid gap-3 py-5 sm:grid-cols-[auto_200px_1fr] sm:items-center sm:gap-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-500 group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-base font-bold text-navy-900">{f.title}</h3>
                <p className="text-sm leading-relaxed text-navy-500 sm:text-base">{f.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Mission & Vision */}
        <section className="grid gap-12 border-t border-mist-200 py-16 sm:py-20 md:grid-cols-2 md:gap-0">
          <div className="md:pr-12">
            <div className="mb-4 flex items-center gap-2.5">
              <Target className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-xl font-bold text-navy-900">Our Mission</h2>
            </div>
            <p className="text-base leading-[1.7] text-navy-600">
              To make quality ECE career guidance, practical learning and industry opportunities accessible to every ECE student, regardless of their educational background.
            </p>
          </div>
          <div className="md:border-l md:border-mist-200 md:pl-12">
            <div className="mb-4 flex items-center gap-2.5">
              <Eye className="h-5 w-5 text-teal-600" />
              <h2 className="font-display text-xl font-bold text-navy-900">Our Vision</h2>
            </div>
            <p className="text-base leading-[1.7] text-navy-600">
              To build a community of skilled, confident and innovative ECE students who are prepared for industry careers and capable of creating their own technology-based ventures.
            </p>
          </div>
        </section>

        {/* Meet the Founder */}
        <section className="border-t border-mist-200 py-16 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">Meet the Founder</p>
          <div className="mt-10 grid gap-10 md:grid-cols-[220px_1fr] md:gap-16">
            <div>
              <p className="font-display text-lg font-bold text-navy-900">Shireesha Vangala</p>
              <p className="text-sm font-semibold text-teal-600">Founder & Creator of COREvia</p>
              <p className="mt-1 text-xs text-navy-400">ECE Student | Student Innovator</p>
            </div>
            <div className="space-y-5 text-base leading-[1.7] text-navy-600">
              <p>
                I created COREvia after facing career guidance and practical learning challenges during my ECE journey and noticing many students facing similar difficulties. COREvia brings everything together in one platform, including Career Guidance, coding practice, virtual electronics labs, entrepreneurship guidance and AI-powered opportunity discovery, helping ECE students learn, grow and explore their careers.
              </p>
              <p>
                The idea behind COREvia came from recognizing the gap between technical education and real-world industry expectations, especially for students who struggle to find the right guidance and opportunities.
              </p>
              <p>
                With a vision to bring career development, coding, virtual electronics laboratories and entrepreneurship together, she initiated and developed COREvia to help ECE students discover their potential, develop industry-relevant skills and build their future with confidence.
              </p>
              <p className="font-display text-base font-bold text-teal-700">Founded & Created by Shireesha Vangala</p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="border-t border-mist-200 py-16 pb-24 sm:py-20 sm:pb-28">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">Our Principles</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-navy-900 sm:text-3xl">Our Core Values</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {CORE_VALUES.map((v) => (
              <li key={v.title} className="flex gap-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                  <v.icon className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-navy-900">{v.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-500 sm:text-base">{v.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
