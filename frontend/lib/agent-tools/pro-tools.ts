// Client-safe definitions of the agents for Doctor, Engineer, Teacher and Business.
// Which user sees which agent is decided in ./workspaces.ts; prompts live in ./pro-server.ts.
import type { BaseToolId, DeadlineInput, Field, FieldOption } from './config'

/** Icons and tints by name, so this file stays free of React. Mapped in components/agent/agentNav.tsx. */
export type IconName =
    | 'microscope' | 'file' | 'presentation' | 'chart' | 'calendar' | 'book' | 'code' | 'review' | 'wrench' | 'kanban'
    | 'search' | 'rocket' | 'server' | 'pipeline' | 'gear' | 'building' | 'bolt' | 'lesson' | 'quiz' | 'grade' | 'clock'
    | 'library' | 'infinity' | 'headset' | 'layers' | 'proposal' | 'megaphone' | 'message' | 'rupee' | 'tag' | 'boxes'
    | 'compass' | 'scale' | 'heart' | 'home' | 'plane' | 'truck' | 'store' | 'factory' | 'food' | 'shirt' | 'chip'
    | 'network' | 'palette' | 'leaf' | 'cloud' | 'pill'
export type Tone = 'violet' | 'emerald' | 'blue' | 'fuchsia' | 'amber' | 'rose' | 'cyan' | 'green'

/** What runs the agent: a student engine that suits it, or one of the general ones. */
export type ProEngine = Extract<BaseToolId, 'literature' | 'code' | 'schedule'> | 'report' | 'slides' | 'paper'

export type ProDef = {
    title: string
    short: string
    desc: string
    engine: ProEngine
    icon: IconName
    tone: Tone
    runLabel: string
    steps: string[]
    fields: Field[]
    /** {offer} and {customer} are replaced with words that suit the user's kind of business. */
    example: Record<string, unknown>
    exampleDeadlines?: { title: string; inDays: number; hours: number; priority: DeadlineInput['priority'] }[]
    /** Shown above every result, for work a professional must check. */
    notice?: string
}

/* ─── field helpers ─── */

const text = (name: string, label: string, placeholder = '', o: { required?: boolean; half?: boolean } = {}): Field => ({ name, label, type: 'text', placeholder, ...o })
const area = (name: string, label: string, placeholder = '', o: { required?: boolean; rows?: number; fileUpload?: boolean } = {}): Field => ({ name, label, type: 'textarea', placeholder, ...o })
const number = (name: string, label: string, min: number, max: number, def: number): Field => ({ name, label, type: 'number', min, max, default: def, half: true })
const options = (list: string[]): FieldOption[] => list.map(v => ({ value: v, label: v }))
const pick = (name: string, label: string, list: string[], half = false): Field => ({ name, label, type: 'select', options: options(list), default: list[0], half })
const need = { required: true }
const LANGUAGE = pick('language', 'Language', ['English', 'Hindi', 'Hinglish'], true)

const DATA_FIELDS = (question: string, placeholder: string): Field[] => [
    area('data', 'Your data (CSV, first row = column names)', placeholder, { required: true, rows: 8, fileUpload: true }),
    area('question', 'What do you want to know? (optional)', question, { rows: 2 }),
]
const DATA_STEPS = ['Read the table', 'Calculate statistics', 'Find patterns', 'Recommend actions']

const slides = (o: Pick<ProDef, 'title' | 'short' | 'desc' | 'tone'> & { audiences: string[]; topic: string; example: Record<string, unknown>; notice?: string }): ProDef => ({
    title: o.title, short: o.short, desc: o.desc, tone: o.tone, notice: o.notice,
    engine: 'slides', icon: 'presentation', runLabel: 'Create slides',
    steps: ['Plan the story', 'Write slides', 'Add speaker notes', 'Build PowerPoint'],
    fields: [
        text('topic', 'Topic', o.topic, need),
        pick('audience', 'Audience', o.audiences, true),
        number('count', 'Slides', 4, 15, 8),
        area('points', 'Points or material to include (optional)', 'Key messages, facts or data that must be on the slides', { rows: 5, fileUpload: true }),
        LANGUAGE,
    ],
    example: o.example,
})

const planner = (o: Pick<ProDef, 'desc' | 'exampleDeadlines'> & { goals: string }): ProDef => ({
    title: 'Productivity & Schedule Planner', short: 'Productivity Planner', desc: o.desc,
    engine: 'schedule', icon: 'calendar', tone: 'green', runLabel: 'Build my schedule',
    steps: ['Read deadlines', 'Schedule work blocks', 'Set milestones', 'Add reminders'],
    fields: [
        { name: 'startDate', label: 'Start from', type: 'date', half: true, required: true },
        number('hoursPerDay', 'Free hours per day', 1, 14, 3),
        { name: 'restDay', label: 'Weekly rest day', type: 'select', half: true, default: 'none', options: [{ value: 'none', label: 'No rest day' }, { value: '0', label: 'Sunday' }, { value: '6', label: 'Saturday' }] },
        { name: 'deadlines', label: 'Tasks & deadlines', type: 'deadlines' },
        area('goals', 'Other goals (optional)', o.goals, { rows: 2 }),
    ],
    example: { hoursPerDay: 3, restDay: '0', goals: o.goals.replace(/^e\.g\. /, '') },
    exampleDeadlines: o.exampleDeadlines,
})

const CLINICAL = 'AI draft for a qualified doctor. Check every detail, dose and recommendation against current guidelines and the patient before using it.'
const ENGINEERING = 'Preliminary working only. A qualified engineer must verify it against the applicable codes and site conditions before use.'
const LEGAL = 'AI draft, not legal advice. Have it reviewed by a qualified lawyer before you rely on it.'
const FINANCE = 'Rules, rates and due dates change. Confirm them on the official portal or with a qualified professional before filing.'

