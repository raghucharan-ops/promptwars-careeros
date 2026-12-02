/**
 * Curated study resource lookup tables and interactive 3-question Skill Readiness
 * Tests covering programming, hardware/core engineering, school math, and commerce.
 *
 * @module data/skillTestsCatalog
 */
import { SkillTest, StudyResource } from '../types/careeros';

/** Study resource bundles indexed by skill tag for Sprint & Proof Studio tasks. */
export const SKILL_RESOURCES_BY_TAG: Record<string, StudyResource[]> = {
  JavaScript: [
    {
      id: 'res-js-1',
      title: 'JavaScript Guide — Async & Promises',
      provider: 'MDN Web Docs',
      kind: 'Official Docs',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises',
      summary: 'Clear official walkthrough of Promises, async/await, and fetch error handling.',
    },
    {
      id: 'res-js-2',
      title: 'JavaScript30 — Vanilla JS Mini Builds',
      provider: 'Wes Bos',
      kind: 'Interactive Lab',
      estimatedMinutes: 45,
      difficulty: 'Beginner',
      url: 'https://javascript30.com/',
      summary: 'Hands-on browser DOM exercises with zero frameworks so core JS clicks fast.',
    },
    {
      id: 'res-js-3',
      title: 'The Modern JavaScript Tutorial',
      provider: 'javascript.info',
      kind: 'Reference Guide',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://javascript.info/',
      summary: 'Bite-sized interactive explanations for arrays, objects, and ES6 syntax.',
    },
  ],
  'Git Basics': [
    {
      id: 'res-git-1',
      title: 'Learn Git Branching (Visual Sandbox)',
      provider: 'LearnGitBranching',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://learngitbranching.js.org/',
      summary: 'Interactive visual game that teaches branches, merges, and pull requests.',
    },
    {
      id: 'res-git-2',
      title: 'GitHub Hello World & PR Flow',
      provider: 'GitHub Docs',
      kind: 'Official Docs',
      estimatedMinutes: 20,
      difficulty: 'Beginner',
      url: 'https://docs.github.com/en/get-started/start-your-journey/hello-world',
      summary: 'Step-by-step guide to creating a repo, branching, and opening your first PR.',
    },
  ],
  TypeScript: [
    {
      id: 'res-ts-1',
      title: 'TypeScript for JS Programmers',
      provider: 'TypeScript Official Docs',
      kind: 'Official Docs',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html',
      summary: 'Fast intro to interfaces, unions, and catching bugs before your code runs.',
    },
    {
      id: 'res-ts-2',
      title: 'Beginners TypeScript Interactive Track',
      provider: 'Total TypeScript',
      kind: 'Practice Track',
      estimatedMinutes: 50,
      difficulty: 'Beginner',
      url: 'https://www.totaltypescript.com/tutorials/beginners-typescript',
      summary: 'Practical exercises solving real-world TypeScript errors in browser.',
    },
  ],
  React: [
    {
      id: 'res-react-1',
      title: 'Describing the UI & Managing State',
      provider: 'React Official Docs',
      kind: 'Official Docs',
      estimatedMinutes: 40,
      difficulty: 'Beginner',
      url: 'https://react.dev/learn',
      summary: 'Interactive official lessons on props, useState, and clean component thinking.',
    },
    {
      id: 'res-react-2',
      title: 'Thinking in React — Step-by-Step Lab',
      provider: 'React.dev',
      kind: 'Interactive Lab',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://react.dev/learn/thinking-in-react',
      summary: 'Teaches how to break any mockup into clean, reusable React components.',
    },
  ],
  'Node.js / Express': [
    {
      id: 'res-node-1',
      title: 'Express Routing & REST Basics',
      provider: 'Express Official Docs',
      kind: 'Official Docs',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://expressjs.com/en/starter/basic-routing.html',
      summary: 'Clean reference for building GET/POST endpoints, status codes, and JSON replies.',
    },
    {
      id: 'res-node-2',
      title: 'Backend Developer Practice Roadmap',
      provider: 'roadmap.sh',
      kind: 'Reference Guide',
      estimatedMinutes: 25,
      difficulty: 'Intermediate',
      url: 'https://roadmap.sh/backend',
      summary: 'Visual map of HTTP, auth, caching, and API design essentials.',
    },
  ],
  SQL: [
    {
      id: 'res-sql-1',
      title: 'SQLBolt — Interactive SQL Lessons',
      provider: 'SQLBolt',
      kind: 'Interactive Lab',
      estimatedMinutes: 40,
      difficulty: 'Beginner',
      url: 'https://sqlbolt.com/',
      summary: 'Write real SELECT, JOIN, and GROUP BY queries directly in your browser.',
    },
    {
      id: 'res-sql-2',
      title: 'PostgreSQL Tutorial & Query Basics',
      provider: 'PostgreSQL Docs',
      kind: 'Official Docs',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.postgresql.org/docs/current/tutorial-sql.html',
      summary: 'Concise official reference for tables, keys, and clean relational queries.',
    },
  ],
  'Python Intro': [
    {
      id: 'res-py-1',
      title: 'The Python Tutorial (Data Structures & Functions)',
      provider: 'Python.org',
      kind: 'Official Docs',
      estimatedMinutes: 40,
      difficulty: 'Beginner',
      url: 'https://docs.python.org/3/tutorial/',
      summary: 'Authoritative walkthrough of lists, dictionaries, loops, and modules.',
    },
    {
      id: 'res-py-2',
      title: 'Gemini API Quickstart & Structured JSON',
      provider: 'Google AI for Developers',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://ai.google.dev/gemini-api/docs/structured-output',
      summary: 'Learn how to request reliable JSON outputs from Gemini models in Python or JS.',
    },
  ],
  'Data Structures': [
    {
      id: 'res-dsa-1',
      title: 'NeetCode Roadmap — Core Patterns',
      provider: 'NeetCode',
      kind: 'Practice Track',
      estimatedMinutes: 50,
      difficulty: 'Beginner',
      url: 'https://neetcode.io/roadmap',
      summary: 'Structured sequence starting with Arrays, Hashing, Two Pointers, and Stacks.',
    },
    {
      id: 'res-dsa-2',
      title: 'VisuAlgo — Visual Algorithm Animations',
      provider: 'VisuAlgo',
      kind: 'Interactive Lab',
      estimatedMinutes: 25,
      difficulty: 'Beginner',
      url: 'https://visualgo.net/en',
      summary: 'Step-by-step animations of sorting, trees, hash tables, and graph traversal.',
    },
  ],
  'Linux & CLI': [
    {
      id: 'res-linux-1',
      title: 'The Linux Command Line Basics',
      provider: 'Ubuntu Tutorials',
      kind: 'Interactive Lab',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://ubuntu.com/tutorials/command-line-for-beginners',
      summary: 'Learn file navigation, permissions, pipes, and process checks safely.',
    },
    {
      id: 'res-linux-2',
      title: 'OverTheWire Bandit (CLI Practice Game)',
      provider: 'OverTheWire',
      kind: 'Practice Track',
      estimatedMinutes: 45,
      difficulty: 'Beginner',
      url: 'https://overthewire.org/wargames/bandit/',
      summary: 'Fun puzzle levels that build real terminal confidence step by step.',
    },
  ],
  'Docker Basics': [
    {
      id: 'res-docker-1',
      title: 'Docker Getting Started Workshop',
      provider: 'Docker Official Docs',
      kind: 'Official Docs',
      estimatedMinutes: 40,
      difficulty: 'Beginner',
      url: 'https://docs.docker.com/get-started/',
      summary: 'Build your first container image, expose ports, and run Docker Compose.',
    },
    {
      id: 'res-docker-2',
      title: 'Play with Docker Classroom',
      provider: 'Docker Labs',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://training.play-with-docker.com/',
      summary: 'Browser-based container labs without needing local setup.',
    },
  ],
  'Pandas / NumPy': [
    {
      id: 'res-pd-1',
      title: '10 Minutes to Pandas',
      provider: 'Pandas Official Docs',
      kind: 'Official Docs',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://pandas.pydata.org/docs/user_guide/10min.html',
      summary: 'Quick tour of DataFrames, filtering, missing values, and group-by summaries.',
    },
    {
      id: 'res-pd-2',
      title: 'Kaggle Pandas Micro-Course',
      provider: 'Kaggle Learn',
      kind: 'Practice Track',
      estimatedMinutes: 45,
      difficulty: 'Beginner',
      url: 'https://www.kaggle.com/learn/pandas',
      summary: 'Short notebook exercises with automatic checking on real datasets.',
    },
  ],
  'Embedded C': [
    {
      id: 'res-emb-1',
      title: 'Wokwi Browser Microcontroller Simulator',
      provider: 'Wokwi',
      kind: 'Interactive Lab',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://wokwi.com/',
      summary: 'Simulate ESP32, Arduino, sensors, and serial UART directly in your browser.',
    },
    {
      id: 'res-emb-2',
      title: 'NPTEL / Embedded Systems Reference',
      provider: 'Embedded Artistry',
      kind: 'Reference Guide',
      estimatedMinutes: 30,
      difficulty: 'Intermediate',
      url: 'https://embeddedartistry.com/beginners/',
      summary: 'Clean intro to volatile registers, interrupts, and C memory safety on hardware.',
    },
  ],
  'Digital Electronics': [
    {
      id: 'res-dig-1',
      title: 'CircuitVerse — Digital Logic Simulator',
      provider: 'CircuitVerse',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://circuitverse.org/',
      summary: 'Build and test gates, flip-flops, muxes, and counters live in browser.',
    },
    {
      id: 'res-dig-2',
      title: 'HDLBits — Digital Logic & Verilog Practice',
      provider: 'HDLBits',
      kind: 'Practice Track',
      estimatedMinutes: 45,
      difficulty: 'Beginner',
      url: 'https://hdlbits.01xz.net/wiki/Main_Page',
      summary: 'Step-by-step interactive digital hardware design problems with instant checking.',
    },
  ],
  'Verilog / HDL': [
    {
      id: 'res-vlg-1',
      title: 'HDLBits Verilog Interactive Problem Set',
      provider: 'HDLBits',
      kind: 'Practice Track',
      estimatedMinutes: 50,
      difficulty: 'Beginner',
      url: 'https://hdlbits.01xz.net/wiki/Main_Page',
      summary: 'Best free problem set for combinational blocks, FSMs, and testbench fluency.',
    },
    {
      id: 'res-vlg-2',
      title: 'EDA Playground Online Verilog Simulator',
      provider: 'EDA Playground',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.edaplayground.com/',
      summary: 'Run Verilog & SystemVerilog testbenches and view waveforms without local installs.',
    },
  ],
  'Circuit Theory': [
    {
      id: 'res-cir-1',
      title: 'Falstad Circuit Simulator (Live Waveforms)',
      provider: 'Falstad',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.falstad.com/circuit/',
      summary: 'Watch current flow, RLC resonance, and buck/boost switching waveforms live.',
    },
    {
      id: 'res-cir-2',
      title: 'All About Circuits — DC/AC Textbook',
      provider: 'All About Circuits',
      kind: 'Reference Guide',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://www.allaboutcircuits.com/textbook/',
      summary: 'Clear practical explanations of KVL, KCL, transformers, and power factor.',
    },
  ],
  'Power Electronics': [
    {
      id: 'res-pe-1',
      title: 'TI Power Stage Designer & Converter Guide',
      provider: 'Texas Instruments',
      kind: 'Official Docs',
      estimatedMinutes: 35,
      difficulty: 'Intermediate',
      url: 'https://www.ti.com/tool/POWERSTAGE-DESIGNER',
      summary: 'Official topology reference for Buck, Boost, and EV DC-DC converter sizing.',
    },
    {
      id: 'res-pe-2',
      title: 'Falstad Switching Converter Labs',
      provider: 'Falstad',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.falstad.com/circuit/e-buck.html',
      summary: 'Interactive buck/boost converter simulation showing inductor current ripple.',
    },
  ],
  'SolidWorks / CAD': [
    {
      id: 'res-cad-1',
      title: 'Onshape Free Browser CAD Learning Center',
      provider: 'Onshape',
      kind: 'Interactive Lab',
      estimatedMinutes: 45,
      difficulty: 'Beginner',
      url: 'https://learn.onshape.com/',
      summary: 'Practice parametric sketching, mates, and 3D assemblies in any browser.',
    },
    {
      id: 'res-cad-2',
      title: 'MIT Mechanical Design & GD&T Notes',
      provider: 'MIT OpenCourseWare',
      kind: 'Reference Guide',
      estimatedMinutes: 35,
      difficulty: 'Intermediate',
      url: 'https://ocw.mit.edu/',
      summary: 'Clear fundamentals for fits, tolerances, and manufacturable part geometry.',
    },
  ],
  'Engineering Mechanics': [
    {
      id: 'res-mech-1',
      title: 'Engineering Mechanics Statics & Strength Guide',
      provider: 'MIT OCW / Mechanics Map',
      kind: 'Reference Guide',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://mechanicsmap.psu.edu/',
      summary: 'Visual textbook with worked free-body diagrams, trusses, and bending moments.',
    },
    {
      id: 'res-mech-2',
      title: 'PhET Forces & Torque Interactive Lab',
      provider: 'PhET Colorado',
      kind: 'Interactive Lab',
      estimatedMinutes: 25,
      difficulty: 'Beginner',
      url: 'https://phet.colorado.edu/',
      summary: 'Intuitive interactive simulations for moments, equilibrium, and motion.',
    },
  ],
  'Structural Analysis': [
    {
      id: 'res-str-1',
      title: 'SkyCiv Free Beam & Truss Calculator',
      provider: 'SkyCiv',
      kind: 'Interactive Lab',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://skyciv.com/free-beam-calculator/',
      summary: 'Plot SFD, BMD, and support reactions to verify your hand calculations.',
    },
    {
      id: 'res-str-2',
      title: 'NPTEL Structural Analysis & IS-456 Reference',
      provider: 'NPTEL',
      kind: 'Reference Guide',
      estimatedMinutes: 40,
      difficulty: 'Intermediate',
      url: 'https://nptel.ac.in/',
      summary: 'Standard structural load transfer, moment distribution, and code checks.',
    },
  ],
  'AutoCAD Civil': [
    {
      id: 'res-ac-1',
      title: 'Autodesk Civil & AutoCAD Official Learning',
      provider: 'Autodesk',
      kind: 'Official Docs',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://www.autodesk.com/learn',
      summary: 'Clean tutorials for layers, dimension styles, centerline plans, and BIM intro.',
    },
    {
      id: 'res-ac-2',
      title: 'QGIS Official Training Manual',
      provider: 'QGIS Docs',
      kind: 'Interactive Lab',
      estimatedMinutes: 40,
      difficulty: 'Beginner',
      url: 'https://docs.qgis.org/latest/en/docs/training_manual/',
      summary: 'Free hands-on spatial mapping and urban contour analysis exercises.',
    },
  ],
  'Algebra & Geometry': [
    {
      id: 'res-alg-1',
      title: 'Khan Academy — Algebra, Geometry & Calculus',
      provider: 'Khan Academy',
      kind: 'Practice Track',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://www.khanacademy.org/math',
      summary: 'Step-by-step video lessons and instant practice problems with hints.',
    },
    {
      id: 'res-alg-2',
      title: 'Desmos Interactive Graphing Calculator',
      provider: 'Desmos',
      kind: 'Interactive Lab',
      estimatedMinutes: 20,
      difficulty: 'Beginner',
      url: 'https://www.desmos.com/calculator',
      summary: 'Visualize linear, quadratic, and trigonometric curves immediately.',
    },
  ],
  'Cell Biology & Genetics': [
    {
      id: 'res-bio-1',
      title: 'Khan Academy — Biology & Genetics',
      provider: 'Khan Academy',
      kind: 'Practice Track',
      estimatedMinutes: 35,
      difficulty: 'Beginner',
      url: 'https://www.khanacademy.org/science/biology',
      summary: 'Clear diagrams and practice quizzes on DNA, cell cycles, and physiology.',
    },
    {
      id: 'res-bio-2',
      title: 'NCBI Gene & Genetics Primer',
      provider: 'NCBI / NIH',
      kind: 'Official Docs',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.ncbi.nlm.nih.gov/gene/',
      summary: 'Explore real human genes, functions, and clinical summaries.',
    },
  ],
  'Accountancy & Balance Sheets': [
    {
      id: 'res-acc-1',
      title: 'Khan Academy — Finance & Accounting Basics',
      provider: 'Khan Academy',
      kind: 'Reference Guide',
      estimatedMinutes: 30,
      difficulty: 'Beginner',
      url: 'https://www.khanacademy.org/economics-finance-domain/core-finance',
      summary: 'Plain-English walkthroughs of balance sheets, cash flows, and interest.',
    },
    {
      id: 'res-acc-2',
      title: 'Google Sheets Functions & Pivot Practice',
      provider: 'Google Workspace Learning',
      kind: 'Official Docs',
      estimatedMinutes: 25,
      difficulty: 'Beginner',
      url: 'https://support.google.com/docs/topic/9054603',
      summary: 'Learn formulas, lookups, and clean charts for business analytics.',
    },
  ],
};

