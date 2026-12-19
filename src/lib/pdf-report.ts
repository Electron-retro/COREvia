import type { SectionProgress } from './section-progress';

type Profile = {
  full_name: string | null;
  email: string | null;
  education_level: string | null;
  branch: string | null;
  current_year: string | null;
  existing_skills: string | null;
  preferred_career: string | null;
};

const CAREER_LABELS: Record<string, string> = {
  embedded_software_engineer: 'Embedded Software Engineer',
  vlsi_design_engineer: 'VLSI Design Engineer',
  pcb_design_engineer: 'PCB Design Engineer',
};

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function progressBar(percentage: number): string {
  const width = 180;
  const filled = Math.round((width * percentage) / 100);
  return `
    <rect x="0" y="0" width="${width}" height="8" rx="4" fill="#E8EDF2"/>
    <rect x="0" y="0" width="${filled}" height="8" rx="4" fill="#0D9488"/>
  `;
}

function sectionBlock(
  title: string,
  percentage: number,
  items: { label: string; value: string }[]
): string {
  const itemsXml = items
    .map(
      (item) => `
      <text x="20" y="${0}" font-family="Helvetica" font-size="10" fill="#64748B">${escapeXml(item.label)}</text>
      <text x="380" y="${0}" font-family="Helvetica-Bold" font-size="10" fill="#1E293B" text-anchor="end">${escapeXml(item.value)}</text>`
    )
    .join('');

  return `
    <!-- ${title} section -->
    <rect x="10" y="${0}" width="390" height="${50 + items.length * 18 + 10}" rx="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
    <text x="20" y="${20}" font-family="Helvetica-Bold" font-size="12" fill="#1E293B">${escapeXml(title)}</text>
    <text x="380" y="${20}" font-family="Helvetica-Bold" font-size="14" fill="#0D9488" text-anchor="end">${percentage}%</text>
    <g transform="translate(20, ${28})">
      ${progressBar(percentage)}
    </g>
    ${items
      .map(
        (item, i) => `
      <g transform="translate(0, ${52 + i * 18})">
        <text x="20" y="0" font-family="Helvetica" font-size="10" fill="#64748B">${escapeXml(item.label)}</text>
        <text x="380" y="0" font-family="Helvetica-Bold" font-size="10" fill="#1E293B" text-anchor="end">${escapeXml(item.value)}</text>
      </g>`
      )
      .join('')}
  `;
}

