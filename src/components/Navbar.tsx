import { useEffect, useState } from 'react';
import { Menu, X, ArrowRight, LogOut, Map, BookOpen, Code2, FlaskConical } from 'lucide-react';
import Logo from './Logo';
import { navigate } from '@/lib/nav';
import { useAuth } from '@/lib/auth';
import { signOut } from '@/lib/supabase';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: 'Careers', href: '#careers' },
    { label: 'Features', href: '#features' },
  ];

  const handleLogout = async () => {
    await signOut();
    setOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-navy-100 bg-white/90 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="shrink-0">
          <Logo />
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <button
                onClick={() => navigate('/roadmap')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
              >
                <Map className="h-4 w-4" />
                Roadmap
              </button>
              <button
                onClick={() => navigate('/learn')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
              >
                <BookOpen className="h-4 w-4" />
                Learn
              </button>
              <button
                onClick={() => navigate('/corecode')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
              >
                <Code2 className="h-4 w-4" />
                COREcode
              </button>
              <button
                onClick={() => navigate('/corelab')}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition-colors hover:text-navy-900"
              >
                <FlaskConical className="h-4 w-4" />
                CoreLab
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="group inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-700 transition-colors hover:text-navy-900"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/get-started')}
                className="group inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:bg-teal-600 hover:shadow-lg"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-navy-700 transition-colors hover:bg-mist-100 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <div
        className={`overflow-hidden border-t border-navy-100 bg-white transition-[max-height,opacity] duration-300 md:hidden ${
          open ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="space-y-1 px-5 py-4">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-navy-700 transition-colors hover:bg-mist-100"
            >
              {l.label}
            </a>
          ))}
          <div className="space-y-1 pt-3">
            {user ? (
              <>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/roadmap');
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-700 transition-colors hover:bg-mist-100"
                >
                  Roadmap
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/learn');
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-700 transition-colors hover:bg-mist-100"
                >
                  Learn
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/corecode');
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-700 transition-colors hover:bg-mist-100"
                >
                  COREcode
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/corelab');
                  }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-700 transition-colors hover:bg-mist-100"
                >
                  CoreLab
                </button>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      setOpen(false);
                      navigate('/dashboard');
                    }}
                    className="rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg border border-navy-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/login');
                  }}
                  className="rounded-lg border border-navy-200 px-4 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-mist-100"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate('/get-started');
                  }}
                  className="rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-600"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
