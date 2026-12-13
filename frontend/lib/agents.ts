import {
    BookOpen, CalendarCheck, ListChecks, Layers, LineChart, Lightbulb,
    FileSearch, ClipboardList, Pill, Quote, Languages, ShieldCheck,
    Bug, TestTube2, FileCode2, GitPullRequest, Gauge, Network,
    NotebookPen, FileSpreadsheet, CheckCheck, Users, Wand2, Accessibility,
    Search, Presentation, Calculator, Map, Target, Mail,
    type LucideIcon,
} from 'lucide-react'
import { AGENT_LINKS, type AgentSlug } from '@/lib/site'

export type AgentPage = {
    slug: AgentSlug
    name: string
    people: string
    live: boolean
    gradient: string
    accent: string // hex for glows and canvas
    title: string
    highlight: string
    subtitle: string
    tasks: { prompt: string; steps: string[]; result: string }[]
    capabilities: { icon: LucideIcon; title: string; text: string }[]
    prompts: string[]
    faq: { q: string; a: string }[]
}

export const AGENT_PAGES: Record<AgentSlug, AgentPage> = {
    student: {
        slug: 'student', name: 'Student Agent', people: 'students', live: true,
        gradient: 'from-violet-500 via-indigo-500 to-blue-500', accent: '#7c3aed',
        title: 'Your tutor, planner and', highlight: 'exam coach.',
        subtitle: 'Tell it what you need to learn. It explains, plans your revision, makes practice tests and keeps you on track until exam day.',
        tasks: [
            { prompt: 'Prepare me for Friday’s physics exam', steps: ['Reading your syllabus', 'Building a 4-day plan', 'Writing 20 practice MCQs', 'Setting revision reminders'], result: 'Study plan + quiz ready' },
            { prompt: 'Explain integration like I’m new to it', steps: ['Starting from slopes and areas', 'Working 3 examples step by step', 'Adding 5 practice problems'], result: 'Lesson + practice set ready' },
            { prompt: 'Turn my biology notes into flashcards', steps: ['Reading your notes', 'Finding key terms', 'Writing 40 flashcards'], result: '40 flashcards ready' },
        ],
        capabilities: [
            { icon: BookOpen, title: 'Explains any topic', text: 'From basics to advanced, in simple words and with examples that match your level.' },
            { icon: CalendarCheck, title: 'Plans your revision', text: 'Day-by-day study plans built around your exam dates and the topics you find hardest.' },
            { icon: ListChecks, title: 'Makes practice tests', text: 'MCQs, short answers and full mock papers, with answers and explanations.' },
            { icon: Layers, title: 'Flashcards from notes', text: 'Paste notes or a chapter and get flashcards and summaries in seconds.' },
            { icon: LineChart, title: 'Tracks your progress', text: 'See what you have covered and what needs another round before the exam.' },
            { icon: Lightbulb, title: 'Helps with assignments', text: 'Outlines, feedback on drafts and better structure, while the work stays yours.' },
        ],
        prompts: ['Make a 7-day board exam plan', 'Quiz me on organic chemistry', 'Explain recursion simply', 'Summarise chapter 5', 'Check my essay structure', 'Solve this step by step', 'Make flashcards for history', 'What should I revise today?', 'Create a mock paper', 'Explain photosynthesis with a diagram'],
        faq: [
            { q: 'Is the Student Agent free?', a: 'Yes. You can sign up, choose Student and start giving it tasks on the free plan.' },
            { q: 'Will it just do my homework for me?', a: 'It is built to help you learn: it explains, plans, tests you and gives feedback. How you use it is up to you and your school’s rules.' },
            { q: 'Which subjects does it cover?', a: 'Any subject you can describe: maths, sciences, languages, commerce, coding and more, from school level to university.' },
        ],
    },
    doctor: {
        slug: 'doctor', name: 'Doctor Agent', people: 'doctors', live: false,
        gradient: 'from-emerald-500 via-teal-500 to-cyan-500', accent: '#10b981',
        title: 'Clinical research and paperwork,', highlight: 'done faster.',
        subtitle: 'Summarise new guidelines, draft notes and letters, and check what the literature says, so you spend more time with patients.',
        tasks: [
            { prompt: 'Summarise the latest diabetes guidelines', steps: ['Finding the newest guideline', 'Reading the key changes', 'Writing a one-page summary', 'Adding source links'], result: 'Guideline summary ready' },
            { prompt: 'Draft a referral letter for this case', steps: ['Reading your case notes', 'Structuring the letter', 'Checking for missing details'], result: 'Referral letter drafted' },
            { prompt: 'What does recent research say on this drug?', steps: ['Searching recent studies', 'Comparing results', 'Listing limitations'], result: 'Evidence brief with sources' },
        ],
        capabilities: [
            { icon: FileSearch, title: 'Literature in minutes', text: 'Finds and summarises studies and guidelines, with links so you can check every claim.' },
            { icon: ClipboardList, title: 'Notes and letters', text: 'Drafts discharge summaries, referral letters and patient instructions from your notes.' },
            { icon: Pill, title: 'Drug information', text: 'Pulls together dosing, interactions and contraindications from reference sources.' },
            { icon: Quote, title: 'Cites its sources', text: 'Every answer points back to where it came from, so you stay in control of decisions.' },
            { icon: Languages, title: 'Patient-friendly language', text: 'Rewrites instructions in plain English or Hindi that patients actually understand.' },
            { icon: ShieldCheck, title: 'Assists, never decides', text: 'Designed to support clinical judgement, not replace it. You review everything.' },
        ],
        prompts: ['Summarise new hypertension guidelines', 'Draft discharge instructions', 'Explain this lab report simply', 'Compare two treatment options', 'Write a referral letter', 'Find recent trials on this drug', 'Make a patient leaflet in Hindi', 'List red-flag symptoms for headache'],
        faq: [
            { q: 'When will the Doctor Agent launch?', a: 'It is in development now. Join the waitlist and we will email you as soon as it opens.' },
            { q: 'Does it give diagnoses?', a: 'No. It helps with research, documentation and communication. Clinical decisions always stay with you.' },
            { q: 'Can I use it today?', a: 'Yes, Chat Mode is available to everyone right now for general questions and drafting.' },
        ],
    },
    engineer: {
        slug: 'engineer', name: 'Engineer Agent', people: 'engineers', live: false,
        gradient: 'from-sky-500 via-blue-500 to-indigo-600', accent: '#3b82f6',
        title: 'Ships code, fixes bugs and', highlight: 'writes the docs.',
        subtitle: 'Paste a stack trace or describe a feature. It finds the cause, writes the fix with tests and explains what changed.',
        tasks: [
            { prompt: 'Fix the memory leak in our cache', steps: ['Reading the stack trace', 'Profiling memory usage', 'Writing the patch', 'Adding regression tests'], result: 'Fix + tests ready' },
            { prompt: 'Why is the checkout API slow?', steps: ['Reading the handler', 'Spotting the N+1 query', 'Proposing an index and a join'], result: 'Root cause + fix found' },
            { prompt: 'Document this module for new hires', steps: ['Reading the code', 'Mapping the data flow', 'Writing the README'], result: 'Docs written' },
        ],
        capabilities: [
            { icon: Bug, title: 'Debugs from traces', text: 'Give it an error or a stack trace and it narrows down the cause, step by step.' },
            { icon: FileCode2, title: 'Writes real code', text: 'Features, scripts and refactors in the language and style your project already uses.' },
            { icon: TestTube2, title: 'Adds tests', text: 'Unit and integration tests for new code and for the bug you just fixed.' },
            { icon: GitPullRequest, title: 'Reviews changes', text: 'Points out bugs, edge cases and simpler ways to write a change before you merge.' },
            { icon: Gauge, title: 'Finds slow code', text: 'Spots slow queries, extra work and memory problems, and suggests the fix.' },
            { icon: Network, title: 'Explains systems', text: 'Turns an unfamiliar codebase into a clear map of what talks to what.' },
        ],
        prompts: ['Fix this stack trace', 'Write tests for this function', 'Review my pull request', 'Explain this regex', 'Convert this to TypeScript', 'Why is this query slow?', 'Write a README', 'Design a REST API for orders', 'Refactor this into smaller functions'],
        faq: [
            { q: 'When will the Engineer Agent launch?', a: 'It is in development. Join the waitlist to get early access.' },
            { q: 'Which languages will it support?', a: 'All the common ones: JavaScript/TypeScript, Python, Java, Go, C/C++, SQL and more.' },
            { q: 'Can I write code with IndusAI today?', a: 'Yes. Chat Mode already writes and explains code for everyone.' },
        ],
    },
    teacher: {
        slug: 'teacher', name: 'Teacher Agent', people: 'teachers', live: false,
        gradient: 'from-amber-500 via-orange-500 to-rose-500', accent: '#f59e0b',
        title: 'Lesson plans and grading in', highlight: 'minutes, not hours.',
        subtitle: 'Plan a week of lessons, create worksheets for every level and give students useful feedback, without the late nights.',
        tasks: [
            { prompt: 'Plan next week’s Class 9 maths lessons', steps: ['Reading your syllabus', 'Splitting topics across 5 days', 'Adding activities and homework'], result: '5 lesson plans ready' },
            { prompt: 'Make a worksheet on fractions, 3 levels', steps: ['Writing easy questions', 'Writing medium questions', 'Writing challenge questions', 'Adding an answer key'], result: 'Worksheet + key ready' },
            { prompt: 'Give feedback on these 30 essays', steps: ['Reading each essay', 'Scoring against your rubric', 'Writing personal comments'], result: 'Feedback for 30 students' },
        ],
        capabilities: [
            { icon: NotebookPen, title: 'Lesson plans', text: 'Objectives, activities, timings and homework for each class, matched to your syllabus.' },
            { icon: FileSpreadsheet, title: 'Worksheets & tests', text: 'Question papers at different levels, with answer keys and marking schemes.' },
            { icon: CheckCheck, title: 'Grading help', text: 'Scores work against your rubric and drafts personal feedback for each student.' },
            { icon: Users, title: 'Every learner', text: 'Simpler and harder versions of the same lesson for mixed-ability classes.' },
            { icon: Wand2, title: 'Engaging activities', text: 'Games, discussion prompts and real-life examples that keep a class interested.' },
            { icon: Accessibility, title: 'Parent updates', text: 'Clear progress notes and messages for parents in English or Hindi.' },
        ],
        prompts: ['Plan a lesson on the water cycle', 'Make a quiz on the French Revolution', 'Create a rubric for essays', 'Write a parent update', 'Make this lesson easier', 'Ideas for a science fair', 'Grade this answer', 'Make a revision game'],
        faq: [
            { q: 'When will the Teacher Agent launch?', a: 'It is being built now. Join the waitlist to be first in line.' },
            { q: 'Will it follow my board’s syllabus?', a: 'Yes. You tell it your board, class and syllabus and it plans around them.' },
            { q: 'Can I make worksheets today?', a: 'Yes. Chat Mode can already create questions and lesson ideas for you.' },
        ],
    },
    business: {
        slug: 'business', name: 'Business Agent', people: 'founders and teams', live: false,
        gradient: 'from-fuchsia-500 via-pink-500 to-rose-500', accent: '#d946ef',
        title: 'Research, strategy and reports', highlight: 'for founders.',
        subtitle: 'Size a market, study competitors, build a pitch deck outline or a launch plan. Your agent does the legwork and hands you the result.',
        tasks: [
            { prompt: 'Analyse 5 competitors for our D2C brand', steps: ['Finding competitors', 'Comparing pricing and positioning', 'Listing gaps you can own'], result: 'Competitor report ready' },
            { prompt: 'Outline a pitch deck for our seed round', steps: ['Reading your one-pager', 'Structuring 12 slides', 'Writing the key lines'], result: 'Deck outline ready' },
            { prompt: 'Plan our product launch for March', steps: ['Setting goals', 'Building a week-by-week timeline', 'Drafting launch emails'], result: 'Launch plan ready' },
        ],
        capabilities: [
            { icon: Search, title: 'Market research', text: 'Market size, trends and customer segments, summarised with sources.' },
            { icon: Target, title: 'Competitor analysis', text: 'Pricing, features and positioning of your competitors side by side.' },
            { icon: Presentation, title: 'Decks & reports', text: 'Pitch deck outlines, board updates and reports with a clear story.' },
            { icon: Calculator, title: 'Numbers that add up', text: 'Simple financial models, unit economics and pricing scenarios.' },
            { icon: Map, title: 'Plans and roadmaps', text: 'Launch plans, OKRs and quarterly roadmaps your team can follow.' },
            { icon: Mail, title: 'Business writing', text: 'Investor emails, proposals and job descriptions in your company’s voice.' },
        ],
        prompts: ['Size the market for EV chargers in India', 'Compare our pricing to competitors', 'Outline a pitch deck', 'Write an investor update', 'Plan a product launch', 'Draft a job description', 'Build a simple P&L', 'Find our ideal customer'],
        faq: [
            { q: 'When will the Business Agent launch?', a: 'It is in development. Join the waitlist and we will let you know.' },
            { q: 'Is my company data kept private?', a: 'Your chats and files belong to you, and you can delete them at any time.' },
            { q: 'Can I start today?', a: 'Yes. Chat Mode already helps with research, writing and planning.' },
        ],
    },
}

export const AGENT_SLUGS = AGENT_LINKS.map(a => a.slug)
