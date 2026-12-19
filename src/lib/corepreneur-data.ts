// ECE-focused startup data for COREpreneur
// All costs are in INR and are indicative estimates as of 2025.
// Students must verify current prices with suppliers.

export type CostItem = {
  item: string;
  minCost: number;
  recommendedCost: number;
  note: string;
};

export type CostEstimate = {
  domain: string;
  items: CostItem[];
  minTotal: number;
  recommendedTotal: number;
};

export type Competition = {
  id: string;
  name: string;
  organizer: string;
  type: string;
  eligibility: string;
  deadline: string;
  prototypeStage: string;
  prize: string;
  link: string;
  source: string;
};

export type EarningMethod = {
  method: string;
  description: string;
  potentialCustomers: string;
  pricingRange: string;
  realisticNote: string;
};

export type RoadmapStep = {
  phase: string;
  title: string;
  tasks: string[];
  learningResources: string[];
  electronicsConcepts: string[];
};

export type ProductToStartupStep = {
  phase: string;
  title: string;
  description: string;
  actions: string[];
};

export const eceStartupDomains = [
  { name: 'Embedded Systems', icon: 'Cpu', description: 'Microcontroller-based products and firmware solutions' },
  { name: 'VLSI', icon: 'Layers', description: 'Chip design, verification IP, and FPGA-based products' },
  { name: 'PCB Design', icon: 'CircuitBoard', description: 'Custom board design services and products' },
  { name: 'IoT', icon: 'Wifi', description: 'Connected devices and sensor networks' },
  { name: 'Robotics', icon: 'Bot', description: 'Educational kits, automation, and robotic solutions' },
  { name: 'Electronics', icon: 'Zap', description: 'Repair services, custom electronics, and components' },
  { name: 'Communication Systems', icon: 'Radio', description: 'RF solutions, wireless networks, signal processing' },
  { name: 'AI in Electronics', icon: 'BrainCircuit', description: 'Edge AI, smart sensors, ML-powered hardware' },
];

