import { ArrowRight, Sparkles } from 'lucide-react';
import { navigate } from '@/lib/nav';

const HERO_IMAGE =
  'https://images.pexels.com/photos/19895773/pexels-photo-19895773.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-navy-900 pt-28 pb-20 sm:pt-36 sm:pb-28"
    >
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-teal-200">
            <Sparkles className="h-3.5 w-3.5" />
            COREvia for ECE students
          </div>

          <h1 className="animate-fade-up delay-100 mt-6 font-display text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Explore Your Skills.
            <span className="block text-teal-300">Discover Your Path.</span>
            Build Your Future.
          </h1>

          <p className="animate-fade-up delay-200 mx-auto mt-6 max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg lg:mx-0">
            COREvia helps electronics and embedded systems students find clear career
            paths and build the industry skills to reach them, through guided roadmaps,
            hands-on coding practice and virtual labs.
          </p>

          <div className="animate-fade-up delay-300 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <button
              onClick={() => navigate('/get-started')}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-7 py-3.5 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:bg-teal-600 hover:shadow-lg sm:w-auto"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10 sm:w-auto"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="animate-fade-up delay-300 relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="absolute -inset-4 rounded-3xl bg-teal-500/10 blur-2xl" aria-hidden />
          <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-cardHover">
            <img
              src={HERO_IMAGE}
              alt="A developer coding on a laptop beside electronics tools and circuit boards"
              className="aspect-[4/3] h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
