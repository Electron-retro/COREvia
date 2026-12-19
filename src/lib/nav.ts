import {
  Cpu,
  Radio,
  Layers,
  Code2,
  FlaskConical,
  Map as MapIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type CareerPath = {
  id: string;
  key: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  image: string;
  route: string;
  skills: string[];
};

export const careerPaths: CareerPath[] = [
  {
    id: 'embedded',
    key: 'embedded_software_engineer',
    name: 'Embedded Software Engineer',
    tagline: 'Code that lives in hardware',
    description:
      'Program microcontrollers, build firmware, and bridge software with physical devices — from IoT gadgets to automotive systems.',
    icon: Cpu,
    image:
      'https://images.pexels.com/photos/3520692/pexels-photo-3520692.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    route: '/careers/embedded-software-engineer',
    skills: ['C / C++', 'RTOS', 'Microcontrollers', 'IoT'],
  },
  {
    id: 'vlsi',
    key: 'vlsi_design_engineer',
    name: 'VLSI Design Engineer',
    tagline: 'Architect silicon at scale',
    description:
      'Design complex chips and digital systems using HDLs, verification flows, and the latest EDA tools used across the semiconductor industry.',
    icon: Layers,
    image:
      'https://images.pexels.com/photos/28215391/pexels-photo-28215391.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    route: '/careers/vlsi-design-engineer',
    skills: ['Verilog / VHDL', 'Verification', 'EDA Tools', 'DSP'],
  },
  {
    id: 'pcb',
    key: 'pcb_design_engineer',
    name: 'PCB Design Engineer',
    tagline: 'From schematic to board',
    description:
      'Lay out printed circuit boards, manage signal integrity and power delivery, and turn ideas into manufacturable electronic hardware.',
    icon: Radio,
    image:
      'https://images.pexels.com/photos/6432105/pexels-photo-6432105.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    route: '/careers/pcb-design-engineer',
    skills: ['Schematic Capture', 'Routing', 'SI / PI', 'DFM'],
  },
];

export type Feature = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  accent: string;
};

export const features: Feature[] = [
  {
    id: 'roadmaps',
    name: 'Career Roadmaps',
    tagline: 'See the whole path',
    description:
      'Step-by-step visual roadmaps that show exactly what to learn and build at each stage of your chosen career.',
    icon: MapIcon,
    accent: 'from-teal-500 to-teal-600',
  },
  {
    id: 'skills',
    name: 'Skill Development',
    tagline: 'Grow what employers want',
    description:
      'Structured tracks that pair technical depth with the communication and problem-solving skills the industry expects.',
    icon: Cpu,
    accent: 'from-navy-700 to-navy-900',
  },
  {
    id: 'corecode',
    name: 'COREcode',
    tagline: 'C programming practice',
    description:
      'Sharpen your C fundamentals with curated practice problems, instant feedback, and difficulty levels that scale with you.',
    icon: Code2,
    accent: 'from-teal-600 to-navy-800',
  },
  {
    id: 'corelab',
    name: 'CORELAB',
    tagline: 'Virtual electronics projects',
    description:
      'Simulate circuits and embedded projects in a virtual lab — experiment, debug, and learn without burning a single component.',
    icon: FlaskConical,
    accent: 'from-navy-600 to-teal-700',
  },
];

export function navigate(route: string) {
  if (typeof window === 'undefined') return;
  if (route.startsWith('#')) {
    window.location.hash = route;
    return;
  }
  window.location.hash = route;
}
