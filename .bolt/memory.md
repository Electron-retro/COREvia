# Project memory

## Product intent & audience

- COREvia / CoreLab: an interactive ECE (Electronics & Communication Engineering) project catalogue.
- Three fixed career tracks, preserved exactly: (1) Embedded Software Engineer, (2) VLSI Design, (3) PCB Design.
- Each track lists 5 industry-relevant projects ordered by difficulty: Beginner 1, Beginner 2, Intermediate 1, Intermediate 2, Advanced.
- Audience: engineering students/learners practicing real-world ECE skills via guided lab projects.

## Brand personality & voice

- Technical, industry-aligned, encouraging.
- Project descriptions are concise and skill-focused; "Skills You Will Build" surfaced as chip lists.

## Visual design & UX direction

- React + Vite + Tailwind; Lucide React icons; `@/` path alias to `src/`.
- Project detail modal shows: description, skills chips, step-by-step procedure, required components, circuit blueprint.
- Catalogue UI: career-section tabs/navigation (unchanged), project cards per section.
- Drag-and-drop seed circuit layouts per project; Start Project, Check Output, and progress-saving flows intact.

## Decisions, constraints & rationale

- Replaced all old generic projects with the 15 specified industry projects; did not duplicate or merge the three career sections.
- New projects reuse existing catalog components so connection validation continues to work.
- Added a `skills` field to the project type (previously absent) and rendered it as "Skills You Will Build" chips in the detail modal.
- Extended schematic type map to cover `uno2` (second board) for two-board projects; confirmed `bottom` port side is supported for transistor wiring.
- PCB Intermediate 1, Intermediate 2, and Advanced were missing from user input (truncated). Filled provisionally with: Multi-Channel IO Expander Board, Precision Timing/Clock PCB, Microcontroller Carrier/Shield PCB — intended to be swapped if user supplies exact specs.

## Open questions & assumptions

- Awaiting remaining PCB section text from user to replace the three provisional PCB projects with exact descriptions/skills if desired.
- Assumed sensible industry-relevant equivalents match user intent for the truncated entries.