export const costEstimates: CostEstimate[] = [
  {
    domain: 'IoT',
    items: [
      { item: 'ESP32 development board', minCost: 250, recommendedCost: 450, note: 'ESP32 DevKit — prices vary by variant' },
      { item: 'Sensors (DHT11, MQ135, soil moisture, etc.)', minCost: 300, recommendedCost: 800, note: 'Basic set of 3-5 sensors' },
      { item: 'Breadboard + jumper wires', minCost: 100, recommendedCost: 200, note: 'For prototyping' },
      { item: 'PCB fabrication (5 pcs, JLCPCB/PCBWay)', minCost: 300, recommendedCost: 600, note: 'Once design is finalized' },
      { item: 'Components for final assembly', minCost: 400, recommendedCost: 1000, note: 'Resistors, capacitors, connectors' },
      { item: 'Enclosure / 3D printing', minCost: 0, recommendedCost: 500, note: 'Optional for prototype' },
      { item: 'Miscellaneous (soldering, tools)', minCost: 200, recommendedCost: 500, note: 'If you don\'t already have tools' },
    ],
    minTotal: 1550,
    recommendedTotal: 4050,
  },
  {
    domain: 'Embedded Systems',
    items: [
      { item: 'Arduino Uno / Nano clone', minCost: 200, recommendedCost: 400, note: 'Genuine Arduino costs more' },
      { item: 'Sensor modules (3-4 types)', minCost: 250, recommendedCost: 600, note: 'Depends on application' },
      { item: 'Display (OLED 0.96" or LCD)', minCost: 150, recommendedCost: 300, note: 'I2C OLED recommended' },
      { item: 'PCB fabrication (5 pcs)', minCost: 300, recommendedCost: 600, note: 'For final prototype' },
      { item: 'Components + connectors', minCost: 300, recommendedCost: 700, note: 'Passive + active components' },
      { item: 'Enclosure / packaging', minCost: 0, recommendedCost: 400, note: 'Optional' },
      { item: 'Miscellaneous tools', minCost: 150, recommendedCost: 500, note: 'Soldering iron, flux, etc.' },
    ],
    minTotal: 1350,
    recommendedTotal: 3500,
  },
  {
    domain: 'PCB Design',
    items: [
      { item: 'KiCad (software)', minCost: 0, recommendedCost: 0, note: 'Free and open-source — professional grade' },
      { item: 'Component libraries / footprints', minCost: 0, recommendedCost: 0, note: 'Included with KiCad' },
      { item: 'First PCB fabrication order (5-10 pcs)', minCost: 300, recommendedCost: 800, note: 'JLCPCB, PCBWay, or Indian fabs' },
      { item: 'Components for assembly', minCost: 500, recommendedCost: 1500, note: 'Varies by board complexity' },
      { item: 'Soldering tools (if needed)', minCost: 300, recommendedCost: 1000, note: 'Iron, solder, flux, tweezers' },
      { item: 'Testing equipment (multimeter)', minCost: 200, recommendedCost: 600, note: 'Basic DMM minimum' },
    ],
    minTotal: 1300,
    recommendedTotal: 3900,
  },
  {
    domain: 'Robotics',
    items: [
      { item: 'Arduino + motor driver (L298N)', minCost: 350, recommendedCost: 600, note: 'Core control board' },
      { item: 'DC motors + wheels + chassis', minCost: 400, recommendedCost: 800, note: 'Basic robot chassis kit' },
      { item: 'Sensors (ultrasonic, IR, line follower)', minCost: 200, recommendedCost: 500, note: 'For navigation/obstacle detection' },
      { item: 'Servo motor (for arm/gripper)', minCost: 150, recommendedCost: 400, note: 'Optional, for advanced kits' },
      { item: 'PCB fabrication (custom shield)', minCost: 300, recommendedCost: 600, note: 'For production version' },
      { item: 'Lesson plan materials + printing', minCost: 100, recommendedCost: 500, note: 'If selling as educational kit' },
      { item: 'Miscellaneous + tools', minCost: 200, recommendedCost: 500, note: 'Soldering, wires, batteries' },
    ],
    minTotal: 1700,
    recommendedTotal: 3900,
  },
  {
    domain: 'VLSI',
    items: [
      { item: 'FPGA board (Cyclone IV / Basys3)', minCost: 1500, recommendedCost: 4000, note: 'Entry-level FPGA board' },
      { item: 'Simulation tools (iverilog/GTKWave)', minCost: 0, recommendedCost: 0, note: 'Free open-source tools' },
      { item: 'EDA tools (student licenses)', minCost: 0, recommendedCost: 0, note: 'Many vendors offer free student editions' },
      { item: 'Reference books / online courses', minCost: 0, recommendedCost: 1000, note: 'Self-study resources' },
      { item: 'PCB for FPGA peripheral (optional)', minCost: 300, recommendedCost: 800, note: 'Custom daughterboard' },
    ],
    minTotal: 1800,
    recommendedTotal: 5800,
  },
  {
    domain: 'Communication Systems',
    items: [
      { item: 'ESP32 (Wi-Fi/BLE)', minCost: 250, recommendedCost: 450, note: 'For RF signal work' },
      { item: 'GPS module (NEO-6M)', minCost: 300, recommendedCost: 600, note: 'For location mapping' },
      { item: 'RF modules (nRF24L01 / LoRa)', minCost: 200, recommendedCost: 500, note: 'For wireless communication' },
      { item: 'Antenna (basic)', minCost: 100, recommendedCost: 300, note: 'Depends on frequency' },
      { item: 'SD card module + storage', minCost: 100, recommendedCost: 250, note: 'For data logging' },
      { item: 'PCB fabrication', minCost: 300, recommendedCost: 600, note: 'For final prototype' },
      { item: 'Miscellaneous + tools', minCost: 150, recommendedCost: 400, note: 'Soldering, connectors' },
    ],
    minTotal: 1400,
    recommendedTotal: 3100,
  },
  {
    domain: 'AI in Electronics',
    items: [
      { item: 'Raspberry Pi 4 (2GB)', minCost: 2500, recommendedCost: 4500, note: 'For edge AI inference' },
      { item: 'Camera module (Pi Cam v2)', minCost: 400, recommendedCost: 800, note: 'For image-based AI' },
      { item: 'SD card (32GB Class 10)', minCost: 300, recommendedCost: 500, note: 'For OS + model storage' },
      { item: 'Sensor modules (optional)', minCost: 200, recommendedCost: 600, note: 'If combining with sensor data' },
      { item: 'Edge Impulse / TensorFlow Lite', minCost: 0, recommendedCost: 0, note: 'Free ML tools for edge' },
      { item: 'PCB for custom carrier (optional)', minCost: 300, recommendedCost: 800, note: 'For production version' },
    ],
    minTotal: 3700,
    recommendedTotal: 7200,
  },
  {
    domain: 'Electronics',
    items: [
      { item: 'Soldering iron + accessories', minCost: 300, recommendedCost: 800, note: 'Good quality iron is essential' },
      { item: 'Multimeter (digital)', minCost: 200, recommendedCost: 600, note: 'Basic DMM for testing' },
      { item: 'Common components stock', minCost: 300, recommendedCost: 1000, note: 'Resistors, caps, transistors, ICs' },
      { item: 'Desoldering tools', minCost: 100, recommendedCost: 300, note: 'Solder wick, pump' },
      { item: 'Bench power supply (optional)', minCost: 0, recommendedCost: 1500, note: 'Useful but not essential' },
    ],
    minTotal: 900,
    recommendedTotal: 4200,
  },
];

