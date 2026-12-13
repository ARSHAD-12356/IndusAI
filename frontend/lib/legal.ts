// Plain-language policy text. Review with a lawyer before launch and update the dates when anything changes.

export type LegalDoc = {
    title: string
    updated: string // ISO date
    intro: string
    sections: { id: string; title: string; body: string[] }[]
}

export const PRIVACY: LegalDoc = {
    title: 'Privacy Policy',
    updated: '2026-12-14',
    intro: 'This policy explains what information IndusAI collects, why we collect it, who we share it with and the choices you have. We have tried to write it in plain language.',
    sections: [
        { id: 'collect', title: 'Information we collect', body: [
            'Account information: your name, email address, password (stored only as a secure hash) and the profession you choose at sign-up.',
            'Your content: the messages, tasks, files and images you send to IndusAI, and the responses you receive, saved as chats in your account.',
            'Usage information: basic, aggregated analytics about how pages are used (for example which pages are visited), which help us improve the product.',
            'Messages you send us: if you use the contact form or join a waitlist, we store your name, email and message.',
        ] },
        { id: 'use', title: 'How we use it', body: [
            'To run the service: create your account, show you the right agent for your profession, answer your requests and keep your chat history.',
            'To improve IndusAI: understand which features are used and fix problems.',
            'To contact you: reply to your messages, tell you when an agent you joined the waitlist for launches, and send important service notices.',
            'We do not sell your personal information.',
        ] },
        { id: 'share', title: 'Who we share it with', body: [
            'AI model providers: to generate responses, the content of your messages is sent to the AI model providers we use, through an AI routing service.',
            'Infrastructure providers: our database and hosting providers store and serve data on our behalf.',
            'Legal reasons: we may share information if required by law or to protect the rights and safety of our users and IndusAI.',
            'These providers may only use your information to provide their services to us.',
        ] },
        { id: 'retention', title: 'How long we keep it', body: [
            'We keep your account and chats for as long as your account is active, so you can come back to them.',
            'You can delete individual chats at any time from your dashboard. If you ask us to delete your account, we delete your account information and chats, except where we must keep something by law.',
        ] },
        { id: 'security', title: 'Security', body: [
            'Passwords are hashed and never stored in plain text. Data is sent over encrypted connections.',
            'No system is perfectly secure, so please use a strong, unique password and tell us if you notice anything unusual.',
        ] },
        { id: 'rights', title: 'Your choices and rights', body: [
            'You can view and update your profile in Settings, delete chats from your dashboard, and ask us for a copy of your data or to delete your account by contacting us.',
            'Depending on where you live, including under India’s Digital Personal Data Protection Act, you may have further rights. Contact us to use them.',
        ] },
        { id: 'children', title: 'Children', body: [
            'IndusAI is meant for students, including school students. Users under 18 should use IndusAI with the consent and guidance of a parent or guardian.',
        ] },
        { id: 'changes', title: 'Changes to this policy', body: [
            'If we change this policy in a meaningful way, we will update the date above and, where appropriate, let you know in the product or by email.',
        ] },
        { id: 'contact', title: 'Contact us', body: [
            'Questions about privacy? Send us a message from the Contact page and choose the Support topic.',
        ] },
    ],
}

export const TERMS: LegalDoc = {
    title: 'Terms of Service',
    updated: '2026-12-14',
    intro: 'These terms are the agreement between you and IndusAI when you use our website and services. By creating an account or using IndusAI, you agree to them.',
    sections: [
        { id: 'account', title: 'Your account', body: [
            'You must give accurate information when you sign up and keep your password safe. You are responsible for activity on your account.',
            'If you are under 18, you may use IndusAI only with the permission of a parent or guardian.',
        ] },
        { id: 'use', title: 'Using IndusAI', body: [
            'You may use IndusAI for lawful purposes. You must not use it to break the law, harm others, create malware, harass people, infringe others’ rights, or try to break or overload the service.',
            'Do not try to access other users’ data or get around usage limits.',
        ] },
        { id: 'content', title: 'Your content', body: [
            'You own what you put into IndusAI and, as far as the law allows, what IndusAI produces for you.',
            'You give us permission to store and process your content only as needed to run and improve the service, as described in our Privacy Policy.',
        ] },
        { id: 'ai', title: 'AI output', body: [
            'AI can be wrong, incomplete or out of date. Check important information before relying on it.',
            'IndusAI does not give professional medical, legal or financial advice. Agents for professionals are tools to support your judgement, not replace it.',
        ] },
        { id: 'plans', title: 'Plans and payments', body: [
            'Some features need a paid plan. Prices are shown on the Pricing page. Paid plans renew automatically until you cancel.',
            'Refunds are handled under our Refund Policy.',
        ] },
        { id: 'termination', title: 'Suspension and closing accounts', body: [
            'You can stop using IndusAI and ask us to delete your account at any time.',
            'We may suspend or close accounts that break these terms or put other users or the service at risk.',
        ] },
        { id: 'liability', title: 'Disclaimers and liability', body: [
            'IndusAI is provided “as is”. To the extent the law allows, we are not liable for indirect or consequential losses, or for decisions made based on AI output.',
        ] },
        { id: 'law', title: 'Governing law', body: [
            'These terms are governed by the laws of India.',
        ] },
        { id: 'changes', title: 'Changes to these terms', body: [
            'We may update these terms. If changes are significant, we will let you know before they take effect.',
        ] },
    ],
}

export const REFUND: LegalDoc = {
    title: 'Refund Policy',
    updated: '2026-12-14',
    intro: 'We want you to be happy with your IndusAI plan. This policy explains when you can get a refund and how to ask for one.',
    sections: [
        { id: 'free', title: 'Try before you pay', body: [
            'IndusAI has a free plan, so you can try Chat Mode and the Student Agent before paying for anything.',
        ] },
        { id: 'eligibility', title: 'When you can get a refund', body: [
            'If you are not satisfied with your first paid subscription, you can ask for a full refund within 7 days of the payment.',
            'If you were charged twice or charged by mistake, we will refund the extra payment.',
        ] },
        { id: 'not-eligible', title: 'When refunds do not apply', body: [
            'Renewals after the first 7 days of a billing period, except where the law requires otherwise.',
            'Accounts closed for breaking our Terms of Service.',
        ] },
        { id: 'cancel', title: 'Cancelling', body: [
            'You can cancel any time. Your plan stays active until the end of the period you paid for and does not renew after that.',
        ] },
        { id: 'how', title: 'How to ask for a refund', body: [
            'Send us a message from the Contact page, choose the Billing topic and include the email on your account and the payment date.',
            'Approved refunds go back to the original payment method, usually within 5–7 working days, depending on your bank.',
        ] },
    ],
}
