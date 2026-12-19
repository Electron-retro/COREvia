import { useEffect, useState } from 'react';

export type Route =
  | 'home'
  | 'get-started'
  | 'login'
  | 'forgot-password'
  | 'reset-password'
  | 'dashboard'
  | 'roadmap'
  | 'learn'
  | 'corecode'
  | 'corelab'
  | 'opportunities'
  | 'corepreneur'
  | 'my-progress'
  | 'owner'
  | 'about'
  | 'careers-embedded'
  | 'careers-vlsi'
  | 'careers-pcb';

export function parseHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  if (!h) return 'home';
  if (h === 'get-started') return 'get-started';
  if (h === 'login') return 'login';
  if (h === 'forgot-password') return 'forgot-password';
  if (h === 'reset-password') return 'reset-password';
  if (h === 'dashboard') return 'dashboard';
  if (h === 'roadmap') return 'roadmap';
  if (h === 'learn') return 'learn';
  if (h === 'corecode') return 'corecode';
  if (h === 'corelab') return 'corelab';
  if (h === 'opportunities') return 'opportunities';
  if (h === 'corepreneur') return 'corepreneur';
  if (h === 'my-progress') return 'my-progress';
  if (h === 'owner') return 'owner';
  if (h === 'about') return 'about';
  if (h.startsWith('careers/embedded-software-engineer')) return 'careers-embedded';
  if (h.startsWith('careers/vlsi-design-engineer')) return 'careers-vlsi';
  if (h.startsWith('careers/pcb-design-engineer')) return 'careers-pcb';
  return 'home';
}

export function useHashRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() =>
    typeof window !== 'undefined' ? parseHash() : 'home'
  );

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const go = (r: Route) => {
    const map: Record<Route, string> = {
      home: '#/',
      'get-started': '#/get-started',
      login: '#/login',
      'forgot-password': '#/forgot-password',
      'reset-password': '#/reset-password',
      dashboard: '#/dashboard',
      roadmap: '#/roadmap',
      learn: '#/learn',
      corecode: '#/corecode',
      corelab: '#/corelab',
      opportunities: '#/opportunities',
      corepreneur: '#/corepreneur',
      'my-progress': '#/my-progress',
      owner: '#/owner',
      about: '#/about',
      'careers-embedded': '#/careers/embedded-software-engineer',
      'careers-vlsi': '#/careers/vlsi-design-engineer',
      'careers-pcb': '#/careers/pcb-design-engineer',
    };
    window.location.hash = map[r];
  };

  return [route, go];
}
