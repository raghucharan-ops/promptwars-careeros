/**
 * Academic stage, stream, subject, and interest mappings from Class 10
 * through 4th-Year B.Tech engineering branches.
 *
 * @module data/academicCatalog
 */
import { StudentStage } from '../types/careeros';

/** Ordered list of supported student academic stages. */
export const STAGE_OPTIONS: StudentStage[] = [
  'Class 10 (Stream & Career Discovery)',
  'Class 11–12 / Intermediate (MPC / BiPC / MEC)',
  'Diploma / Polytechnic',
  'B.Tech 1st Year',
  'B.Tech 2nd Year',
  'B.Tech 3rd Year',
  'B.Tech 4th Year (Placement & Final Capstone)',
  'Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)',
  'Postgraduate (M.Tech / MCA / MBA / M.Sc.)',
  'Skill / Career Switcher / Non-Traditional',
];

/** Supported B.Tech / B.E. engineering branches (plus custom option support). */
export const BTECH_BRANCHES = [
  'Computer Science & Engineering (CSE / AI & DS)',
  'Artificial Intelligence, ML & Data Science (AI/ML/DS)',
  'Information Technology (IT)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Chemical Engineering (ChE)',
  'Biotechnology & Biomedical Engineering (BT/BM)',
  'Aerospace & Interdisciplinary Engineering',
] as const;

/** Branch option for Class 10 students. */
export const CLASS_10_BRANCHES = [
  'General / Foundation (Math, Science, Computers, Social)',
] as const;

/** Stream options for Class 11–12 / Intermediate students. */
export const CLASS_12_BRANCHES = [
  'MPC (Math, Physics, Chemistry)',
  'BiPC (Biology, Physics, Chemistry)',
  'MEC / Commerce',
  'Arts, Humanities & Social Sciences',
  'Vocational / ITI / Applied Tech',
] as const;

/** Branch options for Diploma / Polytechnic learners. */
export const DIPLOMA_BRANCHES = [
  'Diploma in Computer Engineering / IT',
  'Diploma in Electronics & Communication (ECE)',
  'Diploma in Electrical Engineering (EEE)',
  'Diploma in Mechanical / Automobile Engineering',
  'Diploma in Civil Engineering',
] as const;

/** Degree specializations for Undergraduate non-B.Tech tracks. */
export const UNDERGRAD_BRANCHES = [
  'BCA / B.Sc. Computer Science & IT',
  'B.Sc. Mathematics, Physics & Data Sciences',
  'B.Sc. Biotechnology, Life Sciences & Chemistry',
  'B.Com / BBA Finance & Business Analytics',
  'BA Economics, Psychology, Design & Liberal Arts',
] as const;

/** Degree specializations for Postgraduate learners. */
export const POSTGRAD_BRANCHES = [
  'M.Tech / M.S. Engineering & Research',
  'MCA / M.Sc. Computer Science & AI',
  'MBA / PGDM Product, Analytics & Management',
  'M.Sc. Biotechnology, Sciences & Quantitative Studies',
] as const;

/** Tracks for non-traditional learners and career switchers. */
export const CAREER_SWITCHER_TRACKS = [
  'Self-Taught Software, Web & AI Builder',
  'Data, Cloud & Technical Operations Track',
  'Core Engineering / CAD / Hardware Technician',
  'Product, Growth, FinTech & Digital Business',
] as const;

/** Year / semester detail options shown in intake and profile editor. */
export const YEAR_SEMESTER_OPTIONS = [
  'Board / Foundation Year',
  'Year 1 / Sem 1–2',
  'Year 2 / Sem 3–4',
  'Year 3 / Sem 5–6',
  'Year 4 / Final Sem',
  'Postgrad / Graduate / Self-Paced',
] as const;

/** Budget / resource constraints captured during universal profile intake. */
export const BUDGET_OPTIONS = [
  'Free & Open-Source Resources Only',
  'Low Budget (< ₹2,500 for certs/kits)',
  'Moderate (Lab kits / paid prep OK)',
  'Flexible / Institution Sponsored',
] as const;

