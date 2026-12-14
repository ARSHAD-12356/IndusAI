// Client-safe definitions for the eight Student Agent tools: identity, steps and input form.
// Server-side prompts and schemas live in ./server.ts.

export const AGENT_TOOL_IDS = [
    'exam-prep', 'tutor', 'research', 'literature', 'notes', 'mock-exam', 'code', 'schedule',
] as const
export type AgentToolId = (typeof AGENT_TOOL_IDS)[number]

export const isAgentToolId = (v: unknown): v is AgentToolId =>
    typeof v === 'string' && (AGENT_TOOL_IDS as readonly string[]).includes(v)

export type FieldOption = { value: string; label: string }
export type Field =
    | { name: string; label: string; type: 'text'; placeholder?: string; required?: boolean; half?: boolean }
    | { name: string; label: string; type: 'textarea'; placeholder?: string; required?: boolean; rows?: number; fileUpload?: boolean }
    | { name: string; label: string; type: 'number'; min: number; max: number; default: number; half?: boolean }
    | { name: string; label: string; type: 'date'; half?: boolean; required?: boolean }
    | { name: string; label: string; type: 'select'; options: FieldOption[]; default: string; half?: boolean }
    | { name: string; label: string; type: 'segmented'; options: FieldOption[]; default: string }
    | { name: string; label: string; type: 'deadlines' }

export type DeadlineInput = { title: string; date: string; hours: number; priority: 'high' | 'medium' | 'low' }

export type AgentToolConfig = {
    id: AgentToolId
    title: string
    short: string
    desc: string
    cta: string
    runLabel: string
    steps: string[]
    accent: string // tailwind gradient for the header
    fields: Field[]
    example: Record<string, unknown>
}

const LEVELS: FieldOption[] = [
    { value: 'school', label: 'School (Class 9–12)' },
    { value: 'undergraduate', label: 'Undergraduate' },
    { value: 'postgraduate', label: 'Postgraduate' },
    { value: 'competitive', label: 'Competitive exam (JEE / NEET / UPSC…)' },
]

export const AGENT_TOOLS: Record<AgentToolId, AgentToolConfig> = {
    'exam-prep': {
        id: 'exam-prep',
        title: 'Autonomous Exam Prep Agent',
        short: 'Exam Prep',
        desc: 'Builds a day-by-day study plan, active-recall notes, flashcards and an adaptive test from your syllabus.',
        cta: 'Launch Agent',
        runLabel: 'Build my exam plan',
        steps: ['Analyze syllabus', 'Schedule tasks', 'Write recall notes', 'Generate mock test'],
        accent: 'from-violet-600 to-indigo-600',
        fields: [
            { name: 'subject', label: 'Subject / exam', type: 'text', placeholder: 'e.g. Class 12 Physics board exam', required: true },
            { name: 'syllabus', label: 'Syllabus or chapters', type: 'textarea', rows: 5, placeholder: 'Paste chapters or topics, one per line', required: true, fileUpload: true },
            { name: 'days', label: 'Days until exam', type: 'number', min: 1, max: 30, default: 7, half: true },
            { name: 'hoursPerDay', label: 'Study hours per day', type: 'number', min: 1, max: 14, default: 4, half: true },
            { name: 'level', label: 'Level', type: 'select', options: LEVELS, default: 'school' },
        ],
        example: { subject: 'Class 12 Physics board exam', syllabus: 'Electrostatics\nCurrent Electricity\nMagnetic Effects of Current\nElectromagnetic Induction\nRay Optics', days: 7, hoursPerDay: 4, level: 'school' },
    },
    tutor: {
        id: 'tutor',
        title: 'Step-by-Step Tutor Agent',
        short: 'Tutor',
        desc: 'Guides you through a STEM problem with progressive hints and practice, without giving the answer away.',
        cta: 'Deploy Tutor',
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
        cta: 'Start Research Agent',
        runLabel: 'Research & draft',
        steps: ['Search real sources', 'Outline', 'Draft & cite', 'Quality audit'],
        accent: 'from-blue-500 to-indigo-600',
        fields: [
            { name: 'topic', label: 'Assignment topic', type: 'text', placeholder: 'e.g. Impact of social media on teenage mental health', required: true },
            { name: 'type', label: 'Type', type: 'select', half: true, default: 'essay', options: [
                { value: 'essay', label: 'Essay' }, { value: 'report', label: 'Report' }, { value: 'assignment', label: 'Assignment' }, { value: 'research paper', label: 'Research paper' },
            ] },
            { name: 'citationStyle', label: 'Citation style', type: 'select', half: true, default: 'APA', options: [
                { value: 'APA', label: 'APA 7' }, { value: 'MLA', label: 'MLA 9' }, { value: 'IEEE', label: 'IEEE' }, { value: 'Harvard', label: 'Harvard' },
            ] },
            { name: 'words', label: 'Target words', type: 'number', min: 300, max: 3000, default: 1000, half: true },
            { name: 'level', label: 'Level', type: 'select', options: LEVELS, default: 'undergraduate', half: true },
            { name: 'instructions', label: 'Extra instructions (optional)', type: 'textarea', rows: 3, placeholder: 'Marking criteria, sections your teacher wants…' },
        ],
        example: { topic: 'Impact of social media on teenage mental health', type: 'essay', citationStyle: 'APA', words: 1000, level: 'undergraduate', instructions: '' },
    },
    literature: {
        id: 'literature',
        title: 'Deep Thesis & Literature Agent',
        short: 'Literature',
        desc: 'Searches a real academic index (OpenAlex), maps who cites whom and synthesizes themes and research gaps.',
        cta: 'Deep Search',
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
        cta: 'Analyze Materials',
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
        cta: 'Run Mock Exam',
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
        cta: 'Launch Coding Agent',
        runLabel: 'Run coding agent',
        steps: ['Requirements', 'Architecture', 'Code & tests', 'Debug & explain'],
        accent: 'from-cyan-500 to-blue-600',
        fields: [
            { name: 'mode', label: 'What do you need?', type: 'segmented', default: 'build', options: [
                { value: 'build', label: 'Build a project' }, { value: 'debug', label: 'Debug my code' },
            ] },
            { name: 'stack', label: 'Language / stack', type: 'text', placeholder: 'e.g. Python, React + Node, Java', required: true },
            { name: 'requirements', label: 'What should it do? (or what is wrong?)', type: 'textarea', rows: 5, placeholder: 'Describe the project or the bug', required: true },
            { name: 'code', label: 'Your code (for debugging, optional)', type: 'textarea', rows: 6, placeholder: 'Paste the code and the error message', fileUpload: true },
        ],
        example: { mode: 'build', stack: 'Python', requirements: 'A command-line student grade tracker: add students and marks, compute averages and grades, and save data to a JSON file.', code: '' },
    },
    schedule: {
        id: 'schedule',
        title: 'Autonomous Schedule & Goal Planner',
        short: 'Planner',
        desc: 'Takes your deadlines and free hours, auto-schedules study blocks, sets milestones and exports reminders to your calendar.',
        cta: 'Schedule Agent',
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
    },
}

export const AGENT_TOOL_LIST = AGENT_TOOL_IDS.map(id => AGENT_TOOLS[id])
