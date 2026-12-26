// Client-safe definitions of every agent: identity, steps and input form.
// The eight student agents are here; the other professions' agents are in ./pro-tools.ts.
// Server-side prompts and schemas live in ./server.ts and ./pro-server.ts.
import { PRO_TOOLS, PRO_TOOL_IDS, type ProDef, type ProEngine, type ProToolId } from './pro-tools'

export const BASE_TOOL_IDS = [
    'exam-prep', 'tutor', 'research', 'literature', 'notes', 'mock-exam', 'code', 'schedule',
] as const
export type BaseToolId = (typeof BASE_TOOL_IDS)[number]
export type AgentToolId = BaseToolId | ProToolId
/** Which runner and result view an agent uses. */
export type Engine = BaseToolId | ProEngine

export const AGENT_TOOL_IDS: AgentToolId[] = [...BASE_TOOL_IDS, ...PRO_TOOL_IDS]

export const isAgentToolId = (v: unknown): v is AgentToolId =>
    typeof v === 'string' && (AGENT_TOOL_IDS as string[]).includes(v)

export type FieldOption = { value: string; label: string }
/** Show a field only while other fields have these values, e.g. { type: 'report' }. */
type When = { when?: Record<string, string> }
export type Field = When & (
    | { name: string; label: string; type: 'text'; placeholder?: string; required?: boolean; half?: boolean }
    | { name: string; label: string; type: 'textarea'; placeholder?: string; required?: boolean; rows?: number; fileUpload?: boolean }
    | { name: string; label: string; type: 'number'; min: number; max: number; default: number; half?: boolean }
    | { name: string; label: string; type: 'date'; half?: boolean; required?: boolean }
    | { name: string; label: string; type: 'select'; options: FieldOption[]; default: string; half?: boolean }
    | { name: string; label: string; type: 'segmented'; options: FieldOption[]; default: string }
    | { name: string; label: string; type: 'deadlines' }
    /** Upload-only input: the file's extracted text becomes the value; file details are kept in `${name}__file`. */
    | { name: string; label: string; type: 'file'; required?: boolean; hint?: string; accept?: string }
)

/** The fields to show, check and send for the current answers. */
export const visibleFields = (tool: AgentToolId, values: Record<string, unknown>) =>
    AGENT_TOOLS[tool].fields.filter(f => Object.entries(f.when ?? {}).every(([k, v]) => values[k] === v))

export type DeadlineInput = { title: string; date: string; hours: number; priority: 'high' | 'medium' | 'low' }

export type AgentToolConfig = {
    id: AgentToolId
    title: string
    short: string
    desc: string
    runLabel: string
    steps: string[]
    accent: string // tailwind gradient for the header
    fields: Field[]
    example: Record<string, unknown>
    /** Different examples per value of one field; `example` covers the values not listed. */
    exampleFor?: { field: string; values: Record<string, Record<string, unknown>> }
    engine: Engine
    exampleDeadlines?: ProDef['exampleDeadlines']
    notice?: string
}

const DOC_ACCEPT = '.pdf,.docx,.txt,.md,.markdown,.csv'

const LEVELS: FieldOption[] = [
    { value: 'school', label: 'School (Class 9–12)' },
    { value: 'undergraduate', label: 'Undergraduate' },
    { value: 'postgraduate', label: 'Postgraduate' },
    { value: 'competitive', label: 'Competitive exam (JEE / NEET / UPSC…)' },
]