/** Resolves curated study resources matching a checklist item's skill tag or branch domain. */
export function getResourcesForSkillTag(skillTag: string): StudyResource[] {
  if (SKILL_RESOURCES_BY_TAG[skillTag]) {
    return SKILL_RESOURCES_BY_TAG[skillTag];
  }
  const n = skillTag.toLowerCase();
  const matchedKey = Object.keys(SKILL_RESOURCES_BY_TAG).find(
    (k) => k.toLowerCase().includes(n) || n.includes(k.toLowerCase()),
  );
  if (matchedKey) {
    return SKILL_RESOURCES_BY_TAG[matchedKey];
  }
  if (n.includes('vlsi')) return SKILL_RESOURCES_BY_TAG['Verilog / HDL'];
  if (n.includes('microcontroller') || n.includes('pcb') || n.includes('arduino')) {
    return SKILL_RESOURCES_BY_TAG['Embedded C'];
  }
  if (n.includes('signal') || n.includes('matlab')) return SKILL_RESOURCES_BY_TAG['Circuit Theory'];
  if (n.includes('control') || n.includes('electrical') || n.includes('plc') || n.includes('power')) {
    return SKILL_RESOURCES_BY_TAG['Circuit Theory'];
  }
  if (n.includes('thermo') || n.includes('fluid') || n.includes('fea') || n.includes('manufacturing') || n.includes('strength')) {
    return SKILL_RESOURCES_BY_TAG['SolidWorks / CAD'];
  }
  if (n.includes('revit') || n.includes('staad') || n.includes('concrete') || n.includes('geotech')) {
    return SKILL_RESOURCES_BY_TAG['Structural Analysis'];
  }
  if (n.includes('surveying') || n.includes('gis') || n.includes('hydraulics') || n.includes('boq')) {
    return SKILL_RESOURCES_BY_TAG['AutoCAD Civil'];
  }
  if (n.includes('calculus') || n.includes('physics') || n.includes('problem solving') || n.includes('logic')) {
    return SKILL_RESOURCES_BY_TAG['Algebra & Geometry'];
  }
  if (n.includes('physiology') || n.includes('organic') || n.includes('bio') || n.includes('lab')) {
    return SKILL_RESOURCES_BY_TAG['Cell Biology & Genetics'];
  }
  if (n.includes('econ') || n.includes('excel') || n.includes('financial') || n.includes('business')) {
    return SKILL_RESOURCES_BY_TAG['Accountancy & Balance Sheets'];
  }
  if (n.includes('dsa') || n.includes('algorithm')) return SKILL_RESOURCES_BY_TAG['Data Structures'];
  if (n.includes('dbms')) return SKILL_RESOURCES_BY_TAG['SQL'];
  if (n.includes('os') || n.includes('operating')) return SKILL_RESOURCES_BY_TAG['Linux & CLI'];
  return SKILL_RESOURCES_BY_TAG['Python Intro'];
}

