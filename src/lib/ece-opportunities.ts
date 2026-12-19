export type OpportunityCategory = 'Hackathon' | 'Internship' | 'Apprenticeship' | 'Industrial Training';

// Multi-select preference keys shown on the student profile.
export const OPPORTUNITY_PREFERENCES = [
  'Apprenticeships',
  'Internships',
  'Industrial Training (Diploma ECE 5th/6th semester)',
  'Hackathons & Innovation Challenges',
] as const;

export type OpportunityPreference = (typeof OPPORTUNITY_PREFERENCES)[number];

// Maps a profile preference to the listing categories it covers.
export const PREFERENCE_CATEGORIES: Record<OpportunityPreference, OpportunityCategory[]> = {
  'Apprenticeships': ['Apprenticeship'],
  'Internships': ['Internship'],
  'Industrial Training (Diploma ECE 5th/6th semester)': ['Industrial Training'],
  'Hackathons & Innovation Challenges': ['Hackathon'],
};

export const PREFERENCE_LABEL: Record<OpportunityCategory, string> = {
  Apprenticeship: 'Apprenticeships',
  Internship: 'Internships',
  'Industrial Training': 'Industrial Training',
  Hackathon: 'Hackathons & Innovation Challenges',
};

export type Eligibility = 'eligible' | 'needs_verification' | 'not_eligible';

export type StudentProfile = {
  qualification: string;
  yearOrSemester: string;
  skills: string;
  specialization: string;
  location: string;
  preferences: string[];
};

export type Opportunity = {
  id: string;
  name: string;
  organizer: string;
  category: OpportunityCategory;
  eceSpecialization: string[];
  description: string;
  eligibleQualifications: string[];
  eligibleYears: string[];
  requiredSkills: string[];
  requiredDocuments: string[];
  deadline: string;
  location: string;
  format: 'On-site' | 'Remote' | 'Hybrid';
  stipendOrPrize: string | null;
  officialLink: string;
  source: string;
  lastVerified: string;
  /** Qualifications explicitly excluded (e.g. CSE-only) */
  excludedQualifications?: string[];
};

