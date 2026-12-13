export type BlogPost = {
    slug: string
    title: string
    excerpt: string
    category: 'Product' | 'Guides' | 'Students' | 'Ideas'
    date: string // ISO
    minutes: number
    gradient: string
    body: { h?: string; p: string[] }[]
}

export const BLOG_POSTS: BlogPost[] = [
    {
        slug: 'agents-not-chatbots', category: 'Ideas', date: '2026-12-10', minutes: 5,
        gradient: 'from-violet-500 via-indigo-500 to-blue-500',
        title: 'Why we are building agents, not another chatbot',
        excerpt: 'A chatbot answers your question. An agent finishes your task. Here is why that difference matters.',
        body: [
            { p: ['Most AI tools work the same way: you ask, it answers, and everything after that is still your job. You copy the answer, fix it, ask again, and stitch the pieces together yourself.', 'That is useful, but it is not how people actually work. A student does not need an answer about integration. They need to be ready for Friday’s exam.'] },
            { h: 'Goals, not prompts', p: ['An agent starts from the goal. It breaks the goal into steps, shows you the plan, does each step and hands you a finished result: a study plan, a report, a fix with tests.', 'You stay in control because you can see the plan and every step. But you no longer have to drive every move.'] },
            { h: 'One agent per profession', p: ['A doctor’s day looks nothing like a founder’s. So instead of one general assistant, IndusAI gives each profession its own agent and its own workspace, starting with students.'] },
        ],
    },
    {
        slug: 'student-agent-guide', category: 'Students', date: '2026-12-08', minutes: 6,
        gradient: 'from-cyan-500 via-sky-500 to-blue-600',
        title: 'Getting the most out of your Student Agent',
        excerpt: 'Five ways students use Agent Mode to plan revision, practise and stop cramming.',
        body: [
            { p: ['The Student Agent is built around one idea: you should spend your time learning, not organising. Here are five ways to use it from day one.'] },
            { h: '1. Start with your exam date', p: ['Tell it when your exam is and which chapters it covers. It builds a day-by-day plan that leaves time for revision.'] },
            { h: '2. Ask it to quiz you', p: ['After you study a topic, ask for 10 questions. Wrong answers come with explanations, so practice turns into learning.'] },
            { h: '3. Turn notes into flashcards', p: ['Paste your class notes and ask for flashcards. Review them in short sessions every day.'] },
            { h: '4. Ask “explain it simpler”', p: ['If an explanation does not click, ask for a simpler version or a real-life example. There is no limit on follow-up questions.'] },
            { h: '5. Use the recent tasks list', p: ['Everything you asked lives in Recent Tasks, so you can pick up exactly where you stopped.'] },
        ],
    },
    {
        slug: 'agent-mode-vs-chat-mode', category: 'Product', date: '2026-12-05', minutes: 4,
        gradient: 'from-fuchsia-500 via-pink-500 to-rose-500',
        title: 'Agent Mode or Chat Mode: which one should you use?',
        excerpt: 'Both live in the same workspace. Here is a simple way to choose between them.',
        body: [
            { p: ['Every IndusAI account has two modes, and you can switch between them with the toggle at the top of the screen.'] },
            { h: 'Use Agent Mode when you want something done', p: ['Agent Mode is a full workspace for your profession. Give it a task with an outcome, such as “prepare me for my chemistry test”, and it plans and delivers.'] },
            { h: 'Use Chat Mode when you just need to ask', p: ['Chat Mode is fast back-and-forth: a quick explanation, a translation, a rewrite or a piece of code. It works the same for every profession.'] },
            { h: 'Move between them freely', p: ['Tasks you start in Agent Mode open as chats, so you can keep refining the result in Chat Mode.'] },
        ],
    },
    {
        slug: 'writing-better-tasks', category: 'Guides', date: '2026-11-28', minutes: 5,
        gradient: 'from-amber-500 via-orange-500 to-rose-500',
        title: 'How to write a task your agent can finish',
        excerpt: 'Three parts make almost any task better: the outcome, the context and the format.',
        body: [
            { p: ['You do not need special prompts to use IndusAI. But a task with three simple parts almost always gets a better result.'] },
            { h: 'The outcome', p: ['Say what “done” looks like. “A 5-day revision plan” is clearer than “help me study”.'] },
            { h: 'The context', p: ['Add what the agent cannot guess: your class, your deadline, what you already know, what you find hard.'] },
            { h: 'The format', p: ['Ask for the shape you want: a table, bullet points, a one-page summary, 10 MCQs with answers.'] },
            { h: 'Then refine', p: ['If the result is close but not quite right, reply with what to change. Small follow-ups beat starting over.'] },
        ],
    },
    {
        slug: 'ai-for-every-profession', category: 'Ideas', date: '2026-11-20', minutes: 4,
        gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
        title: 'What an AI agent can do for doctors, engineers, teachers and founders',
        excerpt: 'A first look at the agents we are building next, and the problems each one is meant to solve.',
        body: [
            { p: ['The Student Agent is live. Four more are in development, each designed around the work that eats up a profession’s time.'] },
            { h: 'Doctors', p: ['Guideline summaries, literature searches and drafts of letters and patient instructions, always with sources and always reviewed by the doctor.'] },
            { h: 'Engineers', p: ['Debugging from stack traces, writing tests, reviewing changes and documenting unfamiliar code.'] },
            { h: 'Teachers', p: ['Lesson plans matched to the syllabus, worksheets at different levels and help with feedback.'] },
            { h: 'Founders', p: ['Market and competitor research, pitch deck outlines, plans and simple financial models.'] },
            { p: ['You can join the waitlist for any of them from its agent page.'] },
        ],
    },
    {
        slug: 'your-data-on-indusai', category: 'Product', date: '2026-11-14', minutes: 3,
        gradient: 'from-slate-600 via-slate-700 to-slate-900',
        title: 'Your data on IndusAI, in plain words',
        excerpt: 'What we store, why we store it and how you can delete it.',
        body: [
            { p: ['We think you should be able to understand how your data is handled without reading a legal document. Here is the short version.'] },
            { h: 'What we store', p: ['Your account details (name, email, profession) and your chats, so you can come back to them.'] },
            { h: 'Who processes it', p: ['To answer you, your messages are sent to the AI model providers we use. We do not sell your data.'] },
            { h: 'Deleting it', p: ['You can delete individual chats at any time. For full account deletion, contact us.'] },
            { p: ['The full details are in our Privacy Policy.'] },
        ],
    },
]

export const BLOG_CATEGORIES = ['All', 'Product', 'Guides', 'Students', 'Ideas'] as const

export const formatDate = (iso: string) =>
    new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
