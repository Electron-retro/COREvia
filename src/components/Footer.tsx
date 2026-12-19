import Logo from './Logo';
import { navigate } from '@/lib/nav';

export default function Footer() {
  return (
    <footer className="border-t border-mist-200 bg-white py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-5 text-center sm:px-8">
        <Logo />
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/about')}
            className="text-xs font-medium text-navy-500 transition-colors hover:text-navy-700"
          >
            About Us
          </button>
        </div>
        <p className="text-xs text-navy-400">
          Career guidance &amp; skill development for students.
        </p>
        <p className="text-[11px] text-navy-300">
          © {new Date().getFullYear()} COREvia. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