export const eceOpportunities: Opportunity[] = [
  // ─── HACKATHONS ───────────────────────────────────────────
  {
    id: 'smart-india-hackathon-hardware',
    name: 'Smart India Hackathon — Hardware Edition',
    organizer: 'Government of India, MoE',
    category: 'Hackathon',
    eceSpecialization: ['Embedded Systems', 'IoT', 'Hardware Innovation', 'Robotics'],
    description:
      'National-level hardware hackathon where student teams build innovative hardware solutions for real-world problem statements from government ministries. ECE students are explicitly eligible and form the core of hardware teams.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'Diploma ECE', 'B.E./B.Tech EEE', 'M.E./M.Tech ECE'],
    eligibleYears: ['1st year', '2nd year', '3rd year', '4th year', 'Final year'],
    requiredSkills: ['Embedded C', 'Arduino/ESP32', 'PCB Design basics', 'Sensors & Actuators'],
    requiredDocuments: ['Student ID', 'Team registration', 'Institution NOC'],
    deadline: 'March–April (annual cycle)',
    location: 'Pan-India (grand finale at nodal centers)',
    format: 'On-site',
    stipendOrPrize: 'Cash prizes up to ₹1,00,000 per problem statement',
    officialLink: 'https://www.sih.gov.in',
    source: 'sih.gov.in — official Ministry of Education portal',
    lastVerified: '2025-06',
  },
  {
    id: 'eesa-embedded-hackathon',
    name: 'Embedded Systems Hackathon',
    organizer: 'IEEE Student Branch / EESA chapters',
    category: 'Hackathon',
    eceSpecialization: ['Embedded Systems', 'Microcontrollers', 'AI in Electronics'],
    description:
      'A 24–36 hour hackathon focused on building embedded systems prototypes using microcontrollers. Participants design circuits, write firmware, and demo working hardware. ECE students are the primary target audience.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'Diploma ECE', 'M.E./M.Tech ECE'],
    eligibleYears: ['2nd year', '3rd year', '4th year', 'Final year'],
    requiredSkills: ['C programming', 'Microcontroller programming', 'Basic circuit design'],
    requiredDocuments: ['Student ID', 'Team registration'],
    deadline: 'Varies by chapter (typically Sep–Nov)',
    location: 'Host institution campuses across India',
    format: 'On-site',
    stipendOrPrize: 'Prizes and certificates; varies by chapter',
    officialLink: 'https://www.ieee.org/membership/students',
    source: 'ieee.org — IEEE student activities',
    lastVerified: '2025-05',
  },
  {
    id: 'iith-summer-design-hackathon',
    name: 'Summer Hardware Design Hackathon',
    organizer: 'IIT Hyderabad / TiHAN',
    category: 'Hackathon',
    eceSpecialization: ['VLSI', 'Semiconductor Technology', 'Hardware Innovation'],
    description:
      'A hardware design hackathon where teams work on FPGA-based or ASIC-flow design challenges. ECE students with digital design background are explicitly invited.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'M.E./M.Tech ECE (VLSI/Specialization)'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Verilog/VHDL', 'FPGA basics', 'Digital design fundamentals'],
    requiredDocuments: ['Resume', 'Student ID', 'Statement of purpose'],
    deadline: 'April–May (annual)',
    location: 'IIT Hyderabad campus',
    format: 'On-site',
    stipendOrPrize: 'Certificates + selected teams get incubation support',
    officialLink: 'https://tihan.iith.ac.in',
    source: 'tihan.iith.ac.in — TiHAN IIT Hyderabad',
    lastVerified: '2025-04',
  },
  {
    id: 'iot-innovation-challenge',
    name: 'IoT Innovation Challenge',
    organizer: 'TiE / NASSCOM IoT CoE',
    category: 'Hackathon',
    eceSpecialization: ['IoT', 'Communication Systems', 'Embedded Systems'],
    description:
      'Build end-to-end IoT solutions integrating sensors, microcontrollers, and cloud connectivity. ECE students are explicitly eligible and preferred for hardware integration roles.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'Diploma ECE', 'B.E./B.Tech EEE'],
    eligibleYears: ['2nd year', '3rd year', '4th year', 'Final year'],
    requiredSkills: ['Embedded C', 'MQTT/HTTP protocols', 'Sensor interfacing', 'Basic cloud concepts'],
    requiredDocuments: ['Student ID', 'Project abstract'],
    deadline: 'Rolling (check portal)',
    location: 'Hyderabad / Bangalore / Remote',
    format: 'Hybrid',
    stipendOrPrize: 'Mentorship + grants for top teams',
    officialLink: 'https://nasscom-coe-iot.com',
    source: 'nasscom-coe-iot.com — NASSCOM IoT Center of Excellence',
    lastVerified: '2025-03',
  },

  // ─── INTERNSHIPS ──────────────────────────────────────────
  {
    id: 'samsung-semiconductor-internship',
    name: 'Samsung Semiconductor R&D Internship',
    organizer: 'Samsung Semiconductor India Research (SSIR)',
    category: 'Internship',
    eceSpecialization: ['VLSI', 'Semiconductor Technology', 'ASIC Design'],
    description:
      'Internship at Samsung\'s semiconductor R&D center working on VLSI design, verification, and physical design flows. ECE students are the primary recruitment target.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'M.E./M.Tech ECE (VLSI/Digital Systems)'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Verilog/SystemVerilog', 'Digital design', 'Scripting (Python/Perl)'],
    requiredDocuments: ['Resume', 'Transcripts', 'GitHub/portfolio (if available)'],
    deadline: 'August–September (for summer intake)',
    location: 'Bangalore',
    format: 'On-site',
    stipendOrPrize: 'Paid (industry-standard stipend)',
    officialLink: 'https://www.samsung.com/in/aboutsamsung/careers',
    source: 'samsung.com/careers — Samsung India careers portal',
    lastVerified: '2025-07',
  },
  {
    id: 'isro-internship',
    name: 'ISRO Student Internship / Training',
    organizer: 'Indian Space Research Organisation (ISRO)',
    category: 'Internship',
    eceSpecialization: ['Communication Systems', 'RF', 'Embedded Systems', 'VLSI'],
    description:
      'Internship and student training at ISRO centers in areas like RF communication, satellite systems, embedded systems, and signal processing. ECE students are explicitly eligible.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'M.E./M.Tech ECE', 'Diploma ECE (limited centers)'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Basic electronics', 'Communication systems', 'DSP fundamentals'],
    requiredDocuments: ['Resume', 'Principal\'s recommendation letter', 'Academic transcripts'],
    deadline: 'Apply 2–3 months before desired start',
    location: 'Various ISRO centers (Bangalore, Thiruvananthapuram, Ahmedabad)',
    format: 'On-site',
    stipendOrPrize: 'No stipend (training program); accommodation support at some centers',
    officialLink: 'https://www.isro.gov.in/Careers.html',
    source: 'isro.gov.in — official ISRO careers page',
    lastVerified: '2025-06',
  },
  {
    id: 'bel-internship',
    name: 'Bharat Electronics Limited (BEL) Internship',
    organizer: 'Bharat Electronics Limited',
    category: 'Internship',
    eceSpecialization: ['Electronics Testing', 'PCB Design', 'RF and Wireless', 'Telecommunications'],
    description:
      'Internship at BEL, a defense electronics PSU. Work areas include PCB design, RF systems, radar electronics, and telecom equipment testing. ECE students are the primary target.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'Diploma ECE', 'M.E./M.Tech ECE'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Analog/digital electronics', 'Basic RF', 'PCB design fundamentals'],
    requiredDocuments: ['Resume', 'Institution letter', 'Transcripts'],
    deadline: 'Rolling (contact HR at nearest BEL unit)',
    location: 'Bangalore, Ghaziabad, Pune, Hyderabad, Chennai',
    format: 'On-site',
    stipendOrPrize: 'Stipend varies by unit',
    officialLink: 'https://bel-india.in/careers',
    source: 'bel-india.in — BEL official careers page',
    lastVerified: '2025-05',
  },
  {
    id: 'cdac-internship',
    name: 'C-DAC Embedded Systems Internship',
    organizer: 'Centre for Development of Advanced Computing (C-DAC)',
    category: 'Internship',
    eceSpecialization: ['Embedded Systems', 'IoT', 'Robotics'],
    description:
      'Internship at C-DAC working on embedded systems, IoT platforms, and robotics applications for government and industrial projects. ECE students are explicitly eligible.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'Diploma ECE', 'M.E./M.Tech ECE'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Embedded C', 'RTOS basics', 'Microcontroller programming'],
    requiredDocuments: ['Resume', 'Student ID', 'Institution NOC'],
    deadline: 'Apply via C-DAC training portal',
    location: 'Bangalore, Pune, Hyderabad, Chennai',
    format: 'On-site',
    stipendOrPrize: 'Stipend provided (varies by project)',
    officialLink: 'https://www.cdac.in/index.aspx?id=pe_internship',
    source: 'cdac.in — C-DAC official website',
    lastVerified: '2025-04',
  },
  {
    id: 'qualcomm-internship',
    name: 'Qualcomm Hardware Engineering Internship',
    organizer: 'Qualcomm India',
    category: 'Internship',
    eceSpecialization: ['VLSI', 'Semiconductor Technology', 'Communication Systems', 'RF'],
    description:
      'Internship at Qualcomm in wireless modem hardware design, DSP, RF IC design, and verification. ECE students are the primary recruitment target for hardware roles.',
    eligibleQualifications: ['B.E./B.Tech ECE', 'M.E./M.Tech ECE (Communications/VLSI)'],
    eligibleYears: ['3rd year', '4th year', 'Final year'],
    requiredSkills: ['Digital communications', 'DSP', 'Verilog/SystemVerilog (for design roles)'],
    requiredDocuments: ['Resume', 'Transcripts'],
    deadline: 'August–October (for summer internship)',
    location: 'Bangalore, Hyderabad',
    format: 'On-site',
    stipendOrPrize: 'Paid (top-tier industry stipend)',
    officialLink: 'https://www.qualcomm.com/company/careers',
    source: 'qualcomm.com/careers — Qualcomm careers portal',
    lastVerified: '2025-07',
  },

  // ─── INDUSTRIAL TRAINING (Diploma ECE 5th/6th semester) ───
  {
    id: 'bhel-industrial-training',
    name: 'BHEL Industrial Training for Diploma Students',
    organizer: 'Bharat Heavy Electricals Limited (BHEL)',
    category: 'Industrial Training',
    eceSpecialization: ['Electronics Manufacturing', 'Electronics Testing', 'Telecommunications'],
    description:
      'Vacational / industrial training at BHEL units for diploma engineering students. Training covers electronics manufacturing, testing, and plant-floor electrical & electronics systems. Applications go through the HR department of the respective BHEL unit.',
    eligibleQualifications: ['Diploma ECE'],
    eligibleYears: ['Semester 5-6', '3rd year', '4th year'],
    requiredSkills: ['Basic electronics', 'Electrical machines basics'],
    requiredDocuments: ['College NOC / recommendation letter', 'Student ID', 'Training application letter'],
    deadline: 'Rolling — apply to the chosen BHEL unit HR (typically 1–2 months ahead)',
    location: 'BHEL units: Bangalore, Hyderabad, Bhopal, Haridwar, Tiruchirappalli',
    format: 'On-site',
    stipendOrPrize: 'No stipend (some units charge a nominal training fee)',
    officialLink: 'https://www.bhel.com/careers',
    source: 'bhel.com — BHEL official site, unit HR training pages',
    lastVerified: '2025-09',
  },
  {
    id: 'ntpc-industrial-training',
    name: 'NTPC Vocational / Industrial Training',
    organizer: 'NTPC Limited',
    category: 'Industrial Training',
    eceSpecialization: ['Electronics Testing', 'Instrumentation', 'Telecommunications'],
    description:
      'NTPC offers vocational / industrial training slots for diploma students at its power plants and offices, including exposure to electronics, control & instrumentation, and communication systems used in power generation. Requests are routed through the training coordinator at each NTPC region.',
    eligibleQualifications: ['Diploma ECE'],
    eligibleYears: ['Semester 5-6', '3rd year', '4th year'],
    requiredSkills: ['Basic electronics', 'Instrumentation basics'],
    requiredDocuments: ['Institution request letter', 'Student ID', 'Aadhaar'],
    deadline: 'Rolling — apply through the NTPC region training coordinator',
    location: 'NTPC plants across India (regional training centres)',
    format: 'On-site',
    stipendOrPrize: 'No stipend',
    officialLink: 'https://www.ntpc.co.in/careers',
    source: 'ntpc.co.in — NTPC official careers/training pages',
    lastVerified: '2025-09',
  },
  {
    id: 'railtel-industrial-training',
    name: 'RAILTEL Industrial Training (Telecom & Networks)',
    organizer: 'RailTel Corporation of India',
    category: 'Industrial Training',
    eceSpecialization: ['Telecommunications', 'RF and Wireless', 'Communication Systems'],
    description:
      'Industrial training at RailTel for diploma students in optical fibre communication, telecom networks, and signaling systems along the Indian Railways network. Training is coordinated by RailTel regional offices.',
    eligibleQualifications: ['Diploma ECE'],
    eligibleYears: ['Semester 5-6', '3rd year', '4th year'],
    requiredSkills: ['Communication systems basics', 'Networking basics'],
    requiredDocuments: ['Institution letter', 'Student ID'],
    deadline: 'Rolling — apply to the RailTel regional office',
    location: 'RailTel regional offices across India',
    format: 'On-site',
    stipendOrPrize: 'No stipend (training fee may apply)',
    officialLink: 'https://railtel.in',
    source: 'railtel.in — RailTel official website',
    lastVerified: '2025-08',
  },

  // ─── APPRENTICESHIPS ──────────────────────────────────────
  {
    id: 'naps-electronics-apprenticeship',
    name: 'NAPS Electronics Manufacturing Apprenticeship',
    organizer: 'National Apprenticeship Promotion Scheme (Govt. of India)',
    category: 'Apprenticeship',
    eceSpecialization: ['Electronics Manufacturing', 'Electronics Testing'],
    description:
      'Government-sponsored apprenticeship in electronics manufacturing companies. Diploma and B.Tech ECE students are placed in roles involving PCB assembly, testing, and quality control. ECE is explicitly listed as an eligible branch.',
    eligibleQualifications: ['Diploma ECE', 'B.E./B.Tech ECE', 'ITI (Electronics)'],
    eligibleYears: ['Final year', 'Graduated (within 3 years)'],
    requiredSkills: ['Basic electronics', 'Soldering', 'Testing instruments (CRO, multimeter)'],
    requiredDocuments: ['Aadhaar', 'Educational certificates', 'Bank details'],
    deadline: 'Rolling (apply on apprenticeship portal)',
    location: 'Pan-India (various electronics manufacturing units)',
    format: 'On-site',
    stipendOrPrize: 'Stipend ₹5,000–₹10,000/month (varies by employer)',
    officialLink: 'https://www.apprenticeshipindia.gov.in',
    source: 'apprenticeshipindia.gov.in — official NAPS portal',
    lastVerified: '2025-06',
  },
  {
    id: 'bsnl-apprenticeship',
    name: 'BSNL Telecom Apprenticeship',
    organizer: 'Bharat Sanchar Nigam Limited (BSNL)',
    category: 'Apprenticeship',
    eceSpecialization: ['Telecommunications', 'RF and Wireless Communication'],
    description:
      'Apprenticeship at BSNL in telecommunications equipment installation, RF systems, and network operations. ECE students are the primary eligible branch under the apprenticeship scheme.',
    eligibleQualifications: ['Diploma ECE', 'B.E./B.Tech ECE', 'B.E./B.Tech EEE'],
    eligibleYears: ['Graduated (within 3 years)'],
    requiredSkills: ['Telecommunication fundamentals', 'Basic RF', 'Networking basics'],
    requiredDocuments: ['Degree/diploma certificates', 'Aadhaar', 'BSNL application form'],
    deadline: 'Notified via portal (typically Jan–Mar)',
    location: 'Pan-India (BSNL circle offices)',
    format: 'On-site',
    stipendOrPrize: 'Stipend as per Apprenticeship Act (₹6,000–₹9,000/month)',
    officialLink: 'https://www.bsnl.co.in/opencms/bsnl/BSNL/about_us/hrd/jobs.html',
    source: 'bsl.co.in — BSNL official HRD page',
    lastVerified: '2025-03',
  },
  {
    id: 'scl-apprenticeship',
    name: 'Semi-Conductor Laboratory (SCL) Apprenticeship',
    organizer: 'Semi-Conductor Laboratory, ISRO',
    category: 'Apprenticeship',
    eceSpecialization: ['Semiconductor Manufacturing', 'Electronics R&D'],
    description:
      'Apprenticeship at SCL, Mohali — India\'s semiconductor fabrication facility. Work involves semiconductor process technology, IC fabrication, and testing. ECE students are explicitly eligible under the Graduate/Apprentice Technician scheme.',
    eligibleQualifications: ['Diploma ECE', 'B.E./B.Tech ECE', 'M.E./M.Tech ECE'],
    eligibleYears: ['Graduated (within 3 years)'],
    requiredSkills: ['Semiconductor device physics', 'VLSI fabrication basics'],
    requiredDocuments: ['Degree certificates', 'Aadhaar', 'Apprenticeship application'],
    deadline: 'Apply via BOAT portal / SCL notification',
    location: 'Mohali, Punjab',
    format: 'On-site',
    stipendOrPrize: 'Stipend as per Apprenticeship Act',
    officialLink: 'https://www.scl.gov.in',
    source: 'scl.gov.in — SCL official website',
    lastVerified: '2025-04',
  },
  {
    id: 'drdo-apprenticeship',
    name: 'DRDO Apprenticeship (DEAL, LRDE, CEPTI)',
    organizer: 'Defence Research and Development Organisation',
    category: 'Apprenticeship',
    eceSpecialization: ['Electronics R&D', 'RF and Wireless', 'Embedded Hardware'],
    description:
      'Apprenticeship at DRDO electronics labs (DEAL, LRDE, CEPTI) working on defense electronics, radar systems, and communication systems. ECE is one of the primary eligible branches.',
    eligibleQualifications: ['Diploma ECE', 'B.E./B.Tech ECE'],
    eligibleYears: ['Graduated (within 3 years)'],
    requiredSkills: ['Electronics fundamentals', 'RF basics', 'Embedded systems'],
    requiredDocuments: ['Degree/diploma certificates', 'Aadhaar', 'DRDO application form'],
    deadline: 'Notified via DRDO recruitment portal',
    location: 'Bangalore, Delhi, Hyderabad, Chennai',
    format: 'On-site',
    stipendOrPrize: 'Stipend as per Apprenticeship Act',
    officialLink: 'https://drdo.gov.in/careers',
    source: 'drdo.gov.in — DRDO official careers page',
    lastVerified: '2025-05',
  },
];

