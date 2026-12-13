// Professions a user can pick at signup. Each one will get its own Agent Mode UI;
// for now only "student" has one.
export const PROFESSIONS = [
    { value: 'student', label: 'Student' },
    { value: 'doctor', label: 'Doctor' },
    { value: 'engineer', label: 'Engineer / Developer' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'business', label: 'Business Professional' },
] as const

export type Profession = (typeof PROFESSIONS)[number]['value']

export const PROFESSION_VALUES: string[] = PROFESSIONS.map(p => p.value)
