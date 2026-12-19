const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface MentorRequest {
  qualification: string;
  year: string;
  skills: string;
  interests: string;
  experience: string;
  budget: string;
}

interface StartupIdea {
  title: string;
  domain: string;
  problem: string;
  solution: string;
  targetCustomers: string;
  requiredSkills: string[];
  difficulty: string;
  practicalApplications: string;
}

interface MentorResponse {
  success: boolean;
  ideas: StartupIdea[];
  disclaimer: string;
  error?: string;
}

const ECE_DOMAINS = [
  "Embedded Systems",
  "VLSI",
  "PCB Design",
  "IoT",
  "Robotics",
  "Electronics",
  "Communication Systems",
  "AI in Electronics",
];

function generateIdeas(req: MentorRequest): StartupIdea[] {
  const skills = req.skills.toLowerCase();
  const interests = req.interests.toLowerCase();
  const budget = parseInt(req.budget) || 0;
  const experience = req.experience.toLowerCase();

  const ideas: StartupIdea[] = [];

  // Helper to check if student has relevant skills/interests
  const hasAny = (text: string, keywords: string[]) =>
    keywords.some((k) => text.includes(k));

  // Idea 1: Smart Agriculture IoT (always relevant for ECE)
  if (hasAny(skills + interests, ["iot", "sensor", "arduino", "esp32", "embedded", "agriculture", "farm"])) {
    ideas.push({
      title: "Smart Agriculture Sensor Node",
      domain: "IoT",
      problem:
        "Small-scale farmers lack real-time data on soil moisture, temperature, and humidity, leading to overwatering or crop stress.",
      solution:
        "Build a low-cost IoT sensor node using ESP32/Arduino with soil moisture, DHT11, and light sensors. Data is sent to a mobile app or cloud dashboard for irrigation scheduling.",
      targetCustomers:
        "Small and medium farmers, agricultural cooperatives, polyhouse operators, agritech startups needing field data.",
      requiredSkills: ["Embedded C", "ESP32/Arduino programming", "Basic sensor interfacing", "MQTT or HTTP API", "Simple mobile or web dashboard"],
      difficulty: budget < 2000 ? "Intermediate" : "Beginner-friendly",
      practicalApplications:
        "Automated drip irrigation, greenhouse monitoring, soil health tracking, water conservation in drought-prone areas.",
    });
  }

  // Idea 2: PCB Design Service
  if (hasAny(skills + interests, ["pcb", "altium", "kicad", "eagle", "circuit", "layout", "schematic"])) {
    ideas.push({
      title: "Custom PCB Design Service",
      domain: "PCB Design",
      problem:
        "Student projects, hobbyists, and small startups need custom PCBs but cannot afford professional design agencies or lack in-house expertise.",
      solution:
        "Offer custom PCB schematic capture and layout design using KiCad (free) or Altium. Deliver Gerber files ready for fabrication, plus assembly guidance.",
      targetCustomers:
        "Engineering students, makers, hardware startups, robotics clubs, small electronics businesses.",
      requiredSkills: ["Schematic design", "PCB layout (KiCad/Altium)", "Component selection", "Design for manufacturability (DFM) basics"],
      difficulty: "Intermediate",
      practicalApplications:
        "Custom sensor boards, motor driver boards, IoT gateway boards, Arduino shields, educational trainer boards.",
    });
  }

  // Idea 3: Wearable Health Monitor
  if (hasAny(skills + interests, ["health", "wearable", "pulse", "heart", "medical", "body", "fitness"])) {
    ideas.push({
      title: "Wearable Health Monitoring Band",
      domain: "Embedded Systems",
      problem:
        "Rural and elderly populations lack affordable continuous health monitoring for vital signs like heart rate, temperature, and SpO2.",
      solution:
        "Design a wearable band using ESP32 with MAX30102 (pulse oximeter), DS18B20 (temperature), and a small OLED display. Alert caregivers via SMS/Wi-Fi when readings are abnormal.",
      targetCustomers:
        "Elderly care homes, rural health centers, fitness enthusiasts, parents monitoring children's health.",
      requiredSkills: ["Embedded C", "Sensor interfacing (I2C/SPI)", "Wi-Fi connectivity", "Basic PCB prototyping", "Alert/notification system"],
      difficulty: "Advanced",
      practicalApplications:
        "Remote patient monitoring, elderly fall detection, fitness tracking, post-surgery recovery monitoring.",
    });
  }

  // Idea 4: Home Automation System
  if (hasAny(skills + interests, ["home", "automation", "smart", "relay", "bluetooth", "wifi", "iot"])) {
    ideas.push({
      title: "Affordable Home Automation Kit",
      domain: "IoT",
      problem:
        "Existing home automation systems are expensive and require professional installation, putting them out of reach for budget-conscious households.",
      solution:
        "Create a modular DIY home automation kit using ESP8266/ESP32 + relay modules. Control lights, fans, and appliances via a simple mobile app over Wi-Fi or Bluetooth.",
      targetCustomers:
        "Budget-conscious homeowners, renters, students in hostels, small apartments, elderly needing remote appliance control.",
      requiredSkills: ["Embedded C", "ESP32 programming", "Relay control circuits", "Basic mobile app (MIT App Inventor or Flutter)", "Wi-Fi/Bluetooth communication"],
      difficulty: "Beginner-friendly",
      practicalApplications:
        "Smart lighting, fan control, appliance scheduling, energy monitoring, security light automation.",
    });
  }

  // Idea 5: Robotics Education Kit
  if (hasAny(skills + interests, ["robot", "motor", "obstacle", "line follower", "dc motor", "servo", "automation"])) {
    ideas.push({
      title: "Robotics Learning Kit for Schools",
      domain: "Robotics",
      problem:
        "Schools want to teach robotics and STEM but commercial kits are expensive and often not aligned with Indian curriculum needs.",
      solution:
        "Build an affordable robotics kit with an Arduino-compatible board, motor driver, sensors (ultrasonic, IR), and chassis. Include structured lesson plans in English/regional languages.",
      targetCustomers:
        "Schools (classes 6-12), STEM coaching centers, robotics training institutes, parents of tech-curious children.",
      requiredSkills: ["Arduino programming", "Motor control (L298N)", "Sensor integration", "Basic mechanical assembly", "Curriculum/lesson design"],
      difficulty: "Intermediate",
      practicalApplications:
        "Line follower robots, obstacle avoidance, pick-and-place bots, classroom STEM demonstrations, science fair projects.",
    });
  }

  // Idea 6: VLSI Verification IP / FPGA Module
  if (hasAny(skills + interests, ["vlsi", "verilog", "vhdl", "fpga", "asic", "rtl", "verification", "systemverilog"])) {
    ideas.push({
      title: "Reusable Verification IP Module",
      domain: "VLSI",
      problem:
        "Small design teams and startups need verification IP for standard protocols (UART, SPI, I2C) but commercial VIPs are expensive.",
      solution:
        "Develop reusable SystemVerilog/UVM verification IP for common communication protocols. Package with testbenches, coverage, and documentation for open-source or paid distribution.",
      targetCustomers:
        "Semiconductor startups, FPGA design teams, VLSI training institutes, university research labs.",
      requiredSkills: ["SystemVerilog", "UVM methodology", "Protocol knowledge (UART/SPI/I2C)", "Functional coverage", "Testbench design"],
      difficulty: "Advanced",
      practicalApplications:
        "ASIC/FPGA verification, protocol compliance testing, training labs, open-source VIP contributions.",
    });
  }

  // Idea 7: RF/Communication Signal Detector
  if (hasAny(skills + interests, ["rf", "wireless", "antenna", "communication", "signal", "frequency", "sdr"])) {
    ideas.push({
      title: "Low-Cost RF Signal Strength Mapper",
      domain: "Communication Systems",
      problem:
        "Installing wireless networks (Wi-Fi, LoRa, cellular) requires signal strength mapping, but commercial RF survey tools are costly.",
      solution:
        "Build a portable RF signal strength mapper using ESP32 + RSSI measurement + GPS module. Log signal data to SD card or cloud for heatmap generation.",
      targetCustomers:
        "Network installers, IoT deployment teams, WISP operators, building managers optimizing Wi-Fi coverage.",
      requiredSkills: ["RF basics", "ESP32 programming", "GPS interfacing (NMEA)", "Data logging", "Basic data visualization"],
      difficulty: "Intermediate",
      practicalApplications:
        "Wi-Fi coverage mapping, LoRa network planning, cellular signal survey, smart building RF planning.",
    });
  }

  // Idea 8: AI-Powered Electronics Fault Detector
  if (hasAny(skills + interests, ["ai", "machine learning", "ml", "fault", "detect", "classification", "python"])) {
    ideas.push({
      title: "AI-Based PCB Fault Detection Tool",
      domain: "AI in Electronics",
      problem:
        "Electronics manufacturing and repair rely on manual visual inspection of PCBs, which is slow and error-prone.",
      solution:
        "Train a lightweight image classification model (TensorFlow Lite / Edge Impulse) to detect common PCB faults: cold solder joints, missing components, bridges. Deploy on a Raspberry Pi with camera.",
      targetCustomers:
        "PCB assembly houses, electronics repair shops, makers, quality control labs, hardware startups.",
      requiredSkills: ["Python", "Basic ML (image classification)", "Raspberry Pi + camera setup", "TensorFlow Lite / Edge Impulse", "PCB inspection basics"],
      difficulty: "Advanced",
      practicalApplications:
        "Automated QC for small-batch PCB assembly, repair diagnostics, training data collection for larger ML systems.",
    });
  }

  // If no specific matches, give 3 default ideas based on budget
  if (ideas.length === 0) {
    ideas.push({
      title: "Environmental Monitoring Station",
      domain: "IoT",
      problem:
        "Urban areas lack granular air quality and noise pollution data. Citizens and local bodies need affordable monitoring at the neighborhood level.",
      solution:
        "Build an ESP32-based station with MQ135 (air quality), sound sensor, and DHT11. Upload data to a public dashboard for real-time pollution mapping.",
      targetCustomers: "Citizen science groups, RWAs, environmental NGOs, smart city projects, schools.",
      requiredSkills: ["Embedded C", "ESP32 programming", "Sensor interfacing", "Cloud dashboard basics"],
      difficulty: "Beginner-friendly",
      practicalApplications: "Air quality monitoring, noise mapping, weather stations, school environmental projects.",
    });

    if (budget >= 3000) {
      ideas.push({
        title: "Smart Energy Meter",
        domain: "Embedded Systems",
        problem: "Households cannot track real-time electricity consumption, leading to wastage and high bills.",
        solution: "Design a non-invasive current sensor (SCT-013) + ESP32 energy monitor that reports daily consumption to a mobile dashboard with alerts for abnormal usage.",
        targetCustomers: "Households, small shops, hostels, energy-conscious consumers, solar panel owners.",
        requiredSkills: ["Embedded C", "Current sensor interfacing", "Calibration", "Wi-Fi data upload", "Basic dashboard"],
        difficulty: "Intermediate",
        practicalApplications: "Home energy monitoring, solar production tracking, shop power auditing, demand-side management.",
      });
    }

    ideas.push({
      title: "Electronics Repair & Customization Service",
      domain: "Electronics",
      problem: "Local repair shops lack skilled technicians for modern electronics. Students with ECE skills can fill this gap.",
      solution: "Offer PCB-level repair, component replacement, firmware flashing, and custom modifications for electronics devices in your locality.",
      targetCustomers: "Local repair shops, students, small businesses, hobbyists with broken devices.",
      requiredSkills: ["Soldering (through-hole and SMD)", "Multimeter and oscilloscope usage", "Circuit troubleshooting", "Basic component identification"],
      difficulty: "Beginner-friendly",
      practicalApplications: "Phone/laptop repair, appliance circuit repair, custom electronics modifications, hobby project assembly.",
    });
  }

  // Return top 3-4 ideas, prioritized by experience level
  if (experience.includes("beginner")) {
    ideas.sort((a, b) => (a.difficulty === "Beginner-friendly" ? -1 : 1));
  } else if (experience.includes("advanced")) {
    ideas.sort((a, b) => (a.difficulty === "Advanced" ? -1 : 1));
  }

  return ideas.slice(0, 4);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let body: MentorRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { qualification, year, skills, interests, experience, budget } = body;

  if (!qualification || !year) {
    return new Response(JSON.stringify({ error: "Qualification and year are required" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ECE-only validation
  const qualLower = qualification.toLowerCase();
  if (!qualLower.includes("ece") && !qualLower.includes("electronics")) {
    return new Response(
      JSON.stringify({
        success: false,
        ideas: [],
        disclaimer: "COREpreneur is exclusively for ECE (Electronics and Communication Engineering) students.",
        error: "This feature is for ECE students only.",
      } satisfies MentorResponse),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const ideas = generateIdeas({ qualification, year, skills, interests, experience, budget });

  const result: MentorResponse = {
    success: true,
    ideas,
    disclaimer:
      "These startup ideas are generated by COREpreneur's AI mentor based on your profile. They are suggestions to explore, not guaranteed business opportunities. Market validation, cost research, and customer interviews are essential before investing time or money. Cost estimates are indicative — verify current prices with suppliers.",
  };

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
