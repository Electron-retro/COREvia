import type { SandboxProject, TrackId, TrackInfo } from './types';
import { embeddedProjects } from './projects-embedded';
import { vlsiProjects } from './projects-vlsi';
import { pcbProjects } from './projects-pcb';

export const TRACKS: TrackInfo[] = [
  {
    id: 'embedded',
    title: 'Embedded Software',
    tagline: 'Microcontrollers & firmware',
    description: 'Program Arduino and 8051 microcontrollers to drive sensors, motors, displays, and smart-home logic.',
  },
  {
    id: 'vlsi',
    title: 'VLSI Design',
    tagline: 'Digital logic & silicon',
    description: 'Design combinational and sequential logic circuits from gates to adders, multiplexers, and counters.',
  },
  {
    id: 'pcb',
    title: 'PCB Layout',
    tagline: 'Board design & power',
    description: 'Lay out power supplies, timer circuits, amplifiers, and microcontroller shields on a PCB.',
  },
];

export const ALL_PROJECTS: SandboxProject[] = [...embeddedProjects, ...vlsiProjects, ...pcbProjects];

export function projectsByTrack(track: TrackId): SandboxProject[] {
  return ALL_PROJECTS.filter((p) => p.track === track);
}

export function getProjectById(id: string): SandboxProject | undefined {
  return ALL_PROJECTS.find((p) => p.id === id);
}

export const TRACK_BY_ID: Record<TrackId, TrackInfo> = Object.fromEntries(
  TRACKS.map((t) => [t.id, t]),
) as Record<TrackId, TrackInfo>;
