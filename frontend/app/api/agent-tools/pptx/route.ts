import { NextResponse } from 'next/server'
import { z } from 'zod'

export const runtime = 'nodejs'

const Deck = z.object({
    title: z.string().max(300),
    subtitle: z.string().max(500).optional().default(''),
    slides: z.array(z.object({
        title: z.string().max(400),
        points: z.array(z.string().max(1000)).max(12),
        notes: z.string().max(5000).optional().default(''),
        visual: z.string().max(2000).optional().default(''),
    })).min(1).max(20),
})

// POST { title, subtitle, slides } → a .pptx file with speaker notes
export async function POST(req: Request) {
    const parsed = Deck.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: 'These slides could not be read.' }, { status: 400 })
    try {
        const { title, subtitle, slides } = parsed.data
        const { default: PptxGenJS } = await import('pptxgenjs')
        const deck = new PptxGenJS()
        deck.layout = 'LAYOUT_WIDE' // 13.33 × 7.5 in
        deck.title = title

        const cover = deck.addSlide()
        cover.background = { color: '1B1450' }
        cover.addText(title, { x: 0.9, y: 2.2, w: 11.5, h: 1.8, fontSize: 40, bold: true, color: 'FFFFFF', valign: 'bottom', fit: 'shrink' })
        if (subtitle) cover.addText(subtitle, { x: 0.9, y: 4.2, w: 11.5, h: 1, fontSize: 20, color: 'C9C4F0', valign: 'top' })

        slides.forEach((s, i) => {
            const page = deck.addSlide()
            page.addShape('rect', { x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: '6D28D9' } })
            page.addText(s.title, { x: 0.8, y: 0.5, w: 11.7, h: 1.1, fontSize: 30, bold: true, color: '1B1450', valign: 'middle', fit: 'shrink' })
            if (s.points.length) {
                page.addText(s.points.map(p => ({ text: p, options: { bullet: true, breakLine: true } })), { x: 0.8, y: 1.9, w: 11.7, h: 4.8, fontSize: 20, color: '334155', valign: 'top', paraSpaceAfter: 12, fit: 'shrink' })
            }
            page.addText(String(i + 2), { x: 12, y: 6.9, w: 0.8, h: 0.35, fontSize: 11, color: '94A3B8', align: 'right' })
            const notes = [s.notes, s.visual && `Picture idea: ${s.visual}`].filter(Boolean).join('\n\n')
            if (notes) page.addNotes(notes)
        })
        const file = (await deck.write({ outputType: 'nodebuffer' })) as Buffer
        return new NextResponse(new Uint8Array(file), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'Content-Disposition': 'attachment; filename="slides.pptx"' } })
    } catch (e) {
        console.error('PowerPoint export failed:', (e as Error).message)
        return NextResponse.json({ error: 'Could not create the PowerPoint file. Please try again.' }, { status: 500 })
    }
}