/** Target work or study location/mode preferences. */
export const TARGET_MODE_OPTIONS = [
  'Flexible / Hybrid (Open to Remote & Onsite)',
  'Remote-First / Online Opportunities',
  'Campus Placements / In-City Onsite',
  'Relocation Ready (Metro Hubs / National)',
] as const;

/** Target career milestone timeline options. */
export const TIMELINE_OPTIONS = [
  'Next 3 Months (Quick Wins & Sprints)',
  '6–12 Months (Internships / Stream Clarity)',
  '1–2+ Years (Placements / Higher Studies)',
] as const;

/** Returns valid branch/stream choices for the specified student stage. */
export function getBranchOptionsForStage(stage: StudentStage): string[] {
  if (stage === 'Class 10 (Stream & Career Discovery)') {
    return [...CLASS_10_BRANCHES];
  }
  if (stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    return [...CLASS_12_BRANCHES];
  }
  if (stage === 'Diploma / Polytechnic') {
    return [...DIPLOMA_BRANCHES];
  }
  if (stage === 'Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)') {
    return [...UNDERGRAD_BRANCHES];
  }
  if (stage === 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)') {
    return [...POSTGRAD_BRANCHES];
  }
  if (stage === 'Skill / Career Switcher / Non-Traditional') {
    return [...CAREER_SWITCHER_TRACKS];
  }
  return [...BTECH_BRANCHES];
}

/** Returns true if the student is in Class 10 or Class 11–12 Intermediate. */
export function isSchoolStage(stage: StudentStage): boolean {
  return (
    stage === 'Class 10 (Stream & Career Discovery)' ||
    stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)'
  );
}

/** Returns true for senior B.Tech or Postgraduate learners preparing for placements/roles. */
export function isSeniorBTechStage(stage: StudentStage): boolean {
  return (
    stage === 'B.Tech 3rd Year' ||
    stage === 'B.Tech 4th Year (Placement & Final Capstone)' ||
    stage === 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)'
  );
}

/** Normalizes legacy persisted stage strings to the closest supported `StudentStage`. */
export function normalizeLegacyStage(raw: string): StudentStage {
  if ((STAGE_OPTIONS as readonly string[]).includes(raw)) {
    return raw as StudentStage;
  }
  const low = raw.toLowerCase();
  if (low.includes('10')) return 'Class 10 (Stream & Career Discovery)';
  if (low.includes('11') || low.includes('12') || low.includes('inter')) {
    return 'Class 11–12 / Intermediate (MPC / BiPC / MEC)';
  }
  if (low.includes('diploma') || low.includes('polytechnic')) return 'Diploma / Polytechnic';
  if (low.includes('undergrad') || low.includes('b.sc') || low.includes('bca') || low.includes('b.com') || low.includes('bba')) {
    return 'Undergraduate (B.Sc. / B.Com / BBA / BA / BCA)';
  }
  if (low.includes('postgrad') || low.includes('m.tech') || low.includes('mca') || low.includes('mba')) {
    return 'Postgraduate (M.Tech / MCA / MBA / M.Sc.)';
  }
  if (low.includes('switch') || low.includes('non-trad')) {
    return 'Skill / Career Switcher / Non-Traditional';
  }
  if (low.includes('2nd')) return 'B.Tech 2nd Year';
  if (low.includes('3rd')) return 'B.Tech 3rd Year';
  if (low.includes('4th') || low.includes('final')) {
    return 'B.Tech 4th Year (Placement & Final Capstone)';
  }
  return 'B.Tech 1st Year';
}