export async function generateProgressPDF(profile: Profile, progress: SectionProgress): Promise<void> {
  const name = profile.full_name || 'Student';
  const career = profile.preferred_career ? CAREER_LABELS[profile.preferred_career] ?? profile.preferred_career : 'Not selected';
  const skills = profile.existing_skills || 'Not specified';
  const education = profile.education_level || 'Not specified';
  const branch = profile.branch || 'Not specified';
  const year = profile.current_year || 'Not specified';
  const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  // Build sections with proper Y offsets
  const sections: { title: string; pct: number; items: { label: string; value: string }[] }[] = [
    {
      title: 'Career Guidance',
      pct: progress.career.percentage,
      items: [
        { label: 'Selected Career Path', value: career },
        { label: 'Roadmap Stages Completed', value: `${progress.career.completedStages} / ${progress.career.totalStages}` },
        { label: 'Skills Completed', value: `${progress.career.completedSkills} / ${progress.career.totalSkills}` },
      ],
    },
    {
      title: 'CoreCode',
      pct: progress.corecode.percentage,
      items: [
        { label: 'Programs Written', value: String(progress.corecode.programsWritten) },
        { label: 'Programs Successfully Executed', value: String(progress.corecode.programsExecuted) },
        { label: 'Coding Challenges Completed', value: String(progress.corecode.challengesCompleted) },
      ],
    },
    {
      title: 'CoreLab',
      pct: progress.corelab.percentage,
      items: [
        { label: 'Lab Projects Completed', value: `${progress.corelab.projectsCompleted} / ${progress.corelab.totalProjects}` },
        { label: 'Circuits Connected', value: String(progress.corelab.circuitsConnected) },
        { label: 'Projects Tested Successfully', value: String(progress.corelab.projectsTested) },
      ],
    },
    {
      title: 'Corepreneur',
      pct: progress.corepreneur.percentage,
      items: [
        { label: 'Modules Completed', value: `${progress.corepreneur.modulesCompleted} / ${progress.corepreneur.totalModules}` },
        { label: 'Startup Activities Completed', value: String(progress.corepreneur.activitiesCompleted) },
      ],
    },
    {
      title: 'AI Opportunity Finder',
      pct: progress.opportunities.percentage,
      items: [
        { label: 'Opportunities Saved', value: String(progress.opportunities.saved) },
        { label: 'Applications Marked', value: String(progress.opportunities.applied) },
        { label: 'Applications Completed', value: String(progress.opportunities.completed) },
      ],
    },
  ];

  // Calculate Y positions for each section
  let yPos = 270;
  const sectionXmls: string[] = [];
  for (const s of sections) {
    const blockHeight = 50 + s.items.length * 18 + 10;
    sectionXmls.push(
      `<g transform="translate(0, ${yPos})">${sectionBlock(s.title, s.pct, s.items).replace(/y="\${0}"/g, 'y="0"')}</g>`
    );
    yPos += blockHeight + 15;
  }

  const totalHeight = yPos + 30;
  const svgWidth = 410;
  const headerHeight = 240;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${totalHeight}" viewBox="0 0 ${svgWidth} ${totalHeight}">
  <!-- Background -->
  <rect width="${svgWidth}" height="${totalHeight}" fill="#F1F5F9"/>

  <!-- Header banner -->
  <rect x="0" y="0" width="${svgWidth}" height="80" fill="#1E293B"/>
  <text x="20" y="35" font-family="Helvetica-Bold" font-size="22" fill="#FFFFFF">COREvia</text>
  <text x="20" y="55" font-family="Helvetica" font-size="11" fill="#94A3B8">ECE Career Development Platform</text>
  <text x="390" y="35" font-family="Helvetica-Bold" font-size="14" fill="#0D9488" text-anchor="end">Progress Report</text>
  <text x="390" y="55" font-family="Helvetica" font-size="10" fill="#94A3B8" text-anchor="end">${escapeXml(dateStr)}</text>

  <!-- Student info section -->
  <rect x="10" y="90" width="390" height="130" rx="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
  <text x="20" y="115" font-family="Helvetica-Bold" font-size="14" fill="#1E293B">Student Profile</text>

  <text x="20" y="140" font-family="Helvetica" font-size="10" fill="#64748B">Name</text>
  <text x="120" y="140" font-family="Helvetica-Bold" font-size="10" fill="#1E293B">${escapeXml(name)}</text>

  <text x="20" y="158" font-family="Helvetica" font-size="10" fill="#64748B">Education</text>
  <text x="120" y="158" font-family="Helvetica-Bold" font-size="10" fill="#1E293B">${escapeXml(education)} - ${escapeXml(branch)}</text>

  <text x="20" y="176" font-family="Helvetica" font-size="10" fill="#64748B">Year</text>
  <text x="120" y="176" font-family="Helvetica-Bold" font-size="10" fill="#1E293B">${escapeXml(year)}</text>

  <text x="20" y="194" font-family="Helvetica" font-size="10" fill="#64748B">Career Path</text>
  <text x="120" y="194" font-family="Helvetica-Bold" font-size="10" fill="#1E293B">${escapeXml(career)}</text>

  <text x="20" y="212" font-family="Helvetica" font-size="10" fill="#64748B">Technical Skills</text>
  <text x="120" y="212" font-family="Helvetica" font-size="10" fill="#334155">${escapeXml(skills.length > 60 ? skills.substring(0, 57) + '...' : skills)}</text>

  <!-- Overall progress -->
  <rect x="10" y="230" width="390" height="35" rx="8" fill="#0D9488"/>
  <text x="20" y="252" font-family="Helvetica-Bold" font-size="13" fill="#FFFFFF">Overall Learning Progress</text>
  <text x="390" y="252" font-family="Helvetica-Bold" font-size="16" fill="#FFFFFF" text-anchor="end">${progress.overall}%</text>

  ${sectionXmls.join('\n')}

  <!-- Footer -->
  <text x="205" y="${totalHeight - 10}" font-family="Helvetica" font-size="9" fill="#94A3B8" text-anchor="middle">Generated by COREvia - ECE Career Development Platform</text>
</svg>`;

  // Convert SVG to PDF using browser print approach
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow pop-ups to download the progress report.');
    return;
  }

  printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
<title>COREvia Progress Report - ${escapeXml(name)}</title>
<style>
  @page { size: A4; margin: 15mm; }
  body { margin: 0; padding: 0; display: flex; justify-content: center; background: #fff; }
  svg { max-width: 100%; height: auto; }
</style>
</head>
<body>
${svg}
<script>
  window.onload = function() {
    setTimeout(function() {
      window.print();
    }, 300);
  };
</script>
</body>
</html>
  `);
  printWindow.document.close();
}