export const competitions: Competition[] = [
  {
    id: 'sih-hardware',
    name: 'Smart India Hackathon — Hardware Edition',
    organizer: 'Government of India, MoE',
    type: 'Hackathon',
    eligibility: 'B.E./B.Tech/Diploma ECE and other engineering branches. Team-based.',
    deadline: 'March–April (annual cycle)',
    prototypeStage: 'Working prototype required for grand finale',
    prize: 'Cash prizes up to ₹1,00,000 per problem statement',
    link: 'https://www.sih.gov.in',
    source: 'sih.gov.in',
  },
  {
    id: 'eeaq-iot-hackathon',
    name: 'IEEE IoT & Embedded Hackathon',
    organizer: 'IEEE Student Branches',
    type: 'Hackathon',
    eligibility: 'ECE students, IEEE student members preferred. Individual or team.',
    deadline: 'Varies by chapter (typically Sep–Nov)',
    prototypeStage: 'Functional demo on hackathon day',
    prize: 'Certificates + chapter-level prizes',
    link: 'https://www.ieee.org/membership/students',
    source: 'ieee.org',
  },
  {
    id: 'nimhans-innovation',
    name: 'NIMHANS Digital Mental Health Hackathon',
    organizer: 'NIMHANS + IIT Madras',
    type: 'Hackathon',
    eligibility: 'ECE students eligible for hardware/wearable mental health tech tracks.',
    deadline: 'Check official portal',
    prototypeStage: 'Concept + early prototype',
    prize: 'Grants + incubation support',
    link: 'https://www.nimhans.ac.in',
    source: 'nimhans.ac.in',
  },
  {
    id: 'tifan-innovation',
    name: 'TiHAN Innovation Challenge',
    organizer: 'IIT Hyderabad (TiHAN)',
    type: 'Ideathorn + Hackathon',
    eligibility: 'ECE students (3rd year+) with hardware/robotics interest.',
    deadline: 'April–May (annual)',
    prototypeStage: 'Idea stage accepted; prototype preferred for finals',
    prize: 'Incubation + mentorship + grants',
    link: 'https://tihan.iith.ac.in',
    source: 'tihan.iith.ac.in',
  },
  {
    id: 'nasscom-iot-challenge',
    name: 'NASSCOM IoT CoE Innovation Challenge',
    organizer: 'NASSCOM IoT Center of Excellence',
    type: 'Project Exhibition',
    eligibility: 'ECE students eligible for IoT hardware tracks.',
    deadline: 'Rolling (check portal)',
    prototypeStage: 'Working IoT prototype with data flow',
    prize: 'Mentorship + pilot grants',
    link: 'https://nasscom-coe-iot.com',
    source: 'nasscom-coe-iot.com',
  },
  {
    id: 'startup-india',
    name: 'Startup India Seed Fund Scheme',
    organizer: 'Startup India (DPIIT)',
    type: 'Incubation Programme',
    eligibility: 'ECE student founders with a registered startup (or in process). Must be DPIIT-recognized.',
    deadline: 'Rolling applications via recognized incubators',
    prototypeStage: 'Prototype + proof of concept required',
    prize: 'Seed funding up to ₹20,00,000 (varies by incubator)',
    link: 'https://seedfund.startupindia.gov.in',
    source: 'startupindia.gov.in',
  },
  {
    id: 'nsrcel-incubation',
    name: 'NSRCEL Startup Incubation',
    organizer: 'IIM Bangalore (NSRCEL)',
    type: 'Incubation Programme',
    eligibility: 'Student founders including ECE with hardware/electronics startups.',
    deadline: 'Multiple cohorts per year',
    prototypeStage: 'Prototype + business model canvas',
    prize: 'Mentorship + equity-free grants + networking',
    link: 'https://nsrcel.org',
    source: 'nsrcel.org',
  },
];

