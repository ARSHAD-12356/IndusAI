import { DoctorRobot } from './MedicalArt'
import { DevLaptop } from './DevArt'

/** The mascot beside the greeting on Home. Only some professions have one. */
export function ProfessionArt({ workspace }: { workspace: string }) {
    const cls = 'pointer-events-none hidden h-[104px] w-auto shrink-0 select-none md:block'
    if (workspace === 'doctor') return <DoctorRobot className={cls} />
    if (workspace === 'teacher' || workspace === 'business:service:it-services') {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={workspace === 'teacher' ? '/agents/teacher-robot.webp' : '/agents/it-services-robot.webp'} alt="" draggable={false} className={`${cls} rounded-2xl`} />
        )
    }
    if (/^engineer:(software|it|data-engineer|data-analyst)$/.test(workspace)) return <DevLaptop className={cls} />
    return null
}