const BASE_TOOLS: Record<BaseToolId, Omit<AgentToolConfig, 'engine'>> = {
    'exam-prep': {
        id: 'exam-prep',
        title: 'Autonomous Exam Prep Agent',
        short: 'Exam Prep',
        desc: 'Builds a day-by-day study plan, active-recall notes, flashcards and an adaptive test from your syllabus.',
        runLabel: 'Build my exam plan',
        steps: ['Analyze syllabus', 'Schedule tasks', 'Write recall notes', 'Generate mock test'],
        accent: 'from-violet-600 to-indigo-600',
        fields: [
            { name: 'subject', label: 'Subject / exam', type: 'text', placeholder: 'e.g. Class 12 Physics board exam', required: true },
            { name: 'syllabus', label: 'Syllabus', type: 'file', required: true, hint: 'PDF, TXT or Markdown · up to 8 MB', accept: '.pdf,.txt,.md,.markdown' },
            { name: 'days', label: 'Days until exam', type: 'number', min: 1, max: 30, default: 7, half: true },
            { name: 'hoursPerDay', label: 'Study hours per day', type: 'number', min: 1, max: 14, default: 4, half: true },
            { name: 'level', label: 'Level', type: 'select', options: LEVELS, default: 'school' },
        ],
        example: {
            subject: 'Class 12 Physics board exam',
            syllabus: 'Unit 1: Electrostatics - charges, Coulomb law, electric field, Gauss law, potential, capacitors\nUnit 2: Current Electricity - Ohm law, Kirchhoff laws, Wheatstone bridge, potentiometer\nUnit 3: Magnetic Effects of Current - Biot-Savart law, Ampere law, moving coil galvanometer\nUnit 4: Electromagnetic Induction - Faraday law, Lenz law, self and mutual inductance, AC generator\nUnit 5: Ray Optics - reflection, refraction, lenses, prisms, optical instruments',
            syllabus__file: { name: 'Physics-syllabus-example.txt', words: 78, truncated: false, example: true },
            days: 7, hoursPerDay: 4, level: 'school',
        },
    },
    tutor: {
        id: 'tutor',
        title: 'Step-by-Step Tutor Agent',
        short: 'Tutor',
        desc: 'Guides you through a STEM problem with progressive hints and practice, without giving the answer away.',
        runLabel: 'Start tutoring',
        steps: ['Diagnose doubt', 'Plan hint progression', 'Build practice'],
        accent: 'from-emerald-500 to-teal-600',
        fields: [
            { name: 'subject', label: 'Subject', type: 'select', half: true, default: 'math', options: [
                { value: 'math', label: 'Mathematics' }, { value: 'physics', label: 'Physics' }, { value: 'chemistry', label: 'Chemistry' },
                { value: 'biology', label: 'Biology' }, { value: 'cs', label: 'Computer Science' },
            ] },
            { name: 'level', label: 'Level', type: 'select', options: LEVELS, default: 'school', half: true },
            { name: 'problem', label: 'Your problem or doubt', type: 'textarea', rows: 6, placeholder: 'Type the question exactly, and what you have tried so far', required: true },
        ],
        example: { subject: 'math', level: 'school', problem: 'Find the area enclosed between the curves y = x² and y = x. I set up the integral but my answer comes out negative.' },
    },
    research: {
        id: 'research',
        title: 'Research & Assignment Agent',
        short: 'Research',
        desc: 'Finds real academic sources, then outlines and drafts your assignment with citations and a quality audit.',
        runLabel: 'Research & draft',
        steps: ['Search real sources', 'Outline', 'Draft & cite', 'Quality audit'],
        accent: 'from-blue-500 to-indigo-600',
        fields: [
            { name: 'type', label: 'Type', type: 'select', half: true, default: 'essay', options: [
                { value: 'essay', label: 'Essay' }, { value: 'report', label: 'Report' }, { value: 'assignment', label: 'Assignment' }, { value: 'research paper', label: 'Research paper' },
            ] },
            { name: 'citationStyle', label: 'Citation style', type: 'select', half: true, default: 'APA', options: [
                { value: 'APA', label: 'APA 7' }, { value: 'MLA', label: 'MLA 9' }, { value: 'IEEE', label: 'IEEE' }, { value: 'Harvard', label: 'Harvard' },
            ] },

            // essay
            { name: 'topic', label: 'Essay topic', type: 'text', placeholder: 'e.g. Impact of social media on teenage mental health', required: true, when: { type: 'essay' } },
            { name: 'essayStyle', label: 'Essay style', type: 'select', default: 'argumentative', when: { type: 'essay' }, options: [
                { value: 'argumentative', label: 'Argumentative' }, { value: 'analytical', label: 'Analytical' }, { value: 'descriptive', label: 'Descriptive' },
                { value: 'persuasive', label: 'Persuasive' }, { value: 'compare and contrast', label: 'Compare and contrast' },
            ] },
            { name: 'position', label: 'Your view or main argument (optional)', type: 'textarea', rows: 2, placeholder: 'e.g. The harm comes from how it is used, not from screen time', when: { type: 'essay' } },

            // report
            { name: 'topic', label: 'Report title', type: 'text', placeholder: 'e.g. Verification of Ohm’s law', required: true, when: { type: 'report' } },
            { name: 'reportKind', label: 'Kind of report', type: 'select', default: 'lab', when: { type: 'report' }, options: [
                { value: 'lab', label: 'Lab / experiment' }, { value: 'project', label: 'Project' }, { value: 'survey', label: 'Survey / field visit' }, { value: 'case study', label: 'Case study' },
            ] },
            { name: 'reportFile', label: 'Data or readings (optional)', type: 'file', hint: 'PDF, Word, CSV or TXT · up to 8 MB', accept: DOC_ACCEPT, when: { type: 'report' } },
            { name: 'findings', label: 'What you did and found', type: 'textarea', rows: 4, placeholder: 'Apparatus or method, readings, observations…', when: { type: 'report' } },

            // assignment
            { name: 'assignmentFile', label: 'Assignment file', type: 'file', hint: 'PDF, Word or TXT · up to 8 MB', accept: DOC_ACCEPT, when: { type: 'assignment' } },
            { name: 'questions', label: 'Or type the questions', type: 'textarea', rows: 4, placeholder: 'One question per line', when: { type: 'assignment' } },
            { name: 'topic', label: 'Subject (optional)', type: 'text', placeholder: 'e.g. Cryptography and Network Security', when: { type: 'assignment' } },

            // research paper
            { name: 'topic', label: 'Paper topic', type: 'text', placeholder: 'e.g. Federated learning for medical imaging', required: true, when: { type: 'research paper' } },
            { name: 'researchQuestion', label: 'Research question', type: 'textarea', rows: 2, placeholder: 'What exactly does your paper answer?', required: true, when: { type: 'research paper' } },
            { name: 'paperKind', label: 'Kind of paper', type: 'select', half: true, default: 'review', when: { type: 'research paper' }, options: [
                { value: 'review', label: 'Review paper' }, { value: 'empirical', label: 'Experiment / data study' }, { value: 'proposal', label: 'Research proposal' },
            ] },
            { name: 'fromYear', label: 'Sources from year', type: 'number', min: 1950, max: 2026, default: 2015, half: true, when: { type: 'research paper' } },
            { name: 'paperFile', label: 'Your data or draft (optional)', type: 'file', hint: 'PDF, Word, CSV or TXT · up to 8 MB', accept: DOC_ACCEPT, when: { type: 'research paper' } },

            { name: 'words', label: 'Target words', type: 'number', min: 300, max: 3000, default: 1000, half: true },
            { name: 'level', label: 'Level', type: 'select', options: LEVELS, default: 'undergraduate', half: true },
            { name: 'instructions', label: 'Extra instructions (optional)', type: 'textarea', rows: 3, placeholder: 'Marking criteria, sections your teacher wants…' },
        ],
        example: { topic: 'Impact of social media on teenage mental health', position: 'The harm comes mostly from how it is used, not from screen time alone.' },
        exampleFor: {
            field: 'type',
            values: {
                report: { topic: 'Verification of Ohm’s law', reportKind: 'lab', findings: 'Used a 10 ohm resistor, ammeter, voltmeter and battery eliminator.\nReadings (V, I): 1.0 V 0.10 A; 2.0 V 0.21 A; 3.0 V 0.30 A; 4.0 V 0.41 A; 5.0 V 0.50 A.\nThe V-I graph was a straight line through the origin.' },
                assignment: { topic: 'Cryptography and Network Security', questions: '1. Differentiate between symmetric and asymmetric encryption.\n2. Explain the RSA algorithm with an example.\n3. What is a digital signature and how does it provide non-repudiation?' },
                'research paper': { topic: 'Federated learning for medical imaging', researchQuestion: 'How well does federated learning match centralised training in medical image diagnosis while keeping patient data private?', paperKind: 'review', fromYear: 2018 },
            },
        },
    },
    literature: {
        id: 'literature',
        title: 'Deep Thesis & Literature Agent',
        short: 'Literature',
        desc: 'Searches a real academic index (OpenAlex), maps who cites whom and synthesizes themes and research gaps.',
        runLabel: 'Run deep search',
        steps: ['Query repositories', 'Map citations', 'Synthesize findings', 'Find research gaps'],
        accent: 'from-violet-500 to-fuchsia-600',
        fields: [
            { name: 'question', label: 'Research question or thesis topic', type: 'textarea', rows: 3, placeholder: 'e.g. Can transformer models improve early detection of diabetic retinopathy?', required: true },
            { name: 'fromYear', label: 'From year', type: 'number', min: 1950, max: 2026, default: 2015, half: true },
            { name: 'toYear', label: 'To year', type: 'number', min: 1950, max: 2026, default: 2026, half: true },
            { name: 'count', label: 'Papers to analyze', type: 'number', min: 5, max: 20, default: 12, half: true },
        ],
        example: { question: 'Deep learning for early detection of diabetic retinopathy', fromYear: 2016, toYear: 2026, count: 12 },
    },
    notes: {
        id: 'notes',
        title: 'Adaptive Note-Taking Agent',
        short: 'Notes',
        desc: 'Turns lecture text, slides or documents into structured notes, a concept map, flashcards and recall questions.',
        runLabel: 'Make my notes',
        steps: ['Parse material', 'Structure notes', 'Map concepts', 'Generate flashcards'],
        accent: 'from-amber-500 to-orange-600',
        fields: [
            { name: 'title', label: 'Lecture / chapter title', type: 'text', placeholder: 'e.g. Cell Division – Mitosis and Meiosis', required: true },
            { name: 'material', label: 'Lecture material', type: 'textarea', rows: 10, placeholder: 'Paste lecture transcript, slide text or a chapter. You can also upload a .txt, .md or .pdf file.', required: true, fileUpload: true },
            { name: 'style', label: 'Note style', type: 'segmented', default: 'detailed', options: [
                { value: 'concise', label: 'Concise' }, { value: 'detailed', label: 'Detailed' }, { value: 'exam', label: 'Exam-focused' },
            ] },
        ],
        example: { title: 'Cell Division – Mitosis', style: 'detailed', material: 'Mitosis is the process by which a eukaryotic cell divides its nucleus into two identical nuclei. It has four main phases: prophase, metaphase, anaphase and telophase, followed by cytokinesis. In prophase chromatin condenses into chromosomes, each made of two sister chromatids joined at the centromere, and the spindle begins to form. In metaphase chromosomes line up on the metaphase plate and spindle fibres attach to kinetochores. In anaphase sister chromatids separate and move to opposite poles. In telophase nuclear envelopes re-form around each set of chromosomes. Cytokinesis then divides the cytoplasm; in animal cells by a cleavage furrow and in plant cells by a cell plate. Mitosis is used for growth, repair and asexual reproduction, and keeps the chromosome number constant (diploid to diploid).' },
    },
    'mock-exam': {
        id: 'mock-exam',
        title: 'AI Mock & Assessment Agent',
        short: 'Mock Exam',
        desc: 'Generates a syllabus-matched timed mock exam, grades it instantly and builds a revision set for weak topics.',
        runLabel: 'Generate mock exam',
        steps: ['Match rubric', 'Generate exam', 'Grade & revise'],
        accent: 'from-rose-500 to-pink-600',
        fields: [
            { name: 'subject', label: 'Subject / exam', type: 'text', placeholder: 'e.g. NEET Biology', required: true },
            { name: 'topics', label: 'Topics to cover', type: 'textarea', rows: 4, placeholder: 'One per line, or leave broad', required: true },
            { name: 'count', label: 'Questions', type: 'number', min: 5, max: 20, default: 10, half: true },
            { name: 'minutes', label: 'Time limit (minutes)', type: 'number', min: 5, max: 120, default: 15, half: true },
            { name: 'difficulty', label: 'Difficulty', type: 'segmented', default: 'medium', options: [
                { value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }, { value: 'mixed', label: 'Mixed' },
            ] },
        ],
        example: { subject: 'NEET Biology', topics: 'Cell cycle\nGenetics – Mendelian inheritance\nHuman digestive system', count: 10, minutes: 15, difficulty: 'medium' },
    },
    code: {
        id: 'code',
        title: 'AI Code & Software Agent',
        short: 'Code',
        desc: 'Plans, builds, tests and explains software step by step, or finds the root cause of a bug and fixes it.',
        runLabel: 'Run coding agent',
        steps: ['Requirements', 'Architecture', 'Code & tests', 'Debug & explain'],
        accent: 'from-cyan-500 to-blue-600',
        fields: [
            { name: 'mode', label: 'What do you need?', type: 'segmented', default: 'build', options: [
                { value: 'build', label: 'Build a project' }, { value: 'debug', label: 'Debug my code' },
            ] },
            { name: 'stack', label: 'Language / stack', type: 'text', placeholder: 'e.g. Python, React + Node, Java', required: true },
            { name: 'requirements', label: 'What should it do? (or what is wrong?)', type: 'textarea', rows: 5, placeholder: 'Describe the project or the bug', required: true },
            { name: 'code', label: 'Your code (for debugging, optional)', type: 'textarea', rows: 6, placeholder: 'Paste the code and the error message', fileUpload: true, when: { mode: 'debug' } },
        ],
        example: { mode: 'build', stack: 'Python', requirements: 'A command-line student grade tracker: add students and marks, compute averages and grades, and save data to a JSON file.', code: '' },
    },
    schedule: {
        id: 'schedule',
        title: 'Autonomous Schedule & Goal Planner',
        short: 'Planner',
        desc: 'Takes your deadlines and free hours, auto-schedules study blocks, sets milestones and exports reminders to your calendar.',
        runLabel: 'Build my schedule',
        steps: ['Sync deadlines', 'Auto-schedule', 'Set milestones', 'Adaptive reminders'],
        accent: 'from-green-500 to-emerald-600',
        fields: [
            { name: 'startDate', label: 'Start from', type: 'date', half: true, required: true },
            { name: 'hoursPerDay', label: 'Free hours per day', type: 'number', min: 1, max: 14, default: 3, half: true },
            { name: 'restDay', label: 'Weekly rest day', type: 'select', half: true, default: 'none', options: [
                { value: 'none', label: 'No rest day' }, { value: '0', label: 'Sunday' }, { value: '6', label: 'Saturday' },
            ] },
            { name: 'deadlines', label: 'Deadlines & goals', type: 'deadlines' },
            { name: 'goals', label: 'Other goals (optional)', type: 'textarea', rows: 2, placeholder: 'e.g. Revise 1 chapter of maths daily, practise coding 30 min' },
        ],
        example: { hoursPerDay: 3, restDay: '0', goals: 'Practise coding 30 minutes daily' },
        exampleDeadlines: [
            { title: 'Physics lab report', inDays: 4, hours: 6, priority: 'high' },
            { title: 'Maths unit test', inDays: 9, hours: 10, priority: 'medium' },
            { title: 'History project presentation', inDays: 13, hours: 8, priority: 'low' },
        ],
    },
}

const ACCENTS: Record<ProDef['tone'], string> = {
    violet: 'from-violet-600 to-indigo-600', emerald: 'from-emerald-500 to-teal-600', blue: 'from-blue-500 to-indigo-600',
    fuchsia: 'from-violet-500 to-fuchsia-600', amber: 'from-amber-500 to-orange-600', rose: 'from-rose-500 to-pink-600',
    cyan: 'from-cyan-500 to-blue-600', green: 'from-green-500 to-emerald-600',
}

export const AGENT_TOOLS = Object.fromEntries([
    ...BASE_TOOL_IDS.map(id => [id, { ...BASE_TOOLS[id], engine: id }]),
    ...PRO_TOOL_IDS.map(id => [id, { ...PRO_TOOLS[id], id, accent: ACCENTS[PRO_TOOLS[id].tone] }]),
]) as Record<AgentToolId, AgentToolConfig>