export const earningMethods: EarningMethod[] = [
  {
    method: 'Product Sales',
    description: 'Manufacture and sell your electronic product directly to customers.',
    potentialCustomers: 'Students, hobbyists, small businesses, local shops',
    pricingRange: '₹500–₹5,000 per unit (depends on complexity)',
    realisticNote: 'Start with 10-20 units sold to friends, classmates, and local shops. Scale only after validating demand.',
  },
  {
    method: 'Electronics Repair Service',
    description: 'Offer PCB-level repair, component replacement, and firmware flashing.',
    potentialCustomers: 'Local repair shops, students, small businesses',
    pricingRange: '₹100–₹1,000 per repair (depends on complexity)',
    realisticNote: 'Low investment, steady income. Build trust through quality work and word-of-mouth.',
  },
  {
    method: 'PCB Design Services',
    description: 'Design custom PCBs for clients — schematics, layout, Gerber files.',
    potentialCustomers: 'Engineering students, makers, hardware startups, robotics clubs',
    pricingRange: '₹500–₹5,000 per design (depends on complexity)',
    realisticNote: 'Pure skill-based income with near-zero material cost. Build a portfolio on GitHub/LinkedIn.',
  },
  {
    method: 'Embedded Systems Projects',
    description: 'Build custom embedded projects for academic, industrial, or hobbyist clients.',
    potentialCustomers: 'Students needing final-year projects, small industries, makers',
    pricingRange: '₹2,000–₹15,000 per project',
    realisticNote: 'High demand in academic season. Be transparent about what you build vs. what they learn.',
  },
  {
    method: 'Customization & Modification',
    description: 'Modify existing electronics products — add features, change behavior, upgrade firmware.',
    potentialCustomers: 'Car accessory shops, appliance owners, hobbyists',
    pricingRange: '₹300–₹3,000 per modification',
    realisticNote: 'Niche but loyal customer base. Requires strong troubleshooting skills.',
  },
  {
    method: 'Licensing / Open-Source Monetization',
    description: 'License your design files, firmware, or verification IP. Offer paid support for open-source projects.',
    potentialCustomers: 'Companies using your designs, open-source community (for support/consulting)',
    pricingRange: '₹5,000–₹50,000 for commercial license; hourly for support',
    realisticNote: 'Requires high-quality, well-documented work. Long-term play, not quick income.',
  },
  {
    method: 'Competition Winnings',
    description: 'Participate in ECE hackathons and project exhibitions with cash prizes.',
    potentialCustomers: 'N/A — competitions are prize-based',
    pricingRange: '₹10,000–₹1,00,000 (varies by competition)',
    realisticNote: 'Unreliable as primary income but excellent for recognition and seed funding.',
  },
  {
    method: 'Workshops & Training',
    description: 'Conduct hands-on workshops on Arduino, PCB design, IoT, or robotics.',
    potentialCustomers: 'Schools, colleges, STEM centers, online platforms',
    pricingRange: '₹200–₹1,000 per participant for in-person; varies for online',
    realisticNote: 'Great for building reputation. Start free at your own college, then charge externally.',
  },
];