/** Returns curated starter subjects and core skills tailored to the student's stage and branch. */
export function getSubjectsForStageAndBranch(
  stage: StudentStage,
  branch: string,
): string[] {
  const b = branch.toLowerCase();

  if (stage === 'Class 10 (Stream & Career Discovery)') {
    return [
      'Algebra & Geometry',
      'Physics & Motion',
      'Biology & Life Sciences',
      'Python / Coding Basics',
      'HTML & CSS',
      'Logical Reasoning',
      'Communication & Writing',
    ];
  }

  if (stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    if (b.includes('bipc')) {
      return [
        'Cell Biology & Genetics',
        'Human Physiology',
        'Organic Chemistry',
        'Physics Fundamentals',
        'Biostatistics Basics',
        'Lab Documentation',
      ];
    }
    if (b.includes('mec') || b.includes('commerce')) {
      return [
        'Accountancy & Balance Sheets',
        'Micro & Macro Economics',
        'Business Mathematics',
        'Excel & Spreadsheets',
        'SQL / Data Basics',
        'Financial Literacy',
      ];
    }
    if (b.includes('arts') || b.includes('humanities')) {
      return [
        'Economics & Public Policy',
        'Communication & Writing',
        'Logical Reasoning',
        'Excel & Spreadsheets',
        'HTML & CSS',
        'Research & Case Analysis',
      ];
    }
    if (b.includes('vocational') || b.includes('iti')) {
      return [
        'Applied Workshop & CAD',
        'Basic Electronics & Wiring',
        'Python Intro',
        'Excel & Spreadsheets',
        'Git Basics',
      ];
    }
    return [
      'Calculus & Coordinate Geometry',
      'Mechanics & Electromagnetism',
      'Organic & Physical Chemistry',
      'Python Intro',
      'C / C++ Basics',
      'Problem Solving',
    ];
  }

  if (b.includes('biotech') || b.includes('biomedical') || b.includes('life science')) {
    return [
      'Cell Biology & Genetics',
      'Biostatistics Basics',
      'Python Intro',
      'Pandas / NumPy',
      'Lab Documentation',
      'SQL / Data Basics',
    ];
  }

  if (b.includes('chemical')) {
    return [
      'Thermodynamics',
      'Fluid Mechanics',
      'Organic & Physical Chemistry',
      'MATLAB / Simulink',
      'Python Intro',
      'Process Control Basics',
    ];
  }

  if (b.includes('commerce') || b.includes('bba') || b.includes('mba') || b.includes('finance') || b.includes('business') || b.includes('arts')) {
    return [
      'Accountancy & Balance Sheets',
      'Micro & Macro Economics',
      'Excel & Spreadsheets',
      'SQL',
      'Python Intro',
      'Communication & Writing',
    ];
  }

  if (b.includes('ece') || b.includes('electronics')) {
    return [
      'C / C++ Basics',
      'Digital Electronics',
      'Signals & Systems',
      'Embedded C',
      'Microcontrollers (Arduino/ESP32)',
      'Verilog / HDL',
      'VLSI Basics',
      'PCB Design (KiCad)',
      'MATLAB / Simulink',
      'Python Intro',
      'Git Basics',
    ];
  }

  if (b.includes('eee') || b.includes('electrical')) {
    return [
      'Circuit Theory',
      'Electrical Machines',
      'Power Systems',
      'Power Electronics',
      'Control Systems',
      'Embedded C',
      'MATLAB / Simulink',
      'PLC & SCADA Basics',
      'Python Intro',
      'AutoCAD Electrical',
    ];
  }

  if (b.includes('mechanical') || b.includes('(me)') || b.includes('automobile') || b.includes('aerospace')) {
    return [
      'Engineering Mechanics',
      'Thermodynamics',
      'Fluid Mechanics',
      'Strength of Materials',
      'SolidWorks / CAD',
      'AutoCAD Mechanical',
      'MATLAB / Simulink',
      'Manufacturing Processes',
      'FEA / ANSYS Basics',
      'Arduino / Mechatronics Basics',
    ];
  }

  if (b.includes('civil') || b.includes('(ce)')) {
    return [
      'Engineering Mechanics',
      'Surveying & GIS',
      'Structural Analysis',
      'AutoCAD Civil',
      'Revit / BIM Basics',
      'STAAD.Pro / ETABS',
      'Concrete Technology',
      'Geotechnical Engineering',
      'Hydraulics & Water Resources',
      'Excel Estimation & BOQ',
    ];
  }

  // Default: CSE / AI & DS
  return [
    'C / C++ Basics',
    'Python Intro',
    'DSA (Data Structures)',
    'DBMS & SQL',
    'Operating Systems (OS)',
    'HTML & CSS',
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js / Express',
    'Git Basics',
    'Docker Basics',
    'Pandas / NumPy',
  ];
}