export const PRO_TOOLS = {
    /* ═════════ Doctor ═════════ */
    'med-research': {
        title: 'Medical Research Agent', short: 'Research Lab', engine: 'literature', icon: 'microscope', tone: 'violet',
        desc: 'Searches real published papers, groups the findings into themes and points out what is still unknown.',
        runLabel: 'Start research', steps: ['Search papers', 'Map citations', 'Synthesize findings', 'Find evidence gaps'],
        notice: CLINICAL,
        fields: [
            area('question', 'Clinical question or topic', 'e.g. SGLT2 inhibitors in heart failure with preserved ejection fraction', { required: true, rows: 3 }),
            number('fromYear', 'From year', 1950, 2026, 2018), number('toYear', 'To year', 1950, 2026, 2026), number('count', 'Papers to analyze', 5, 20, 12),
        ],
        example: { question: 'SGLT2 inhibitors in heart failure with preserved ejection fraction', fromYear: 2018, toYear: 2026, count: 12 },
    },
    'med-docs': {
        title: 'Medical Documentation Agent', short: 'Documentation', engine: 'report', icon: 'file', tone: 'blue',
        desc: 'Turns your rough notes into a clean consultation note, discharge summary, referral letter or patient handout.',
        runLabel: 'Create document', steps: ['Read your notes', 'Structure the document', 'Write it', 'List what is missing'],
        notice: CLINICAL,
        fields: [
            pick('docType', 'Document', ['Consultation note (SOAP)', 'Discharge summary', 'Referral letter', 'Medical certificate', 'Patient instructions']),
            text('patient', 'Patient', 'Age and sex only, e.g. 54 / M', { half: true }), LANGUAGE,
            area('notes', 'Your notes', 'History, examination, investigations, diagnosis, treatment. Leave out names and ID numbers.', { required: true, rows: 8, fileUpload: true }),
        ],
        example: { docType: 'Consultation note (SOAP)', patient: '54 / M', language: 'English', notes: 'c/o chest tightness on climbing stairs x 2 weeks, relieved by rest. Known HTN 6 yrs on amlodipine 5 mg. Smoker 20 pack years. BP 148/92, pulse 84 regular, chest clear, S1S2 normal. ECG: no acute ST changes. Impression: probable stable angina. Plan: lipid profile, HbA1c, echo, TMT; cardiology referral; stop smoking; return at once if pain at rest.' },
    },
    'med-slides': slides({
        title: 'Medical Presentation Studio', short: 'Presentation Studio', tone: 'fuchsia',
        desc: 'Builds a slide deck with speaker notes for case discussions, CMEs or patient awareness, ready for PowerPoint.',
        audiences: ['Doctors / CME', 'Medical students', 'Nursing staff', 'Patients & public'], topic: 'e.g. Management of dengue fever in adults',
        example: { topic: 'Early recognition of sepsis in the ward', audience: 'Nursing staff', count: 8, language: 'English', points: 'Warning signs, first-hour actions, when to call the doctor' }, notice: CLINICAL,
    }),
    'med-data': {
        title: 'Medical Data Analysis Agent', short: 'Data Analysis', engine: 'report', icon: 'chart', tone: 'cyan',
        desc: 'Calculates statistics from your clinic or study data, charts them and explains what stands out.',
        runLabel: 'Analyze data', steps: DATA_STEPS, notice: CLINICAL,
        fields: DATA_FIELDS('e.g. Is HbA1c falling over the visits?', 'Visit,HbA1c,FastingSugar\nJan,8.9,182\nApr,8.1,160'),
        example: { data: 'Month,OPD visits,Fever cases,Diabetes follow-ups\nJan,410,62,88\nFeb,395,55,91\nMar,430,58,97\nApr,452,71,102\nMay,470,83,99\nJun,530,140,104\nJul,612,205,101\nAug,640,231,108', question: 'How is the monsoon changing the clinic load and how should I staff for it?' },
    },
    'med-planner': planner({
        desc: 'Fits reports, talks, study and admin work around your clinic hours and exports it to your calendar.',
        goals: 'e.g. Read one journal article a day',
        exampleDeadlines: [{ title: 'CME talk on hypertension', inDays: 5, hours: 6, priority: 'high' }, { title: 'Pending discharge summaries', inDays: 2, hours: 3, priority: 'high' }, { title: 'Clinic licence renewal papers', inDays: 12, hours: 4, priority: 'medium' }],
    }),
    'med-knowledge': {
        title: 'Medical Knowledge Agent', short: 'Medical Knowledge', engine: 'report', icon: 'book', tone: 'emerald',
        desc: 'Explains a condition, work-up or treatment approach in a structured, quick-to-scan format.',
        runLabel: 'Explain topic', steps: ['Frame the question', 'Collect key points', 'Structure the answer', 'Flag red flags'],
        notice: CLINICAL,
        fields: [
            text('topic', 'Condition or topic', 'e.g. Community-acquired pneumonia', need),
            pick('focus', 'Focus', ['Management overview', 'Differential diagnosis', 'Investigations & work-up', 'Treatment options', 'Follow-up & prevention']),
            area('context', 'Patient or practice context (optional)', 'e.g. Adult outpatient, penicillin allergy, limited lab access', { rows: 3 }),
        ],
        example: { topic: 'Community-acquired pneumonia in adults', focus: 'Investigations & work-up', context: 'District hospital, chest X-ray available, no CT on site' },
    },

    /* ═════════ Engineer ═════════ */
    'eng-code': {
        title: 'Code Studio Agent', short: 'Code Studio', engine: 'code', icon: 'code', tone: 'cyan',
        desc: 'Plans, writes and tests working code for you, or finds the root cause of a bug and fixes it.',
        runLabel: 'Run coding agent', steps: ['Requirements', 'Architecture', 'Code & tests', 'Debug & explain'],
        fields: [
            { name: 'mode', label: 'What do you need?', type: 'segmented', default: 'build', options: [{ value: 'build', label: 'Build something' }, { value: 'debug', label: 'Debug my code' }] },
            text('stack', 'Language / stack', 'e.g. TypeScript, React + Node, Python', need),
            area('requirements', 'What should it do? (or what is wrong?)', 'Describe the feature or the bug', { required: true, rows: 5 }),
            { name: 'code', label: 'Your code and the error', type: 'textarea', rows: 7, placeholder: 'Paste the code and the error message', fileUpload: true, when: { mode: 'debug' } },
        ],
        example: { mode: 'build', stack: 'Node.js + Express', requirements: 'A small REST API for a URL shortener: create a short link, redirect, and count clicks. Keep data in memory and validate input.', code: '' },
    },
    'eng-review': {
        title: 'Code Review & Optimization Agent', short: 'Code Review', engine: 'report', icon: 'review', tone: 'emerald',
        desc: 'Reviews your code for bugs, security and speed, and gives you the corrected version.',
        runLabel: 'Review my code', steps: ['Read the code', 'Check for problems', 'Rank by severity', 'Write the fixes'],
        fields: [
            pick('goal', 'What do you want?', ['Full review', 'Make it faster', 'Security check', 'Explain how it works'], true), text('stack', 'Language', 'e.g. Python', { half: true }),
            area('code', 'Code', 'Paste a file or function', { required: true, rows: 12, fileUpload: true }),
        ],
        example: { goal: 'Full review', stack: 'JavaScript', code: "app.get('/user', async (req, res) => {\n  const rows = await db.query(\"SELECT * FROM users WHERE email = '\" + req.query.email + \"'\")\n  let out = []\n  for (let i = 0; i <= rows.length; i++) {\n    const orders = await db.query('SELECT * FROM orders WHERE user_id = ' + rows[i].id)\n    out.push({ ...rows[i], orders })\n  }\n  res.send(out)\n})" },
    },
    'eng-devtools': {
        title: 'Dev Tools Agent', short: 'Dev Tools', engine: 'report', icon: 'wrench', tone: 'amber',
        desc: 'Writes the regex, SQL, cron, shell or config you need, explains it and gives test cases.',
        runLabel: 'Generate it', steps: ['Understand the need', 'Write it', 'Explain each part', 'Add test cases'],
        fields: [
            pick('kind', 'Tool', ['SQL query', 'Regular expression', 'Cron expression', 'Shell / PowerShell command', 'Dockerfile / compose', 'JSON schema', 'Git commands']),
            area('need', 'What should it do?', 'e.g. Top 5 customers by revenue in the last 90 days', { required: true, rows: 4 }),
            area('context', 'Schema, sample input or environment (optional)', 'e.g. orders(id, customer_id, total, created_at) on PostgreSQL', { rows: 4 }),
        ],
        example: { kind: 'SQL query', need: 'Top 5 customers by revenue in the last 90 days, with their order count and last order date', context: 'PostgreSQL. customers(id, name), orders(id, customer_id, total, status, created_at). Ignore cancelled orders.' },
    },
    'eng-project': {
        title: 'Project Manager Agent', short: 'Project Manager', engine: 'report', icon: 'kanban', tone: 'violet',
        desc: 'Breaks a project into phases, tasks, milestones and risks that fit your team and timeline.',
        runLabel: 'Plan the project', steps: ['Define scope', 'Break into tasks', 'Set milestones', 'Check risks'],
        fields: [
            text('project', 'Project', 'e.g. Customer mobile app', need),
            number('weeks', 'Weeks available', 1, 104, 8), number('team', 'People', 1, 100, 3),
            area('scope', 'Scope and constraints', 'What must be delivered, budget, dependencies, fixed dates', { required: true, rows: 5, fileUpload: true }),
        ],
        example: { project: 'Inventory management web app', weeks: 8, team: 3, scope: 'Login with roles, product and stock pages, low-stock alerts, barcode scan on mobile, monthly report. Must run on the client\'s existing server. Pilot with one warehouse in week 6.' },
    },
    'eng-research': {
        title: 'Technical Research Agent', short: 'Technical Research', engine: 'report', icon: 'search', tone: 'blue',
        desc: 'Compares technologies, materials or methods against your constraints and recommends one with reasons.',
        runLabel: 'Compare & recommend', steps: ['Set criteria', 'Compare options', 'Weigh trade-offs', 'Recommend'],
        fields: [
            text('question', 'Decision to make', 'e.g. PostgreSQL or MongoDB for our order system?', need),
            area('options', 'Options to compare (optional)', 'One per line', { rows: 3 }),
            area('constraints', 'Constraints and priorities', 'Budget, load, team skills, standards, environment', { rows: 4 }),
        ],
        example: { question: 'Which database should we use for a multi-tenant order system?', options: 'PostgreSQL\nMongoDB\nDynamoDB', constraints: 'About 50 tenants, 2 million orders a year, strong consistency for payments, small team that knows SQL, low monthly cost' },
    },
    'eng-docs': {
        title: 'Technical Documentation Agent', short: 'Documentation', engine: 'report', icon: 'file', tone: 'fuchsia',
        desc: 'Writes READMEs, API docs, design documents, SOPs and test or inspection reports from your material.',
        runLabel: 'Write the document', steps: ['Read the material', 'Outline', 'Write', 'List open points'],
        fields: [
            pick('docType', 'Document', ['Design document', 'README', 'API documentation', 'Standard operating procedure', 'Test / inspection report', 'User manual'], true),
            pick('reader', 'Reader', ['Engineers', 'Operators / technicians', 'Client', 'Management'], true),
            text('title', 'Title', 'e.g. Payment service API', need),
            area('material', 'Source material', 'Code, notes, readings, requirements…', { required: true, rows: 9, fileUpload: true }),
        ],
        example: { docType: 'Standard operating procedure', reader: 'Operators / technicians', title: 'Weekly backup and restore check', material: 'Backups run daily at 2 am to external NAS. Every Monday pick one backup, restore to the test server, open the app, check record counts match, note time taken. If restore fails inform the lead the same day. Keep log sheet for 1 year.' },
    },
    'eng-planner': planner({
        desc: 'Fits your tasks, reviews and learning around your free hours and exports the plan to your calendar.',
        goals: 'e.g. One hour of deep work before stand-up',
        exampleDeadlines: [{ title: 'Release v2.1', inDays: 6, hours: 10, priority: 'high' }, { title: 'Design review document', inDays: 3, hours: 4, priority: 'high' }, { title: 'Certification exam', inDays: 14, hours: 12, priority: 'medium' }],
    }),
    'eng-career': {
        title: 'Career Growth Agent', short: 'Career Growth', engine: 'report', icon: 'rocket', tone: 'rose',
        desc: 'Finds your skill gaps for a target role and gives you a week-by-week plan, resume points and interview questions.',
        runLabel: 'Plan my growth', steps: ['Read your profile', 'Find skill gaps', 'Build the roadmap', 'Prepare interviews'],
        fields: [
            text('role', 'Target role', 'e.g. Senior Backend Engineer', need),
            number('weeks', 'Weeks', 2, 52, 12), number('hours', 'Hours per week', 1, 40, 6),
            area('profile', 'Your experience or resume', 'Skills, projects, years of experience', { required: true, rows: 7, fileUpload: true }),
        ],
        example: { role: 'Senior Backend Engineer', weeks: 12, hours: 6, profile: '3 years with Node.js and MongoDB. Built 2 internal tools and a payments integration. Comfortable with REST and Git. Little experience with system design, testing or cloud deployment.' },
    },
    'eng-infra': {
        title: 'Infrastructure & Network Agent', short: 'Infra & Network', engine: 'report', icon: 'server', tone: 'cyan',
        desc: 'Designs networks and servers or walks you through troubleshooting, step by step with commands.',
        runLabel: 'Work on it', steps: ['Understand the setup', 'Find the approach', 'Write the steps', 'Add checks & rollback'],
        fields: [
            pick('task', 'Task', ['Troubleshoot a problem', 'Design a network', 'Plan a server or cloud setup', 'Security hardening checklist']),
            area('situation', 'Situation', 'Symptoms, devices, users, what changed', { required: true, rows: 6, fileUpload: true }),
            text('environment', 'Environment', 'e.g. Windows Server 2022, Cisco switches, 80 users'),
        ],
        example: { task: 'Troubleshoot a problem', situation: 'Users on the second floor lose network for 1-2 minutes several times a day since we added a new switch. Wi-Fi on the same floor also drops. First floor is fine.', environment: '3 managed switches, 1 firewall, 80 users, DHCP on Windows Server' },
    },
    'eng-pipeline': {
        title: 'Data Pipeline Agent', short: 'Pipeline Designer', engine: 'report', icon: 'pipeline', tone: 'emerald',
        desc: 'Designs an ETL pipeline with table schemas, transformations, data-quality checks and scheduling.',
        runLabel: 'Design the pipeline', steps: ['Map the sources', 'Model the tables', 'Design transforms', 'Add quality checks'],
        fields: [
            area('sources', 'Sources', 'Systems, formats, sample columns', { required: true, rows: 4 }),
            area('goal', 'What should the output answer?', 'Reports, freshness, who uses it', { required: true, rows: 3 }),
            text('stack', 'Tools you use', 'e.g. Airflow, dbt, BigQuery', { half: true }), text('volume', 'Volume', 'e.g. 5 GB per day', { half: true }),
        ],
        example: { sources: 'PostgreSQL orders database (orders, order_items, customers)\nGoogle Ads daily CSV export\nCustomer support tickets from a REST API', goal: 'Daily dashboard of revenue, ad spend and support load by city, ready by 7 am', stack: 'Airflow, dbt, BigQuery', volume: '5 GB per day' },
    },
    'eng-data': {
        title: 'Data Analysis Agent', short: 'Data Analysis', engine: 'report', icon: 'chart', tone: 'cyan',
        desc: 'Calculates statistics from your CSV, charts them and explains the trends and outliers.',
        runLabel: 'Analyze data', steps: DATA_STEPS,
        fields: DATA_FIELDS('e.g. Why did conversions fall?', 'Date,Visitors,Orders\n1 Dec,1200,34\n2 Dec,1310,29'),
        example: { data: 'Week,Visitors,Signups,Orders\nW1,12400,620,210\nW2,12900,655,224\nW3,13800,648,219\nW4,15100,702,205\nW5,16900,731,198\nW6,18200,745,190', question: 'Traffic is growing but orders are not. What does the data say?' },
    },
    'eng-slides': slides({
        title: 'Presentation Studio', short: 'Presentation Studio', tone: 'fuchsia',
        desc: 'Turns findings or designs into a slide deck with speaker notes, ready for PowerPoint.',
        audiences: ['Management', 'Client', 'Engineering team', 'Conference'], topic: 'e.g. Q3 performance review',
        example: { topic: 'Cutting machine downtime with preventive maintenance', audience: 'Management', count: 8, language: 'English', points: 'Current problem, proposed schedule, cost and benefit, next steps' },
    }),
    'eng-mech': {
        title: 'Mechanical Design Agent', short: 'Design & Materials', engine: 'report', icon: 'gear', tone: 'amber',
        desc: 'Works through a component: loads, material choice, sizing approach, manufacturing process and failure modes.',
        runLabel: 'Work on the design', steps: ['Define loads', 'Shortlist materials', 'Size the part', 'Check failure modes'],
        notice: ENGINEERING,
        fields: [
            text('part', 'Component', 'e.g. Motor mounting bracket', need),
            area('loads', 'Loads and dimensions', 'Forces, torque, speed, temperature, size limits', { required: true, rows: 4 }),
            text('material', 'Preferred material (optional)', 'e.g. Mild steel', { half: true }), text('quantity', 'Quantity', 'e.g. 500 per month', { half: true }),
            area('requirements', 'Other requirements', 'Safety factor, corrosion, weight, cost, standards', { rows: 3 }),
        ],
        example: { part: 'Mounting bracket for a 12 kg electric motor', loads: 'Static load 120 N, torque reaction 18 N·m, vibration at 25 Hz. Arm length 90 mm, plate width at most 60 mm.', material: 'Mild steel', quantity: '500 per month', requirements: 'Safety factor of 3, outdoor use, bolted to a frame with M8 bolts' },
    },
    'eng-civil': {
        title: 'Concrete Estimate Agent', short: 'Estimate & Quantity', engine: 'report', icon: 'building', tone: 'amber',
        desc: 'Calculates concrete volume, cement, sand and aggregate, then gives the work sequence and quality checks.',
        runLabel: 'Calculate estimate', steps: ['Calculate volume', 'Split materials', 'Plan the work', 'List quality checks'],
        notice: ENGINEERING,
        fields: [
            text('element', 'Element', 'e.g. Ground-floor slab', need),
            number('length', 'Length (m)', 0.1, 1000, 10), number('width', 'Width (m)', 0.1, 1000, 8), number('depth', 'Depth / thickness (mm)', 25, 5000, 125), number('nos', 'How many', 1, 1000, 1),
            { name: 'grade', label: 'Nominal mix', type: 'select', default: '1:1.5:3', options: [{ value: '1:3:6', label: 'M10 (1:3:6)' }, { value: '1:2:4', label: 'M15 (1:2:4)' }, { value: '1:1.5:3', label: 'M20 (1:1.5:3)' }], half: true },
            number('wastage', 'Wastage (%)', 0, 20, 3),
            area('site', 'Site conditions (optional)', 'Weather, access, pumping, soil', { rows: 3 }),
        ],
        example: { element: 'Ground-floor slab of a small house', length: 10, width: 8, depth: 125, nos: 1, grade: '1:1.5:3', wastage: 3, site: 'Hot, dry weather. Site mixer, no pump.' },
    },
    'eng-electrical': {
        title: 'Electrical Load Agent', short: 'Load & Protection', engine: 'report', icon: 'bolt', tone: 'amber',
        desc: 'Adds up your loads, calculates the design current, and lists circuits, protection and safety checks.',
        runLabel: 'Calculate load', steps: ['Add up loads', 'Calculate current', 'Group circuits', 'List safety checks'],
        notice: ENGINEERING,
        fields: [
            area('loads', 'Loads: name, quantity, watts each', 'LED light, 20, 12\nAir conditioner, 2, 1500', { required: true, rows: 7 }),
            { name: 'supply', label: 'Supply', type: 'select', half: true, default: '1', options: [{ value: '1', label: 'Single phase 230 V' }, { value: '3', label: 'Three phase 415 V' }] },
            number('demand', 'Demand factor (%)', 10, 100, 70), number('pf', 'Power factor (%)', 50, 100, 90),
            area('site', 'Building and notes (optional)', 'Use, floors, cable runs, earthing', { rows: 3 }),
        ],
        example: { loads: 'LED light, 30, 12\nCeiling fan, 10, 75\nAir conditioner 1.5 ton, 3, 1700\nSocket circuits, 6, 500\nWater pump, 1, 750', supply: '3', demand: 70, pf: 90, site: 'Two-floor office, distribution board on the ground floor, longest cable run 35 m' },
    },

    /* ═════════ Teacher ═════════ */
    'teach-lesson': {
        title: 'Lesson Plan Agent', short: 'Lesson Lab', engine: 'report', icon: 'lesson', tone: 'violet',
        desc: 'Creates a minute-by-minute lesson plan with activities, questions to ask and homework.',
        runLabel: 'Create lesson plan', steps: ['Set objectives', 'Plan activities', 'Write questions', 'Add homework'],
        fields: [
            text('topic', 'Topic', 'e.g. Photosynthesis', need),
            text('grade', 'Class', 'e.g. Class 7', { required: true, half: true }), text('subject', 'Subject', 'e.g. Science', { half: true }),
            number('minutes', 'Minutes', 20, 180, 40), number('students', 'Students', 1, 200, 35),
            area('notes', 'Your class (optional)', 'Prior knowledge, mixed levels, materials available', { rows: 3 }), LANGUAGE,
        ],
        example: { topic: 'Photosynthesis', grade: 'Class 7', subject: 'Science', minutes: 40, students: 35, language: 'English', notes: 'They know the parts of a plant. No lab, but we have a smart board and a school garden.' },
    },
    'teach-quiz': {
        title: 'Quiz & Question Paper Agent', short: 'Quiz Maker', engine: 'paper', icon: 'quiz', tone: 'blue',
        desc: 'Writes a printable MCQ paper with a separate answer key and explanations.',
        runLabel: 'Generate quiz', steps: ['Read topics', 'Write questions', 'Check answers', 'Build answer key'],
        fields: [
            text('subject', 'Subject and class', 'e.g. Class 8 Science', need),
            area('topics', 'Topics', 'One per line', { required: true, rows: 4 }),
            number('count', 'Questions', 5, 20, 10), number('minutes', 'Time (minutes)', 5, 120, 20),
            { name: 'difficulty', label: 'Difficulty', type: 'segmented', default: 'medium', options: [{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }, { value: 'mixed', label: 'Mixed' }] },
        ],
        example: { subject: 'Class 8 Science', topics: 'Force and pressure\nFriction\nSound', count: 10, minutes: 20, difficulty: 'mixed' },
    },
    'teach-grading': {
        title: 'Answer Grading Agent', short: 'Grading Assistant', engine: 'report', icon: 'grade', tone: 'emerald',
        desc: 'Suggests marks for a written answer against your marking scheme, with feedback for the student.',
        runLabel: 'Grade the answer', steps: ['Read marking scheme', 'Match the answer', 'Suggest marks', 'Write feedback'],
        notice: 'Suggested marks only. Please read the answer yourself before you record a grade.',
        fields: [
            area('question', 'Question', 'The question as asked', { required: true, rows: 3 }),
            number('marks', 'Maximum marks', 1, 100, 5),
            area('scheme', 'Marking scheme or model answer (optional)', 'Points expected and marks for each', { rows: 4 }),
            area('answer', 'Student’s answer', 'Paste or upload. Leave out the student’s name.', { required: true, rows: 7, fileUpload: true }),
        ],
        example: { question: 'Explain the water cycle.', marks: 5, scheme: 'Evaporation 1, condensation 1, precipitation 1, collection 1, mention of the sun as energy source 1', answer: 'The sun heats water in rivers and seas and it becomes vapour and goes up. In the sky it becomes cold and makes clouds. Then rain falls and the water goes in rivers again.' },
    },
    'teach-slides': slides({
        title: 'Classroom Presentation Studio', short: 'Presentation Studio', tone: 'fuchsia',
        desc: 'Creates classroom slides with speaker notes and questions, ready for PowerPoint.',
        audiences: ['Primary classes', 'Middle school', 'High school', 'College', 'Parents'], topic: 'e.g. The French Revolution',
        example: { topic: 'The solar system', audience: 'Middle school', count: 8, language: 'English', points: 'Order of the planets, one fun fact each, a quick quiz at the end' },
    }),
    'teach-timetable': {
        title: 'Class Timetable Agent', short: 'Class Planner', engine: 'report', icon: 'clock', tone: 'amber',
        desc: 'Makes a weekly timetable from your classes, periods and constraints.',
        runLabel: 'Make timetable', steps: ['Read classes', 'Place periods', 'Check clashes', 'Suggest improvements'],
        notice: 'Check the timetable for clashes before you share it.',
        fields: [
            area('classes', 'Classes and periods per week', '7A Maths, 5\n8B Maths, 4', { required: true, rows: 5 }),
            pick('days', 'Days', ['Monday to Friday', 'Monday to Saturday'], true), number('periods', 'Periods per day', 3, 10, 7),
            area('rules', 'Constraints (optional)', 'Free periods, lab days, no maths after lunch…', { rows: 3 }),
        ],
        example: { classes: '7A Maths, 5\n8B Maths, 5\n9A Physics, 4\n9A Physics lab, 1 (double period)', days: 'Monday to Friday', periods: 7, rules: 'Lunch after period 4. Lab only on Wednesday or Friday. Keep one free period every day.' },
    },
    'teach-analytics': {
        title: 'Student Analytics Agent', short: 'Student Analytics', engine: 'report', icon: 'chart', tone: 'cyan',
        desc: 'Calculates class averages from your marks sheet, ranks results and shows who needs help and where.',
        runLabel: 'Analyze marks', steps: ['Read marks', 'Calculate averages', 'Spot weak areas', 'Suggest support'],
        fields: DATA_FIELDS('e.g. Who needs extra help in maths?', 'Student,Maths,Science,English\nRoll 1,78,81,69\nRoll 2,45,52,61'),
        example: { data: 'Student,Maths,Science,English,Hindi\nRoll 1,78,81,69,74\nRoll 2,45,52,61,70\nRoll 3,91,88,84,79\nRoll 4,38,47,55,62\nRoll 5,66,59,72,80\nRoll 6,82,76,65,71\nRoll 7,51,44,68,73\nRoll 8,73,79,77,82', question: 'Who needs extra help, and in which subject?' },
    },
    'teach-curriculum': {
        title: 'Curriculum Knowledge Agent', short: 'Curriculum Hub', engine: 'report', icon: 'library', tone: 'rose',
        desc: 'Breaks a chapter or unit into concepts, common mistakes, teaching ideas and a pacing guide.',
        runLabel: 'Explore the unit', steps: ['Read the unit', 'List concepts', 'Find misconceptions', 'Suggest pacing'],
        fields: [
            text('unit', 'Chapter or unit', 'e.g. Linear equations in two variables', need),
            text('grade', 'Class and board', 'e.g. Class 9, CBSE', { half: true }), number('periods', 'Periods available', 1, 60, 10),
            area('syllabus', 'Syllabus text (optional)', 'Paste or upload the official syllabus so the plan follows it', { rows: 6, fileUpload: true }),
        ],
        example: { unit: 'Linear equations in two variables', grade: 'Class 9, CBSE', periods: 10, syllabus: '' },
    },
    'teach-planner': planner({
        desc: 'Fits paper checking, lesson prep and school events around your free hours, with calendar export.',
        goals: 'e.g. Prepare one activity a week',
        exampleDeadlines: [{ title: 'Check Class 8 answer sheets', inDays: 4, hours: 6, priority: 'high' }, { title: 'Prepare unit test paper', inDays: 7, hours: 3, priority: 'medium' }, { title: 'Annual day script', inDays: 14, hours: 5, priority: 'low' }],
    }),

    /* ═════════ Business: IT & software services ═════════ */
    'it-devops': {
        title: 'DevOps & Release Agent', short: 'DevOps & CI/CD', engine: 'report', icon: 'infinity', tone: 'violet',
        desc: 'Writes your CI/CD pipeline file, release checklist and rollback plan.',
        runLabel: 'Build release plan', steps: ['Read the stack', 'Design the pipeline', 'Write the config', 'Plan rollback'],
        fields: [
            text('app', 'Application and stack', 'e.g. Next.js + Node API + PostgreSQL', need),
            pick('ci', 'CI/CD tool', ['GitHub Actions', 'GitLab CI', 'Jenkins', 'Azure DevOps'], true), text('target', 'Deploy to', 'e.g. AWS ECS', { half: true }),
            area('needs', 'Requirements', 'Environments, tests, approvals, downtime limits', { rows: 4 }),
        ],
        example: { app: 'Next.js frontend with a Node.js API and PostgreSQL', ci: 'GitHub Actions', target: 'AWS ECS', needs: 'Staging and production. Run lint and tests on every pull request. Manual approval for production. No downtime.' },
    },
    'it-incident': {
        title: 'Incident & SLA Agent', short: 'Service Desk & SLAs', engine: 'report', icon: 'headset', tone: 'rose',
        desc: 'Sorts tickets by urgency, flags SLA risk and drafts root cause reports and client updates.',
        runLabel: 'Analyze', steps: ['Read tickets', 'Set priority', 'Find root cause', 'Draft updates'],
        fields: [
            { name: 'mode', label: 'What do you need?', type: 'segmented', default: 'Triage tickets', options: options(['Triage tickets', 'Root cause report']) },
            area('details', 'Tickets or incident details', 'One ticket per line, or the incident timeline', { required: true, rows: 8, fileUpload: true }),
            text('sla', 'SLA rules (optional)', 'e.g. P1 4 h, P2 8 h, P3 2 days'),
        ],
        example: { mode: 'Triage tickets', details: '#101 Payment page shows error 500 for all users, opened 2 hours ago\n#102 One user cannot reset password, opened yesterday\n#103 Reports page takes 40 seconds to load since Monday\n#104 Please change logo in footer\n#105 Orders are not syncing to the ERP since 9 am', sla: 'P1 4 hours, P2 8 hours, P3 2 days, P4 5 days' },
    },
    'it-pitch': slides({
        title: 'Client Presentation Studio', short: 'Client Presentation', tone: 'fuchsia',
        desc: 'Creates a client pitch deck covering the problem, architecture, plan and price, ready for PowerPoint.',
        audiences: ['Client management', 'Client technical team', 'Investors', 'Internal team'], topic: 'e.g. Cloud migration for a retail chain',
        example: { topic: 'Cloud migration proposal for a 40-store retail chain', audience: 'Client management', count: 9, language: 'English', points: 'Current on-site servers fail often. Phased move in 4 months. Support after go-live. Leave the price blank.' },
    }),
    'it-sprint': {
        title: 'Sprint & Resource Planner', short: 'Sprint Planner', engine: 'report', icon: 'kanban', tone: 'emerald',
        desc: 'Calculates your real sprint capacity and picks the stories that fit it.',
        runLabel: 'Plan the sprint', steps: ['Calculate capacity', 'Rank stories', 'Assign work', 'Check risks'],
        fields: [
            number('team', 'People', 1, 60, 5), number('days', 'Working days', 1, 30, 10), number('focus', 'Focus hours per day', 1, 10, 6), number('leave', 'Leave days (total)', 0, 100, 0),
            area('stories', 'Stories: name, hours', 'Login page, 16\nExport to Excel, 12', { required: true, rows: 7 }),
            text('goal', 'Sprint goal (optional)', 'e.g. Client demo on Friday'),
        ],
        example: { team: 4, days: 10, focus: 6, leave: 3, stories: 'Payment retry flow, 40\nAdmin role permissions, 32\nExport reports to Excel, 24\nFix slow dashboard query, 16\nEmail templates, 20\nMobile layout for orders, 45\nUpgrade Node version, 24\nAudit log, 36', goal: 'Payment retry must be ready for the client demo' },
    },
    'it-logs': {
        title: 'System Analytics Agent', short: 'System & Log Analytics', engine: 'report', icon: 'chart', tone: 'cyan',
        desc: 'Counts errors in your logs, finds repeating patterns and suggests the likely cause and fix.',
        runLabel: 'Analyze logs', steps: ['Read log lines', 'Count and group errors', 'Find likely cause', 'Suggest fixes'],
        fields: [
            area('logs', 'Logs', 'Paste log lines or upload a .txt file. Remove passwords, tokens and personal data.', { required: true, rows: 10, fileUpload: true }),
            text('context', 'What happened? (optional)', 'e.g. Site was slow from 10 to 11 am'),
        ],
        example: { logs: '2026-12-20 10:01:12 INFO api request GET /orders 200 120ms\n2026-12-20 10:02:40 WARN db pool usage 85%\n2026-12-20 10:03:05 WARN db pool usage 96%\n2026-12-20 10:03:21 ERROR db timeout acquiring connection after 30000ms\n2026-12-20 10:03:22 ERROR api request GET /orders 500 30012ms\n2026-12-20 10:03:40 ERROR db timeout acquiring connection after 30000ms\n2026-12-20 10:04:02 INFO job report-export started\n2026-12-20 10:04:10 ERROR db timeout acquiring connection after 30000ms\n2026-12-20 10:09:55 INFO job report-export finished 353s\n2026-12-20 10:10:12 INFO api request GET /orders 200 140ms', context: 'Orders page was down for about 7 minutes' },
    },
    'it-knowledge': {
        title: 'Architecture & Tech Knowledge Agent', short: 'Architecture & Runbooks', engine: 'report', icon: 'layers', tone: 'blue',
        desc: 'Designs a system architecture or writes a runbook your team can follow.',
        runLabel: 'Write it', steps: ['Read requirements', 'Choose components', 'Describe the flow', 'Write the runbook'],
        fields: [
            pick('kind', 'What do you need?', ['System architecture', 'Runbook', 'Onboarding guide for a project']),
            text('system', 'System', 'e.g. Order management platform', need),
            area('details', 'Requirements or existing setup', 'Users, integrations, hosting, limits', { required: true, rows: 6, fileUpload: true }),
        ],
        example: { kind: 'System architecture', system: 'Online clinic booking platform', details: '200 clinics, 20,000 bookings a day, SMS reminders, online payment, must work on slow mobile networks, small team of 4, prefer managed services' },
    },

    /* ═════════ Business: shared by many types ═════════ */
    'biz-proposal': {
        title: 'Client Proposal Agent', short: 'Proposals', engine: 'report', icon: 'proposal', tone: 'blue',
        desc: 'Writes a client-ready proposal with scope, deliverables, timeline and terms.',
        runLabel: 'Write proposal', steps: ['Understand the client', 'Define scope', 'Plan timeline', 'Write terms'],
        fields: [
            text('client', 'Client', 'Who is it for?', need), text('service', 'What you are offering', 'e.g. {offer}', need),
            area('needs', 'Client’s need', 'Problem, goals, what they told you', { required: true, rows: 4, fileUpload: true }),
            text('price', 'Price', 'e.g. ₹50,000 + GST', { half: true }), text('timeline', 'Timeline', 'e.g. 4 weeks', { half: true }), LANGUAGE,
        ],
        example: { client: '{customer}', service: '{offer}', needs: 'They want a reliable partner, clear pricing and a quick start. Their last provider missed deadlines and did not send updates.', price: '₹75,000 + GST', timeline: '4 weeks', language: 'English' },
    },
    'biz-marketing': {
        title: 'Marketing Content Agent', short: 'Marketing Studio', engine: 'report', icon: 'megaphone', tone: 'fuchsia',
        desc: 'Writes posts, ads, WhatsApp messages and a content calendar for your business.',
        runLabel: 'Create content', steps: ['Understand audience', 'Find the angle', 'Write content', 'Plan the calendar'],
        fields: [
            text('offer', 'What are you promoting?', 'e.g. {offer}', need), text('audience', 'Audience', 'e.g. {customer}', need),
            pick('channel', 'Channel', ['Instagram', 'Facebook', 'WhatsApp', 'LinkedIn', 'Google Ads', 'Email', 'Mix of channels'], true), LANGUAGE,
            area('details', 'Offer details (optional)', 'Price, dates, what makes you different', { rows: 3 }),
        ],
        example: { offer: '{offer}', audience: '{customer}', channel: 'Instagram', language: 'Hinglish', details: 'New-year offer until 15 January. Family-run business since 2012, quick replies on WhatsApp.' },
    },
    'biz-support': {
        title: 'Customer Reply Agent', short: 'Customer Support', engine: 'report', icon: 'message', tone: 'emerald',
        desc: 'Drafts replies to customer messages, reviews and complaints, and suggests how to stop repeat issues.',
        runLabel: 'Draft replies', steps: ['Read messages', 'Judge urgency', 'Write replies', 'Suggest fixes'],
        fields: [
            area('messages', 'Customer messages', 'One or more messages or reviews', { required: true, rows: 6, fileUpload: true }),
            area('policy', 'Your policy or facts (optional)', 'Refund rules, delivery time, what really happened', { rows: 3 }),
            pick('tone', 'Tone', ['Warm and friendly', 'Formal', 'Firm but polite'], true), LANGUAGE,
        ],
        example: { messages: '1. I paid 5 days ago and nobody has updated me. Very bad experience!\n2. Do you give a discount if I order again?\n3. 2-star review: Good quality but late.', policy: 'Orders are completed in 7 days. Repeat customers get 5% off.', tone: 'Warm and friendly', language: 'English' },
    },
    'biz-pricing': {
        title: 'Pricing & Profit Agent', short: 'Pricing & Profit', engine: 'report', icon: 'rupee', tone: 'amber',
        desc: 'Calculates margin, monthly profit and break-even, then compares price options.',
        runLabel: 'Calculate profit', steps: ['Calculate margin', 'Find break-even', 'Compare prices', 'Suggest a price'],
        fields: [
            text('item', 'Product or service', 'e.g. {offer}', need),
            number('cost', 'Cost per unit (₹)', 0, 1e9, 600), number('price', 'Selling price (₹)', 1, 1e9, 1000), number('units', 'Units per month', 1, 1e7, 100), number('fixed', 'Fixed cost per month (₹)', 0, 1e9, 20000),
            area('market', 'Competitors or goals (optional)', 'Competitor prices, discount plans, target profit', { rows: 3 }),
        ],
        example: { item: '{offer}', cost: 620, price: 999, units: 140, fixed: 32000, market: 'Two competitors sell at ₹899 and ₹1,199. I want ₹35,000 profit a month.' },
    },
    'biz-data': {
        title: 'Business Analytics Agent', short: 'Business Analytics', engine: 'report', icon: 'chart', tone: 'cyan',
        desc: 'Calculates totals and trends from your sales or expense sheet and tells you what to act on.',
        runLabel: 'Analyze data', steps: DATA_STEPS,
        fields: DATA_FIELDS('e.g. Why is profit falling?', 'Month,Sales,Expenses\nJan,210000,160000\nFeb,225000,181000'),
        example: { data: 'Month,Sales,Expenses,New customers\nMay,210000,160000,42\nJun,225000,181000,45\nJul,218000,186000,38\nAug,247000,198000,51\nSep,262000,221000,55\nOct,310000,248000,71', question: 'Sales are rising. Is profit rising too, and what should I watch?' },
    },
    'biz-pitch': slides({
        title: 'Presentation Studio', short: 'Presentation Studio', tone: 'violet',
        desc: 'Creates a pitch or meeting deck with speaker notes, ready for PowerPoint.',
        audiences: ['Clients', 'Investors / bank', 'Team', 'Partners'], topic: 'e.g. Why choose us',
        example: { topic: 'Introducing our {offer}', audience: 'Clients', count: 8, language: 'English', points: 'Who we are, the problem we solve, how we work, next steps' },
    }),
    'biz-planner': planner({
        desc: 'Fits deliveries, payments and follow-ups around your free hours, with calendar export.',
        goals: 'e.g. Call two old customers every day',
        exampleDeadlines: [{ title: 'GST filing papers', inDays: 6, hours: 4, priority: 'high' }, { title: 'New price list', inDays: 9, hours: 3, priority: 'medium' }, { title: 'Follow up pending payments', inDays: 3, hours: 2, priority: 'high' }],
    }),
    'biz-listing': {
        title: 'Product Listing Agent', short: 'Product Listings', engine: 'report', icon: 'tag', tone: 'blue',
        desc: 'Writes titles, bullet points, descriptions and search keywords for marketplaces and your website.',
        runLabel: 'Write listing', steps: ['Read product facts', 'Find keywords', 'Write the listing', 'List missing details'],
        fields: [
            text('product', 'Product', 'e.g. {offer}', need),
            pick('platform', 'Platform', ['Amazon', 'Flipkart', 'Meesho', 'Own website', 'IndiaMART', 'Instagram shop'], true), LANGUAGE,
            area('facts', 'Product facts', 'Material, size, colour, price, what is in the box', { required: true, rows: 5, fileUpload: true }),
        ],
        example: { product: '{offer}', platform: 'Amazon', language: 'English', facts: 'Made in India. Price ₹999. Pack of 1. For {customer}. 7-day replacement.' },
    },
    'biz-inventory': {
        title: 'Inventory & Reorder Agent', short: 'Inventory', engine: 'report', icon: 'boxes', tone: 'emerald',
        desc: 'Calculates how many days your stock will last, when to reorder and how much to buy.',
        runLabel: 'Check my stock', steps: ['Read stock list', 'Calculate days left', 'Find reorder points', 'Plan purchases'],
        fields: [
            area('stock', 'Items: name, stock, sold per day, supplier days', 'Item A, 120, 8, 10\nItem B, 40, 1, 7', { required: true, rows: 7, fileUpload: true }),
            number('safety', 'Safety stock (days)', 0, 90, 5), number('cover', 'Buy enough for (days)', 1, 365, 30),
            area('notes', 'Season or notes (optional)', 'Festivals, slow items, storage limits', { rows: 2 }),
        ],
        example: { stock: 'Item A, 120, 8, 10\nItem B, 340, 6, 7\nItem C, 25, 4, 12\nItem D, 600, 2, 15\nItem E, 90, 5, 9', safety: 5, cover: 30, notes: 'Festival season starts in three weeks and sales usually rise.' },
    },

    /* ═════════ Business: one special agent per type ═════════ */
    'biz-strategy': {
        title: 'Business Strategy Agent', short: 'Strategy', engine: 'report', icon: 'compass', tone: 'violet',
        desc: 'Looks at your situation and gives you a focused 90-day growth plan.',
        runLabel: 'Build my plan', steps: ['Read the situation', 'Find the bottleneck', 'Choose priorities', 'Write the 90-day plan'],
        fields: [text('business', 'Your business', 'What do you do?', need), area('situation', 'Current situation', 'Customers, sales, team, problems', { required: true, rows: 5 }), text('goal', 'Goal', 'e.g. Double monthly orders', need)],
        example: { business: '{offer}', situation: 'Most customers come from referrals. Two people in the team. Sales are flat for six months and payments come late.', goal: 'Grow monthly sales by 40% without hiring more than one person' },
    },
    'sig-consulting': {
        title: 'Client Diagnosis & Roadmap Agent', short: 'Client Diagnosis', engine: 'report', icon: 'compass', tone: 'violet',
        desc: 'Structures a client problem, builds hypotheses and gives a phased roadmap.',
        runLabel: 'Diagnose', steps: ['Frame the problem', 'Build an issue tree', 'Form hypotheses', 'Write the roadmap'],
        fields: [text('client', 'Client and industry', 'e.g. 3-store pharmacy chain', need), area('problem', 'Problem and facts', 'What is happening, numbers you have', { required: true, rows: 6, fileUpload: true }), text('outcome', 'Outcome wanted', 'e.g. Cut costs by 10%')],
        example: { client: 'Family-owned bakery chain with 6 outlets', problem: 'Revenue up 12% but profit down. Wastage is not measured. Each outlet orders on its own. Staff turnover is high.', outcome: 'Restore profit within two quarters' },
    },
    'sig-marketing': {
        title: 'Campaign Planner Agent', short: 'Campaign Planner', engine: 'report', icon: 'megaphone', tone: 'violet',
        desc: 'Plans a client campaign: message, channels, budget split, calendar and what to measure.',
        runLabel: 'Plan campaign', steps: ['Read the brief', 'Set the message', 'Split the budget', 'Build the calendar'],
        fields: [text('client', 'Client and product', 'e.g. New café in Pune', need), number('budget', 'Budget (₹)', 1000, 1e9, 50000), number('weeks', 'Weeks', 1, 52, 4), area('brief', 'Brief', 'Goal, audience, past results, must-haves', { required: true, rows: 5, fileUpload: true })],
        example: { client: 'New café near a college in Pune', budget: 60000, weeks: 4, brief: 'Goal is 40 extra customers a day. Students and young office workers. Good interiors, weak evening sales. No past ads.' },
    },
    'sig-finance': {
        title: 'Compliance & Client Checklist Agent', short: 'Compliance Checklist', engine: 'report', icon: 'scale', tone: 'violet',
        desc: 'Lists the filings, documents and questions for a client, and drafts the document request message.',
        runLabel: 'Build checklist', steps: ['Read client profile', 'List obligations', 'List documents', 'Draft the message'], notice: FINANCE,
        fields: [text('client', 'Client type', 'e.g. Private limited company, trading', need), pick('work', 'Work', ['GST returns', 'Income tax return', 'Annual accounts', 'New registration', 'Payroll & TDS'], true), text('period', 'Period', 'e.g. FY 2025-26', { half: true }), area('details', 'Details', 'Turnover, employees, states, special cases', { required: true, rows: 5 })],
        example: { client: 'Private limited company trading in furniture', work: 'GST returns', period: 'October to December 2026', details: 'Registered in Maharashtra, sells to two other states, some exports, about 60 invoices a month, records in Excel' },
    },
    'sig-education': {
        title: 'Course & Batch Builder Agent', short: 'Course Builder', engine: 'report', icon: 'lesson', tone: 'violet',
        desc: 'Designs a course week by week, with tests, batch plan and an outline you can sell.',
        runLabel: 'Build course', steps: ['Set outcomes', 'Plan modules', 'Add tests', 'Write the outline'],
        fields: [text('course', 'Course', 'e.g. Spoken English for beginners', need), text('learners', 'Learners', 'e.g. Class 10 students', need), number('weeks', 'Weeks', 1, 104, 8), number('hours', 'Hours per week', 1, 40, 4), area('notes', 'Notes (optional)', 'Syllabus, fees, online or offline', { rows: 4, fileUpload: true })],
        example: { course: 'Spoken English for beginners', learners: 'College students from Hindi-medium schools', weeks: 8, hours: 5, notes: 'Offline, 20 students a batch, lots of speaking practice, small test every two weeks' },
    },
    'sig-healthcare': {
        title: 'Wellness Programme Agent', short: 'Programme Builder', engine: 'report', icon: 'heart', tone: 'violet',
        desc: 'Designs a service package or wellness programme with sessions, screening questions and follow-up.',
        runLabel: 'Build programme', steps: ['Define the client', 'Plan sessions', 'Add screening', 'Plan follow-up'],
        notice: 'Not medical advice. A qualified health professional must approve the programme and screen each client.',
        fields: [text('programme', 'Programme', 'e.g. Back-pain relief yoga', need), text('clients', 'Clients', 'e.g. Office workers, 30-50', need), number('weeks', 'Weeks', 1, 52, 6), number('sessions', 'Sessions per week', 1, 7, 3), area('notes', 'Your team and facilities', 'Who runs it, equipment, price', { rows: 3 })],
        example: { programme: 'Desk-worker posture and mobility programme', clients: 'Office workers aged 30-50', weeks: 6, sessions: 3, notes: 'Run by one physiotherapist and one yoga teacher. Studio with 12 mats. Group sessions.' },
    },
    'sig-realestate': {
        title: 'Property Listing Agent', short: 'Property Listings', engine: 'report', icon: 'home', tone: 'violet',
        desc: 'Writes a property listing, WhatsApp pitch, site-visit questions and a document checklist.',
        runLabel: 'Create listing', steps: ['Read property facts', 'Find buyers', 'Write the listing', 'Prepare the visit'], notice: 'Check title, approvals and RERA details yourself before publishing.',
        fields: [text('property', 'Property', 'e.g. 2 BHK flat, 950 sq ft', need), text('location', 'Location', 'Area and city', need), text('price', 'Price or rent', 'e.g. ₹68 lakh', { half: true }), pick('deal', 'Deal', ['Sale', 'Rent', 'Lease (commercial)'], true), area('facts', 'Facts', 'Floor, parking, age, facing, nearby places', { required: true, rows: 5 })],
        example: { property: '2 BHK flat, 950 sq ft', location: 'Gomti Nagar, Lucknow', price: '₹68 lakh', deal: 'Sale', facts: '3rd floor with lift, one covered parking, 6 years old, east facing, 10 minutes from the metro, society with power backup' },
    },
    'sig-travel': {
        title: 'Itinerary Builder Agent', short: 'Itinerary Builder', engine: 'report', icon: 'plane', tone: 'violet',
        desc: 'Creates a day-by-day itinerary with inclusions, packing notes and a quote message for the guest.',
        runLabel: 'Build itinerary', steps: ['Read guest needs', 'Plan the route', 'Fill each day', 'Write the quote'], notice: 'Confirm timings, permits, availability and prices with suppliers before you quote.',
        fields: [text('destination', 'Destination', 'e.g. Kashmir', need), number('days', 'Days', 1, 30, 5), number('people', 'People', 1, 200, 4), text('when', 'When', 'e.g. March', { half: true }), text('budget', 'Budget', 'e.g. ₹80,000 total', { half: true }), area('guests', 'Guests and wishes', 'Ages, food, pace, must-see places', { rows: 4 })],
        example: { destination: 'Srinagar, Gulmarg and Pahalgam', days: 6, people: 4, when: 'March', budget: '₹1,20,000 total', guests: 'Couple with parents aged 65+, vegetarian, slow pace, want a houseboat night' },
    },
    'sig-legal': {
        title: 'Contract & Notice Drafting Agent', short: 'Legal Drafting', engine: 'report', icon: 'scale', tone: 'violet',
        desc: 'Drafts agreements and notices from your facts and lists the points still to be decided.',
        runLabel: 'Draft document', steps: ['Read the facts', 'Choose clauses', 'Draft', 'List open points'], notice: LEGAL,
        fields: [pick('doc', 'Document', ['Service agreement', 'Non-disclosure agreement', 'Rent agreement', 'Legal notice', 'Employment contract', 'Partnership deed']), area('parties', 'Parties', 'Who they are. Use roles instead of ID numbers.', { required: true, rows: 2 }), area('facts', 'Facts and terms', 'Dates, amounts, duties, special conditions', { required: true, rows: 6, fileUpload: true }), text('place', 'Governing law / place', 'e.g. Delhi, India')],
        example: { doc: 'Service agreement', parties: 'A design studio (service provider) and a restaurant company (client)', facts: 'Brand design for ₹1,50,000, 50% advance, three rounds of changes, delivery in 6 weeks, rights pass to the client after full payment', place: 'Delhi, India' },
    },
    'sig-logistics': {
        title: 'Route & Dispatch Agent', short: 'Route & Dispatch', engine: 'report', icon: 'truck', tone: 'violet',
        desc: 'Groups deliveries into trips, orders the stops and writes driver and customer messages.',
        runLabel: 'Plan dispatch', steps: ['Read deliveries', 'Group by area', 'Order the stops', 'Write messages'], notice: 'The agent has no live map or traffic data. Check distances and timings before dispatch.',
        fields: [area('deliveries', 'Deliveries', 'Place, load, time window. One per line.', { required: true, rows: 7, fileUpload: true }), text('base', 'Starting point', 'e.g. Okhla warehouse', need), area('vehicles', 'Vehicles and drivers', 'e.g. 2 Tata Ace, 1 ton each', { required: true, rows: 2 })],
        example: { deliveries: 'Noida Sector 62, 300 kg, before 12\nGhaziabad Indirapuram, 250 kg, any time\nGurugram Sector 29, 500 kg, 2 to 5 pm\nLajpat Nagar, 120 kg, before 11\nNoida Sector 18, 200 kg, after 1 pm', base: 'Okhla warehouse, Delhi', vehicles: '2 Tata Ace, 750 kg each, 2 drivers, 9 am to 7 pm' },
    },
    'sig-ecommerce': {
        title: 'Store Growth Auditor', short: 'Store Audit', engine: 'report', icon: 'store', tone: 'violet',
        desc: 'Audits your store funnel and gives you fixes for traffic, conversion and repeat orders.',
        runLabel: 'Audit my store', steps: ['Read store numbers', 'Find the leak', 'Rank fixes', 'Plan experiments'],
        fields: [text('store', 'Store and products', 'e.g. Home décor on Shopify', need), number('visitors', 'Visitors per month', 0, 1e9, 10000), number('orders', 'Orders per month', 0, 1e8, 150), number('aov', 'Average order (₹)', 1, 1e8, 900), number('returns', 'Returns (%)', 0, 100, 8), area('problems', 'What is happening?', 'Ads, reviews, delivery, checkout', { rows: 4 })],
        example: { store: 'Home décor on our own website and Amazon', visitors: 14000, orders: 168, aov: 1150, returns: 11, problems: 'Many people add to cart but do not pay. Cash on delivery orders are often refused. Instagram brings most visitors.' },
    },
    'sig-manufacturing': {
        title: 'Production Planner Agent', short: 'Production Planner', engine: 'report', icon: 'factory', tone: 'violet',
        desc: 'Calculates how long your orders take on your capacity and plans the sequence, checks and risks.',
        runLabel: 'Plan production', steps: ['Read orders', 'Calculate load', 'Set the sequence', 'Add quality checks'],
        fields: [area('orders', 'Orders: product, quantity, units per hour', 'Bracket A, 2000, 80\nCover B, 900, 45', { required: true, rows: 6 }), number('machines', 'Lines / machines', 1, 500, 2), number('hours', 'Hours per day', 1, 24, 8), number('efficiency', 'Efficiency (%)', 10, 100, 80), area('notes', 'Due dates and limits', 'Due dates, material delays, staff', { rows: 3 })],
        example: { orders: 'Bracket A, 2000, 80\nCover B, 900, 45\nHinge C, 3000, 120', machines: 2, hours: 8, efficiency: 80, notes: 'Cover B is due in 3 working days. Raw material for Hinge C arrives in 2 days.' },
    },
    'sig-food': {
        title: 'Recipe Costing Agent', short: 'Recipe Costing', engine: 'report', icon: 'food', tone: 'violet',
        desc: 'Calculates the food cost of a dish, suggests a price and gives ideas to cut waste.',
        runLabel: 'Cost this dish', steps: ['Add up ingredients', 'Calculate food cost', 'Compare prices', 'Suggest savings'],
        fields: [text('dish', 'Dish', 'e.g. Paneer butter masala', need), area('ingredients', 'Ingredients: name, cost for this batch (₹)', 'Paneer, 320\nButter, 60', { required: true, rows: 7 }), number('portions', 'Portions in the batch', 1, 10000, 8), number('price', 'Selling price per portion (₹)', 1, 1e6, 220), number('target', 'Target food cost (%)', 5, 90, 30), area('notes', 'Notes (optional)', 'Packing, delivery app commission, waste', { rows: 2 })],
        example: { dish: 'Paneer butter masala', ingredients: 'Paneer, 340\nTomato and onion, 90\nButter and cream, 130\nCashew, 80\nSpices and oil, 60\nGas, 40', portions: 8, price: 240, target: 30, notes: 'About 40% of orders come from delivery apps. Packing costs ₹12 a portion.' },
    },
    'sig-fashion': {
        title: 'Collection Planner Agent', short: 'Collection Planner', engine: 'report', icon: 'shirt', tone: 'violet',
        desc: 'Plans a collection: theme, styles, fabrics, size ratio, production dates and launch.',
        runLabel: 'Plan collection', steps: ['Set the theme', 'Choose styles', 'Plan sizes', 'Set launch dates'],
        fields: [text('collection', 'Collection', 'e.g. Summer cotton kurtas', need), text('buyer', 'Buyer', 'e.g. Working women, 25-40', need), number('styles', 'Styles', 1, 100, 8), number('pieces', 'Total pieces', 1, 1e6, 400), area('notes', 'Price range, fabric, past sales', 'What sold well, budget, launch date', { rows: 4 })],
        example: { collection: 'Summer cotton kurtas', buyer: 'Working women aged 25-40', styles: 8, pieces: 480, notes: 'Price ₹899 to ₹1,499. M and L sold fastest last year. Launch in the first week of March.' },
    },
    'sig-electronics': {
        title: 'Spec & Warranty Agent', short: 'Specs & Warranty', engine: 'report', icon: 'chip', tone: 'violet',
        desc: 'Turns raw specs into a comparison sheet, buying guide, troubleshooting steps and warranty text.',
        runLabel: 'Create product kit', steps: ['Read specs', 'Compare models', 'Write the guide', 'Write warranty text'],
        fields: [text('product', 'Product', 'e.g. Wireless earbuds X2', need), area('specs', 'Specifications', 'Battery, ports, range, what is in the box', { required: true, rows: 6, fileUpload: true }), text('rival', 'Compare with (optional)', 'Your other model or a competitor, with its specs'), text('warranty', 'Warranty', 'e.g. 1 year, no water damage')],
        example: { product: 'Wireless earbuds X2', specs: 'Bluetooth 5.3, 6 hours per charge, 24 hours with case, USB-C, IPX4, 10 mm drivers, touch controls, ₹1,499', rival: 'Our X1: Bluetooth 5.0, 4 hours, micro-USB, no water rating, ₹999', warranty: '1 year, does not cover water or physical damage' },
    },
    'sig-fmcg': {
        title: 'Distribution & Scheme Agent', short: 'Distribution Planner', engine: 'report', icon: 'network', tone: 'violet',
        desc: 'Plans distributor coverage, retailer schemes and beat plans for a territory.',
        runLabel: 'Plan distribution', steps: ['Read the territory', 'Set targets', 'Design the scheme', 'Plan the beats'],
        fields: [text('product', 'Product', 'e.g. 50 g namkeen pack', need), text('territory', 'Territory', 'e.g. Kanpur city', need), number('outlets', 'Outlets now', 0, 1e6, 200), number('target', 'Target outlets', 1, 1e6, 500), number('reps', 'Salespeople', 1, 5000, 4), number('calls', 'Shop visits per person per day', 1, 100, 25), area('notes', 'Margins, competitors, problems', 'Distributor and retailer margin, credit, returns', { rows: 3 })],
        example: { product: '₹10 namkeen packs', territory: 'Kanpur city', outlets: 220, target: 600, reps: 4, calls: 30, notes: 'Retailer margin 15%, competitor gives 18%. Shops ask for credit. Monsoon returns are high.' },
    },
    'sig-crafts': {
        title: 'Craft Story & Export Agent', short: 'Craft Story & Export', engine: 'report', icon: 'palette', tone: 'violet',
        desc: 'Writes the story behind your craft, a buyer catalogue entry and an export enquiry reply.',
        runLabel: 'Tell the story', steps: ['Read craft facts', 'Write the story', 'Build the catalogue entry', 'Prepare for buyers'],
        fields: [text('craft', 'Craft or product', 'e.g. Blue pottery vases', need), area('facts', 'How it is made', 'Place, artisan, material, time, size, price', { required: true, rows: 5 }), text('buyer', 'Buyer', 'e.g. Home stores in Europe', need), area('notes', 'Order limits (optional)', 'Minimum order, packing, lead time', { rows: 2 })],
        example: { craft: 'Hand-painted blue pottery vases', facts: 'Made in Jaipur by a family workshop of 7 people. Quartz-based clay, natural colours, 10 days a batch, 20 cm tall, ₹850 each', buyer: 'Small home stores in Europe', notes: 'Minimum order 50 pieces, 30 days lead time, foam and double-box packing' },
    },
    'sig-agri': {
        title: 'Crop & Market Agent', short: 'Crop & Market', engine: 'report', icon: 'leaf', tone: 'violet',
        desc: 'Makes a crop calendar, input checklist, selling options and a risk plan for your farm.',
        runLabel: 'Plan the crop', steps: ['Read farm details', 'Build the calendar', 'List inputs', 'Plan selling'], notice: 'Confirm varieties, doses and dates with your local agriculture officer or KVK. The agent has no live weather or mandi prices.',
        fields: [text('crop', 'Crop', 'e.g. Tomato', need), text('location', 'District and state', 'e.g. Nashik, Maharashtra', need), number('area', 'Area (acres)', 0.1, 100000, 2), text('season', 'Season / sowing month', 'e.g. January', { half: true }), pick('water', 'Water', ['Drip', 'Canal', 'Borewell', 'Rain-fed'], true), area('notes', 'Soil, past problems, buyers', 'What went wrong last time, where you sell', { rows: 4 })],
        example: { crop: 'Tomato', location: 'Nashik, Maharashtra', area: 2, season: 'January', water: 'Drip', notes: 'Black soil. Leaf curl last year. I sell at the local mandi and prices fell at harvest.' },
    },
    'sig-saas': {
        title: 'Product Spec & Roadmap Agent', short: 'Product Roadmap', engine: 'report', icon: 'cloud', tone: 'violet',
        desc: 'Turns feedback into ranked features, a product spec with user stories and a release plan.',
        runLabel: 'Build roadmap', steps: ['Read feedback', 'Rank features', 'Write the spec', 'Plan releases'],
        fields: [text('product', 'Product', 'e.g. Invoicing app for shops', need), area('feedback', 'Feedback and ideas', 'Requests, complaints, churn reasons', { required: true, rows: 7, fileUpload: true }), text('goal', 'Goal this quarter', 'e.g. Reduce churn'), number('devs', 'Developers', 1, 500, 3)],
        example: { product: 'Invoicing app for small shops', feedback: 'Want WhatsApp sharing of invoices (18 requests)\nApp is slow with over 1000 items (9)\nNeed Hindi language (14)\nTwo-user login (7)\nPeople leave after the free trial because setup takes long', goal: 'Turn more free trials into paid plans', devs: 3 },
    },
    'sig-pharma': {
        title: 'Pharma Operations & Quality Agent', short: 'Quality & Compliance', engine: 'report', icon: 'pill', tone: 'violet',
        desc: 'Writes SOPs, storage and expiry checks, deviation reports and audit checklists.',
        runLabel: 'Prepare document', steps: ['Read the situation', 'Choose the format', 'Write steps', 'List audit points'], notice: 'Must be checked by your qualified person against current GMP/GDP rules and your licence conditions.',
        fields: [pick('doc', 'Document', ['Standard operating procedure', 'Deviation report (CAPA)', 'Audit checklist', 'Storage & expiry control plan', 'Recall plan']), text('area', 'Area or product', 'e.g. Cold-chain store', need), area('details', 'Details', 'What happened or what the process is', { required: true, rows: 6, fileUpload: true })],
        example: { doc: 'Deviation report (CAPA)', area: 'Cold-chain store, 2-8 °C', details: 'Temperature reached 11 °C for 40 minutes on Sunday night after a power cut. Generator started late. 3 cartons of vaccines inside. Alarm message went to a phone that was switched off.' },
    },
} satisfies Record<string, ProDef>

export type ProToolId = keyof typeof PRO_TOOLS
export const PRO_TOOL_IDS = Object.keys(PRO_TOOLS) as ProToolId[]