export const roadmapSteps: RoadmapStep[] = [
  {
    phase: 'Phase 1',
    title: 'Learn the Fundamentals (Weeks 1-4)',
    tasks: [
      'Identify which ECE skills your idea needs (e.g., embedded C, sensor interfacing, PCB design)',
      'Complete 2-3 free online tutorials on the core skill (Arduino, ESP32, KiCad, etc.)',
      'Build a "Hello World" project — blink an LED, read a sensor, or create a simple schematic',
      'Document what you learn in a notebook or blog',
    ],
    learningResources: [
      'Arduino official tutorials: docs.arduino.cc/learn',
      'ESP32 getting started: randomnerdtutorials.com',
      'KiCad tutorial series: kicad.org/help',
      'YouTube: ElectroBOOM, GreatScott!, Andreas Spiess',
    ],
    electronicsConcepts: [
      'Ohm\'s law and basic circuit analysis',
      'Digital vs. analog signals',
      'GPIO, I2C, SPI, UART communication protocols',
      'Pull-up/pull-down resistors',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Build a Breadboard Prototype (Weeks 5-8)',
    tasks: [
      'Buy the minimum-cost components listed in the Cost Estimation section',
      'Assemble your circuit on a breadboard — no soldering yet',
      'Write the firmware/code to make it functional',
      'Test each sensor/module individually, then integrate',
      'Record a short video of the working breadboard prototype',
    ],
    learningResources: [
      'Datasheets for each component (always read the datasheet!)',
      'Instructables.com for project ideas',
      'Hackster.io for ECE project tutorials',
    ],
    electronicsConcepts: [
      'Sensor calibration and analog-to-digital conversion',
      'Debouncing buttons and filtering noise',
      'Power supply considerations (voltage, current, regulation)',
      'Serial communication for debugging',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Design & Fabricate a PCB (Weeks 9-12)',
    tasks: [
      'Learn KiCad (free PCB design software) if you haven\'t already',
      'Create a schematic from your breadboard circuit',
      'Lay out the PCB — start simple, 2-layer is fine',
      'Run design rule check (DRC) and fix all errors',
      'Order PCB fabrication from JLCPCB, PCBWay, or an Indian fab (₹300-600 for 5 boards)',
      'Order components for assembly',
    ],
    learningResources: [
      'KiCad official tutorial: kicad.org/help',
      'Phil\'s Lab YouTube channel for PCB design',
      'JLCPCB capabilities guide: jlcpcb.com/capabilities',
    ],
    electronicsConcepts: [
      'Schematic symbols and netlists',
      'Trace width, clearance, and via sizing',
      'Ground planes and decoupling capacitors',
      'Design for manufacturability (DFM) basics',
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Assemble, Program & Test (Weeks 13-16)',
    tasks: [
      'Solder components onto your PCB (practice on scrap board first)',
      'Flash the firmware and verify each function works',
      'Test edge cases: power fluctuations, sensor failures, long runs',
      'Troubleshoot systematically — check power, then signals, then code',
      'Record a demo video of the final working prototype',
    ],
    learningResources: [
      'Soldering tutorial: YouTube "How to solder" by EEVblog',
      'Oscilloscope basics (if available at your college lab)',
      'Debugging embedded systems: embedded.com',
    ],
    electronicsConcepts: [
      'Through-hole vs. SMD soldering techniques',
      'Using a multimeter for continuity and voltage checks',
      'Oscilloscope for signal verification',
      'Watchdog timers and fault recovery',
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Product Development & Polish (Weeks 17-20)',
    tasks: [
      'Design or source an enclosure (3D print, laser-cut acrylic, or off-the-shelf box)',
      'Add user-facing features: status LEDs, buttons, display, mobile app',
      'Write clear documentation: setup guide, user manual, pin diagram',
      'Get feedback from 3-5 potential users — watch them use it, note pain points',
      'Iterate on the design based on feedback',
    ],
    learningResources: [
      'Fusion 360 (free for students) for 3D enclosure design',
      'MIT App Inventor for simple mobile apps',
      'Canva or Figma for documentation layout',
    ],
    electronicsConcepts: [
      'EMI/EMC basics for product reliability',
      'Thermal management for continuous operation',
      'User interface design for hardware products',
      'Power optimization for battery-operated devices',
    ],
  },
];

export const productToStartupSteps: ProductToStartupStep[] = [
  {
    phase: 'Step 1',
    title: 'Customer Research',
    description: 'Validate that real people want what you built before investing more.',
    actions: [
      'Interview 10-15 potential customers. Ask about their problem, current solutions, and willingness to pay.',
      'Do NOT pitch your product first — understand their pain points.',
      'Ask: "Would you pay ₹X for something that solves this?" Note the exact words they use.',
      'Identify your most enthusiastic interviewees — they are your first potential customers.',
    ],
  },
  {
    phase: 'Step 2',
    title: 'Competitor Analysis',
    description: 'Understand what already exists and where you fit.',
    actions: [
      'Search online for similar products (Amazon, Flipkart, electronics stores, startup directories).',
      'List 3-5 competitors. Note their price, features, and customer reviews.',
      'Find the gaps: what do customers complain about? What\'s missing?',
      'Define your unique value: cheaper? better features? local support? customization?',
    ],
  },
  {
    phase: 'Step 3',
    title: 'Product Improvement',
    description: 'Refine your prototype based on customer and competitor insights.',
    actions: [
      'Prioritize the top 3 improvements from customer feedback.',
      'Create a V2 of your PCB/product with these improvements.',
      'Get feedback again from the same users — did you solve their concerns?',
      'Aim for a "minimum viable product" (MVP) that is good enough to sell, not perfect.',
    ],
  },
  {
    phase: 'Step 4',
    title: 'Manufacturing Feasibility',
    description: 'Figure out how to make 10, then 50, then 100 units.',
    actions: [
      'List every component and its supplier. Check availability and lead times.',
      'Calculate per-unit cost at different quantities (bulk pricing kicks in at 50-100 units).',
      'Decide: hand-assemble (feasible up to ~50 units) or use assembly service (for higher volumes).',
      'Get quotes from PCB assembly houses for your board design.',
    ],
  },
  {
    phase: 'Step 5',
    title: 'Business Model',
    description: 'Decide how you will make money.',
    actions: [
      'Choose a model: direct sales, online store, B2B contracts, subscription, or service-based.',
      'Set a price that covers your cost + 40-60% margin minimum.',
      'Calculate your break-even point: how many units must you sell to recover your investment?',
      'Plan your first 10 sales: who, how, and at what price?',
    ],
  },
  {
    phase: 'Step 6',
    title: 'Incubation & Funding',
    description: 'Explore programs that can accelerate your startup.',
    actions: [
      'Check Startup India recognition (free, gives tax benefits and access to schemes).',
      'Apply to your college\'s incubation center or nearby Atal Incubation Centers.',
      'Explore NSRCEL (IIM Bangalore), T-Hub (Hyderabad), NASSCOM CoE for hardware startups.',
      'Prepare a simple pitch deck: problem, solution, market, prototype, team, ask.',
    ],
  },
];