/** Returns branch-specific interest areas for profile selection and recommendations. */
export function getInterestsForStageAndBranch(
  stage: StudentStage,
  branch: string,
): string[] {
  const b = branch.toLowerCase();

  if (stage === 'Class 10 (Stream & Career Discovery)') {
    return [
      'Coding & Building Apps',
      'Math & Logic Puzzles',
      'Biology & Medicine',
      'Electronics & Robotics',
      'Business, Finance & Economics',
      'Design & Creative Media',
    ];
  }

  if (stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    if (b.includes('bipc')) {
      return [
        'Medicine & Healthcare',
        'Biotech & Genetics',
        'Bioinformatics & Data',
        'Clinical & Lab Research',
        'Public Health',
      ];
    }
    if (b.includes('mec') || b.includes('commerce')) {
      return [
        'FinTech & Banking',
        'Business & Data Analytics',
        'Product & Startups',
        'Finance & Investing',
        'Economics & Policy',
      ];
    }
    return [
      'Software & AI Apps',
      'Core Engineering & Robotics',
      'Math & Data Science',
      'Hardware & Electronics',
      'Competitive Coding',
    ];
  }

  if (b.includes('biotech') || b.includes('biomedical') || b.includes('life science')) {
    return [
      'Biotech & Genetics',
      'Bioinformatics & Data',
      'Clinical & Lab Research',
      'Medical Devices & Healthcare',
      'Python & Data Analysis',
    ];
  }

  if (b.includes('commerce') || b.includes('bba') || b.includes('mba') || b.includes('finance') || b.includes('business') || b.includes('arts')) {
    return [
      'Product & Startups',
      'Business & Data Analytics',
      'FinTech & Banking',
      'UX, Research & Content',
      'Policy, Economics & Strategy',
    ];
  }

  if (b.includes('ece') || b.includes('electronics')) {
    return [
      'Embedded Systems & IoT',
      'VLSI & Chip Design',
      'Robotics & Drones',
      'Signal Processing & Edge AI',
      'PCB & Hardware Prototyping',
      'Firmware & Systems C',
    ];
  }

  if (b.includes('eee')) {
    return [
      'Electric Vehicles (EV) & BMS',
      'Power Electronics & Drives',
      'Solar & Smart Grids',
      'Industrial Automation & PLC',
      'Control Systems',
      'Embedded Hardware',
    ];
  }

  if (b.includes('mechanical') || b.includes('(me)') || b.includes('automobile') || b.includes('aerospace')) {
    return [
      'CAD & 3D Product Design',
      'Robotics & Mechatronics',
      'EV & Thermal Systems',
      'FEA & Structural Simulation',
      'Automotive & Aerospace',
      'Manufacturing & 3D Printing',
    ];
  }

  if (b.includes('civil') || b.includes('(ce)')) {
    return [
      'Structural Design & Skyscrapers',
      'BIM (Revit & Digital Twins)',
      'Infrastructure & Project Planning',
      'Smart Cities & GIS Mapping',
      'Sustainable & Green Buildings',
      'Water & Geotechnical Engineering',
    ];
  }

  // CSE / AI & DS
  return [
    'Web Apps & Product UI',
    'AI / LLMs',
    'Backend Systems',
    'Data Science & ML',
    'Developer Tools',
    'Cloud & DevOps',
    'Cybersecurity',
    'Open Source',
  ];
}