/** Catalog of interactive 3-question Skill Readiness Tests across all supported branches. */
export const SKILL_TESTS_CATALOG: SkillTest[] = [
  {
    id: 'test-js',
    skillTag: 'JavaScript',
    title: 'JavaScript & Async APIs Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'js-q1',
        question: 'When using fetch() with async/await, what does response.json() return?',
        options: [
          'A synchronous plain string',
          'A Promise that resolves to the parsed JavaScript object',
          'An HTTP status code number',
        ],
        correctIndex: 1,
        explanation:
          'response.json() reads the response stream asynchronously and returns a Promise, so you need to await it.',
      },
      {
        id: 'js-q2',
        question: 'Which array method creates a new array containing only items that match a condition?',
        options: ['.forEach()', '.filter()', '.push()'],
        correctIndex: 1,
        explanation:
          '.filter() returns a new array of matching elements without mutating the original array.',
      },
      {
        id: 'js-q3',
        question: 'Why should you check response.ok after calling await fetch(url)?',
        options: [
          'fetch() does not throw on HTTP 404 or 500 error responses',
          'It automatically caches the response in localStorage',
          'It converts XML responses into JSON',
        ],
        correctIndex: 0,
        explanation:
          'fetch() only rejects on network failure—checking response.ok catches 4xx/5xx server errors cleanly.',
      },
    ],
  },
  {
    id: 'test-react-ts',
    skillTag: 'React',
    title: 'React State & TypeScript Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'rt-q1',
        question: 'Why is updating React state via setItems(prev => [...prev, newItem]) safer than setItems([...items, newItem])?',
        options: [
          'It reads the latest queued state and avoids stale closures',
          'It automatically saves state to a backend database',
          'It skips re-rendering the component',
        ],
        correctIndex: 0,
        explanation:
          'Functional state updates always receive the freshest state snapshot, preventing overwrites when updates run back-to-back.',
      },
      {
        id: 'rt-q2',
        question: 'In TypeScript, what is the main benefit of defining an interface for component props?',
        options: [
          'It makes CSS animations run at 120fps',
          'It catches missing or mistyped props before you even run the browser',
          'It removes the need for a build step',
        ],
        correctIndex: 1,
        explanation:
          'TypeScript validates prop names and value types at compile time, stopping common UI bugs early.',
      },
      {
        id: 'rt-q3',
        question: 'When rendering a list of cards with .map() in React, what should the key prop be?',
        options: [
          'A random Math.random() number on every render',
          'A stable, unique ID belonging to each item',
          'Always the string "card"',
        ],
        correctIndex: 1,
        explanation:
          'A stable unique key lets React match items accurately across updates without resetting child state.',
      },
    ],
  },
  {
    id: 'test-ts',
    skillTag: 'TypeScript',
    title: 'TypeScript Safety Essentials',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'ts-q1',
        question: 'What does a union type like "Ready" | "Stretch" | "Locked" prevent?',
        options: [
          'Accidental typos like "ready" or invalid status strings',
          'Network timeouts during API calls',
          'CSS layout overflow',
        ],
        correctIndex: 0,
        explanation:
          'String literal unions restrict a variable to exact allowed values, catching typos immediately in your editor.',
      },
      {
        id: 'ts-q2',
        question: 'Why is unknown preferred over any when parsing untrusted JSON?',
        options: [
          'unknown forces you to validate the shape before accessing properties',
          'unknown skips TypeScript type checking completely',
          'unknown automatically encrypts the JSON',
        ],
        correctIndex: 0,
        explanation:
          'any turns off type safety, while unknown requires safe type narrowing before reading fields.',
      },
      {
        id: 'ts-q3',
        question: 'What does tsc --noEmit do in a Vite + TypeScript project?',
        options: [
          'Deletes unused CSS files',
          'Checks all TypeScript types for errors without writing compiled JS files',
          'Starts the local dev server',
        ],
        correctIndex: 1,
        explanation:
          'tsc --noEmit runs full strict type checking so you catch bugs before Vite bundles your app.',
      },
    ],
  },
  {
    id: 'test-python',
    skillTag: 'Python Intro',
    title: 'Python & Structured AI Outputs',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'py-q1',
        question: 'Why should you request structured JSON from an LLM API when building an app feature?',
        options: [
          'So your frontend UI can parse fields reliably instead of guessing markdown text',
          'Because JSON responses cost zero tokens',
          'Because Python only supports JSON strings',
        ],
        correctIndex: 0,
        explanation:
          'Structured JSON lets your code read exact keys safely and validate outputs before showing them to users.',
      },
      {
        id: 'py-q2',
        question: 'What happens if you read missing_key = my_dict["score"] when "score" is not in my_dict?',
        options: [
          'Python raises a KeyError crash',
          'Python returns 0 automatically',
          'Python creates the key for you',
        ],
        correctIndex: 0,
        explanation:
          'Use my_dict.get("score", 0) when a key might be missing so your script handles edge cases without crashing.',
      },
      {
        id: 'py-q3',
        question: 'Why should every project use a virtual environment (venv) and requirements.txt?',
        options: [
          'To isolate package versions so your code runs cleanly on any teammate’s machine',
          'To make Python compile to C++',
          'To hide API keys inside git commits',
        ],
        correctIndex: 0,
        explanation:
          'Virtual environments isolate dependencies and avoid version conflicts across projects.',
      },
    ],
  },
  {
    id: 'test-sql',
    skillTag: 'SQL',
    title: 'SQL Queries & Data Modeling Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'sql-q1',
        question: 'Which SQL clause filters rows BEFORE grouping with GROUP BY?',
        options: ['HAVING', 'WHERE', 'ORDER BY'],
        correctIndex: 1,
        explanation:
          'WHERE filters individual rows first; HAVING filters groups after GROUP BY aggregation.',
      },
      {
        id: 'sql-q2',
        question: 'What is the main purpose of an index on a frequently queried column like user_id?',
        options: [
          'To speed up lookups without scanning every row in the table',
          'To compress image files stored in the database',
          'To delete duplicate tables automatically',
        ],
        correctIndex: 0,
        explanation:
          'Indexes let the database jump straight to matching rows instead of reading the entire table.',
      },
      {
        id: 'sql-q3',
        question: 'Why should user input NEVER be glued directly into a SQL string with + or f-strings?',
        options: [
          'It creates a SQL injection vulnerability where attackers can alter your query',
          'SQL does not support strings',
          'It makes the query run faster than allowed',
        ],
        correctIndex: 0,
        explanation:
          'Always use parameterized queries so user input is treated strictly as data, never executable SQL.',
      },
    ],
  },
  {
    id: 'test-git',
    skillTag: 'Git Basics',
    title: 'Git Workflow & Safety Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'git-q1',
        question: 'Why should node_modules/ and .env always be listed in .gitignore?',
        options: [
          'To keep the repo lean and never leak private API keys or heavy dependencies',
          'Because Git cannot store JavaScript files',
          'To make npm run build faster',
        ],
        correctIndex: 0,
        explanation:
          '.gitignore prevents secrets (.env) and huge generated folders (node_modules, dist) from entering commit history.',
      },
      {
        id: 'git-q2',
        question: 'What is the cleanest way to build a new feature on a team project?',
        options: [
          'Push directly to main with "fix" commit messages',
          'Create a feature branch, commit focused changes, and open a Pull Request',
          'Email zipped folders to teammates',
        ],
        correctIndex: 1,
        explanation:
          'Feature branches + PRs let teammates review changes and keep main stable.',
      },
      {
        id: 'git-q3',
        question: 'Which command lets you inspect what files are modified or untracked before committing?',
        options: ['git status', 'git push --force', 'git reset --hard'],
        correctIndex: 0,
        explanation:
          'git status safely shows staged, unstaged, and untracked files without changing anything.',
      },
    ],
  },
  {
    id: 'test-linux-docker',
    skillTag: 'Linux & CLI',
    title: 'Linux CLI & Containers Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'ld-q1',
        question: 'What does a non-zero exit code from a CLI command or test script signal?',
        options: [
          'The command failed or encountered an error',
          'The command succeeded silently',
          'The terminal needs a reboot',
        ],
        correctIndex: 0,
        explanation:
          'Exit code 0 means success; any non-zero code tells CI pipelines and scripts that a step failed.',
      },
      {
        id: 'ld-q2',
        question: 'Why do developers package backend apps in Docker containers?',
        options: [
          'So the app and its exact dependencies run identically on laptops and cloud servers',
          'To avoid writing any backend code',
          'To replace Git version control',
        ],
        correctIndex: 0,
        explanation:
          'Containers bundle runtime, libraries, and config together, eliminating "works on my machine" surprises.',
      },
      {
        id: 'ld-q3',
        question: 'Which command checks which files and hidden folders (like .gitignore) exist in a directory?',
        options: ['ls -la', 'cd ..', 'mkdir'],
        correctIndex: 0,
        explanation:
          'ls -la lists all files including hidden dotfiles along with permissions and sizes.',
      },
    ],
  },
  {
    id: 'test-pandas',
    skillTag: 'Pandas / NumPy',
    title: 'Data Cleaning & ML Hygiene Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'pd-q1',
        question: 'Why must you split data into train and test sets BEFORE scaling or filling missing averages?',
        options: [
          'To avoid data leakage from the test set into your training stats',
          'Because Pandas throws an error otherwise',
          'To double the number of rows in your dataset',
        ],
        correctIndex: 0,
        explanation:
          'Computing averages or scalers on the full dataset leaks test info into training and inflates accuracy falsely.',
      },
      {
        id: 'pd-q2',
        question: 'Why start with a simple baseline model (like Logistic Regression) before trying deep neural nets?',
        options: [
          'It gives a fast benchmark and reveals data bugs before adding complexity',
          'Neural networks cannot run on tabular numbers',
          'Baselines never overfit',
        ],
        correctIndex: 0,
        explanation:
          'A simple baseline tells you whether complex models are actually improving real performance.',
      },
      {
        id: 'pd-q3',
        question: 'In Pandas, which method quickly summarizes missing values per column?',
        options: ['df.isna().sum()', 'df.sort_values()', 'df.to_csv()'],
        correctIndex: 0,
        explanation:
          'df.isna().sum() counts null/NaN entries per column so you catch incomplete fields right away.',
      },
    ],
  },
  {
    id: 'test-ece-embedded',
    skillTag: 'Embedded C',
    title: 'Embedded C & Microcontroller Basics Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'emb-q1',
        question: 'Why should hardware status variables shared with an Interrupt Service Routine (ISR) be marked volatile in C?',
        options: [
          'So the compiler always reads the latest value from memory instead of caching it in a CPU register',
          'So the variable becomes read-only',
          'To automatically speed up UART baud rate',
        ],
        correctIndex: 0,
        explanation:
          'volatile tells the C compiler that an external ISR or hardware register can change the value at any moment.',
      },
      {
        id: 'emb-q2',
        question: 'Why are blocking delay() calls avoided inside main microcontroller sensor loops?',
        options: [
          'They freeze the CPU so button presses or safety alerts are missed during the wait',
          'They erase flash memory',
          'They increase PCB copper thickness',
        ],
        correctIndex: 0,
        explanation:
          'Non-blocking timer checks keep the microcontroller responsive to multiple sensors and alerts.',
      },
      {
        id: 'emb-q3',
        question: 'Which bitwise expression sets bit 3 of register REG without changing other bits?',
        options: ['REG |= (1 << 3)', 'REG = 3', 'REG &= ~(1 << 3)'],
        correctIndex: 0,
        explanation:
          'OR-ing with (1 << 3) sets bit 3 cleanly while preserving every other control bit.',
      },
    ],
  },
  {
    id: 'test-ece-vlsi',
    skillTag: 'Digital Electronics',
    title: 'Digital Logic, Timing & Verilog Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'vlsi-q1',
        question: 'What is "setup time" in a sequential D flip-flop?',
        options: [
          'Minimum time input data must stay stable BEFORE the active clock edge',
          'Time required to power on the PCB',
          'Time data stays valid AFTER the clock edge',
        ],
        correctIndex: 0,
        explanation:
          'Setup time is the window before the clock edge; hold time is the window after the clock edge.',
      },
      {
        id: 'vlsi-q2',
        question: 'In Verilog, which assignment operator should you use inside clocked always @(posedge clk) blocks?',
        options: ['Non-blocking (<=)', 'Blocking (=)', 'Equality (==)'],
        correctIndex: 0,
        explanation:
          'Non-blocking (<=) models synchronous flip-flop updates cleanly without race conditions.',
      },
      {
        id: 'vlsi-q3',
        question: 'What causes an unwanted inferred latch in combinational Verilog always @(*) logic?',
        options: [
          'Forgetting an else or default branch so a signal keeps its old value on some paths',
          'Using too many comments',
          'Adding a reset pin',
        ],
        correctIndex: 0,
        explanation:
          'Always assign defaults in combinational blocks so synthesis tools generate pure combinational gates.',
      },
    ],
  },
  {
    id: 'test-eee-power',
    skillTag: 'Circuit Theory',
    title: 'Circuits, Power Electronics & Control Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'eee-q1',
        question: 'In an ideal step-down Buck converter with input 48V and duty cycle D = 0.25, what is the output voltage?',
        options: ['12V', '192V', '24V'],
        correctIndex: 0,
        explanation:
          'For an ideal continuous-conduction Buck converter, Vout = D × Vin = 0.25 × 48V = 12V.',
      },
      {
        id: 'eee-q2',
        question: 'Why do power electronics engineers place decoupling capacitors close to MOSFET/IC power pins?',
        options: [
          'To supply fast switching current pulses locally and reduce voltage spikes',
          'To step AC voltage up to 11kV',
          'To replace the inductor',
        ],
        correctIndex: 0,
        explanation:
          'Local decoupling capacitors minimize high-frequency loop inductance and switching noise.',
      },
      {
        id: 'eee-q3',
        question: 'In a PID controller, which term eliminates steady-state error over time?',
        options: ['Integral (I)', 'Proportional (P) only', 'Derivative (D) only'],
        correctIndex: 0,
        explanation:
          'The Integral term accumulates small remaining error until the output reaches the exact setpoint.',
      },
    ],
  },
  {
    id: 'test-me-cad',
    skillTag: 'SolidWorks / CAD',
    title: 'Mechanical Design, Mechanics & FEA Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'me-q1',
        question: 'Why should sharp 90° internal corners be replaced with fillets in loaded mechanical brackets?',
        options: [
          'Sharp corners create high stress concentration and cause fatigue cracks',
          'Fillets make the part heavier for no reason',
          'Sharp corners cannot be drawn in CAD',
        ],
        correctIndex: 0,
        explanation:
          'Fillets distribute stress smoothly around corners and also match round CNC end-mill tool paths.',
      },
      {
        id: 'me-q2',
        question: 'If a part’s yield strength is 250 MPa and peak Von Mises stress in FEA is 100 MPa, what is the safety factor?',
        options: ['2.5', '0.4', '150'],
        correctIndex: 0,
        explanation:
          'Factor of Safety = Yield Strength / Max Stress = 250 / 100 = 2.5.',
      },
      {
        id: 'me-q3',
        question: 'In thermodynamics, which equation computes steady heat absorbed by flowing coolant?',
        options: ['Q = m_dot × cp × ΔT', 'F = m × a', 'V = I × R'],
        correctIndex: 0,
        explanation:
          'Mass flow rate times specific heat capacity times temperature rise gives total heat carried away.',
      },
    ],
  },
  {
    id: 'test-ce-struct',
    skillTag: 'Structural Analysis',
    title: 'Structural Loads, CAD & Estimation Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'ce-q1',
        question: 'After running an ETABS or STAAD.Pro building model, what is the FIRST sanity check every structural engineer performs?',
        options: [
          'Verify total vertical support reactions equal total applied gravity dead + live loads',
          'Change the 3D render color',
          'Skip checking deflection',
        ],
        correctIndex: 0,
        explanation:
          'Sum of vertical reactions must match total applied load (ΣFy = 0) before trusting any member design.',
      },
      {
        id: 'ce-q2',
        question: 'Why is steel reinforcement placed near the BOTTOM of a simply supported concrete beam?',
        options: [
          'Concrete is weak in tension, and sagging bends the bottom fibers into tension',
          'Steel floats to the top if placed higher',
          'To make concrete set faster',
        ],
        correctIndex: 0,
        explanation:
          'Concrete resists compression well at the top, while steel rebar carries the tension at the bottom.',
      },
      {
        id: 'ce-q3',
        question: 'What does a Bar Bending Schedule (BBS) specify for a reinforced concrete site?',
        options: [
          'Exact rebar diameters, shapes, cutting lengths, and total steel weight per element',
          'The paint color of exterior walls',
          'Monthly electricity bills',
        ],
        correctIndex: 0,
        explanation:
          'An accurate BBS minimizes steel scrap on site and keeps contractor billing transparent.',
      },
    ],
  },
  {
    id: 'test-school-stem',
    skillTag: 'Algebra & Geometry',
    title: 'Class 10–12 Math & Problem Solving Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'math-q1',
        question: 'If a quadratic equation ax² + bx + c = 0 has discriminant b² − 4ac < 0, what are its roots?',
        options: [
          'No real roots (two complex roots)',
          'Two equal real roots',
          'Always 0 and 1',
        ],
        correctIndex: 0,
        explanation:
          'A negative discriminant means the parabola does not cross the x-axis, giving complex conjugate roots.',
      },
      {
        id: 'math-q2',
        question: 'If you double the speed of a vehicle over the same distance, how does travel time change?',
        options: ['Travel time is cut in half', 'Travel time doubles', 'Travel time stays the same'],
        correctIndex: 0,
        explanation:
          'Since Time = Distance / Speed, doubling speed halves the time required.',
      },
      {
        id: 'math-q3',
        question: 'Why is testing your code or math solution on small edge cases (like 0 or 1) useful?',
        options: [
          'Small numbers immediately expose wrong formulas or off-by-one bugs',
          'Edge cases make computers run slower',
          'Teachers forbid testing with 0',
        ],
        correctIndex: 0,
        explanation:
          'Checking boundary values like 0, 1, or negative inputs catches 80% of logic mistakes fast.',
      },
    ],
  },
  {
    id: 'test-school-bipc',
    skillTag: 'Cell Biology & Genetics',
    title: 'Biology, Genetics & Research Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'bio-q1',
        question: 'In a classic Mendelian monohybrid cross (Tt × Tt), what is the expected phenotype ratio?',
        options: ['3 tall : 1 short', '1 tall : 1 short', '9 : 3 : 3 : 1'],
        correctIndex: 0,
        explanation:
          'TT, Tt, and tT show the dominant tall trait (3), while tt shows the recessive short trait (1).',
      },
      {
        id: 'bio-q2',
        question: 'Why does a clinical medicine trial include a placebo control group?',
        options: [
          'To measure whether improvement comes from the real treatment rather than natural recovery or expectation',
          'To double the cost of the study',
          'To skip recording lab data',
        ],
        correctIndex: 0,
        explanation:
          'Control groups isolate the true biological effect of an intervention from bias or random variation.',
      },
      {
        id: 'bio-q3',
        question: 'During cellular respiration, which molecule serves as the cell’s direct usable energy currency?',
        options: ['ATP', 'DNA', 'Cellulose'],
        correctIndex: 0,
        explanation:
          'Adenosine triphosphate (ATP) powers active transport, muscle contraction, and biosynthesis.',
      },
    ],
  },
  {
    id: 'test-school-mec',
    skillTag: 'Accountancy & Balance Sheets',
    title: 'Accounting, Economics & Analytics Check',
    difficulty: 'Beginner',
    estimatedMinutes: 3,
    questions: [
      {
        id: 'mec-q1',
        question: 'Which fundamental accounting equation must ALWAYS hold on a balance sheet?',
        options: [
          'Assets = Liabilities + Owner’s Equity',
          'Revenue = Profit + Taxes',
          'Cash = Debt × 2',
        ],
        correctIndex: 0,
        explanation:
          'Everything a business owns (Assets) is funded either by borrowing (Liabilities) or owners (Equity).',
      },
      {
        id: 'mec-q2',
        question: 'Why can a fast-growing business still run out of cash even when showing accounting profit?',
        options: [
          'Customers haven’t paid invoices yet or money is tied up in unsold inventory',
          'Profit and cash are always identical',
          'Spreadsheets round numbers down',
        ],
        correctIndex: 0,
        explanation:
          'Profit records earned sales, while cash flow tracks actual money entering and leaving the bank.',
      },
      {
        id: 'mec-q3',
        question: 'In Excel/Sheets, why use Pivot Tables instead of typing totals manually?',
        options: [
          'Pivot Tables group thousands of rows accurately in seconds without copy-paste errors',
          'Pivot Tables delete original rows',
          'Pivot Tables only work for dates',
        ],
        correctIndex: 0,
        explanation:
          'Pivot Tables summarize large sales or expense tables dynamically as data grows.',
      },
    ],
  },
];

