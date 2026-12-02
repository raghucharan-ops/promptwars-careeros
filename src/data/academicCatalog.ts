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
  'B.Tech 1st Year',
  'B.Tech 2nd Year',
  'B.Tech 3rd Year',
  'B.Tech 4th Year (Placement & Final Capstone)',
];

/** Supported B.Tech engineering branches. */
export const BTECH_BRANCHES = [
  'Computer Science & Engineering (CSE / AI & DS)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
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
] as const;

/** Returns valid branch/stream choices for the specified student stage. */
export function getBranchOptionsForStage(stage: StudentStage): string[] {
  if (stage === 'Class 10 (Stream & Career Discovery)') {
    return [...CLASS_10_BRANCHES];
  }
  if (stage === 'Class 11–12 / Intermediate (MPC / BiPC / MEC)') {
    return [...CLASS_12_BRANCHES];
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

/** Returns true for B.Tech 3rd and 4th year students preparing for internships or placements. */
export function isSeniorBTechStage(stage: StudentStage): boolean {
  return (
    stage === 'B.Tech 3rd Year' ||
    stage === 'B.Tech 4th Year (Placement & Final Capstone)'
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
    return [
      'Calculus & Coordinate Geometry',
      'Mechanics & Electromagnetism',
      'Organic & Physical Chemistry',
      'Python Intro',
      'C / C++ Basics',
      'Problem Solving',
    ];
  }

  if (b.includes('ece') || b.includes('electronics & communication')) {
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

  if (b.includes('mechanical') || b.includes('(me)')) {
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

  if (b.includes('ece')) {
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

  if (b.includes('mechanical') || b.includes('(me)')) {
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