const QUALIFICATION_MAP: Record<string, string[]> = {
  'Diploma ECE': ['Diploma ECE', 'ITI (Electronics)'],
  'B.E./B.Tech ECE': ['B.E./B.Tech ECE', 'B.E./B.Tech EEE', 'M.E./M.Tech ECE', 'Diploma ECE'],
  'M.E./M.Tech ECE': ['M.E./M.Tech ECE', 'B.E./B.Tech ECE'],
  'Diploma ECE (Final year)': ['Diploma ECE'],
  'B.E./B.Tech ECE (Final year)': ['B.E./B.Tech ECE', 'M.E./M.Tech ECE'],
};

const YEAR_MAP: Record<string, string[]> = {
  '1st year': ['1st year'],
  '2nd year': ['2nd year'],
  '3rd year': ['3rd year'],
  '4th year': ['4th year'],
  'Final year': ['Final year', '4th year'],
  'Graduated': ['Graduated (within 3 years)'],
  'Semester 1-2': ['1st year'],
  'Semester 3-4': ['2nd year'],
  'Semester 5-6': ['3rd year'],
  'Semester 7-8': ['4th year', 'Final year'],
};

export function checkEligibility(
  student: StudentProfile,
  opp: Opportunity
): { result: Eligibility; reason: string } {
  // Check qualification
  const studentQuals = QUALIFICATION_MAP[student.qualification] || [student.qualification];
  const qualMatch = opp.eligibleQualifications.some((q) => studentQuals.includes(q));

  if (!qualMatch) {
    const excluded = opp.excludedQualifications || [];
    if (excluded.includes(student.qualification)) {
      return {
        result: 'not_eligible',
        reason: `This opportunity does not accept ${student.qualification} students. Eligible qualifications: ${opp.eligibleQualifications.join(', ')}.`,
      };
    }
    return {
      result: 'needs_verification',
      reason: `Your qualification (${student.qualification}) is not explicitly listed. Eligible qualifications: ${opp.eligibleQualifications.join(', ')}. Verify with the organizer.`,
    };
  }

  // Check year/semester
  const studentYears = YEAR_MAP[student.yearOrSemester] || [student.yearOrSemester];
  const yearMatch = opp.eligibleYears.some((y) => studentYears.includes(y));

  if (!yearMatch) {
    return {
      result: 'needs_verification',
      reason: `Your year (${student.yearOrSemester}) is not in the listed eligible years (${opp.eligibleYears.join(', ')}). Confirm with the organizer whether your year is accepted.`,
    };
  }

  // Check skills (informational, not blocking)
  const studentSkillsLower = student.skills.toLowerCase();
  const matchedSkills = opp.requiredSkills.filter((s) =>
    studentSkillsLower.includes(s.toLowerCase().split('/')[0].split('(')[0].trim())
  );
  const skillRatio = opp.requiredSkills.length > 0 ? matchedSkills.length / opp.requiredSkills.length : 1;

  if (skillRatio >= 0.5) {
    return {
      result: 'eligible',
      reason: `Your qualification and year match the eligibility criteria. You have ${matchedSkills.length}/${opp.requiredSkills.length} of the recommended skills.`,
    };
  }

  return {
    result: 'eligible',
    reason: `Your qualification and year match. However, you have ${matchedSkills.length}/${opp.requiredSkills.length} recommended skills. Building these skills will strengthen your application: ${opp.requiredSkills.filter((s) => !matchedSkills.includes(s)).join(', ')}.`,
  };
}

export const qualificationOptions = [
  'Diploma ECE',
  'B.E./B.Tech ECE',
  'M.E./M.Tech ECE',
  'Diploma ECE (Final year)',
  'B.E./B.Tech ECE (Final year)',
];

export const yearOptions = [
  '1st year',
  '2nd year',
  '3rd year',
  '4th year',
  'Final year',
  'Graduated',
  'Semester 1-2',
  'Semester 3-4',
  'Semester 5-6',
  'Semester 7-8',
];

export const specializationOptions = [
  'Embedded Systems',
  'VLSI',
  'Semiconductor Technology',
  'PCB Design',
  'IoT',
  'Robotics',
  'Communication Systems',
  'RF and Wireless',
  'Telecommunications',
  'AI for Electronics',
  'Electronics Manufacturing',
  'Electronics Testing',
];

export const locationOptions = [
  'Any location',
  'Pan-India',
  'Bangalore',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Delhi NCR',
  'Mohali, Punjab',
  'Remote',
];