/** Selects relevant 3-question Skill Readiness Tests matching a locked career path's required skills. */
export function getSkillTestsForPath(requiredSkills: string[]): SkillTest[] {
  const normReq = requiredSkills.map((s) => s.toLowerCase());
  const matched = SKILL_TESTS_CATALOG.filter((test) =>
    normReq.some(
      (req) =>
        req === test.skillTag.toLowerCase() ||
        req.includes(test.skillTag.toLowerCase()) ||
        test.skillTag.toLowerCase().includes(req) ||
        (test.skillTag === 'SolidWorks / CAD' &&
          (req.includes('cad') || req.includes('mechanics') || req.includes('thermo'))) ||
        (test.skillTag === 'Structural Analysis' &&
          (req.includes('structural') || req.includes('autocad') || req.includes('boq') || req.includes('gis'))) ||
        (test.skillTag === 'Circuit Theory' &&
          (req.includes('power') || req.includes('control') || req.includes('circuit'))) ||
        (test.skillTag === 'Embedded C' &&
          (req.includes('embedded') || req.includes('microcontroller') || req.includes('pcb'))) ||
        (test.skillTag === 'Algebra & Geometry' &&
          (req.includes('algebra') || req.includes('calculus') || req.includes('physics'))) ||
        (test.skillTag === 'Cell Biology & Genetics' &&
          (req.includes('biology') || req.includes('physiology'))) ||
        (test.skillTag === 'Accountancy & Balance Sheets' &&
          (req.includes('accountancy') || req.includes('excel') || req.includes('economics'))),
    ),
  );
  if (matched.length >= 2) {
    return matched.slice(0, 4);
  }
  const extras = SKILL_TESTS_CATALOG.filter((t) => !matched.includes(t));
  return [...matched, ...extras].slice(0, 3);
}

