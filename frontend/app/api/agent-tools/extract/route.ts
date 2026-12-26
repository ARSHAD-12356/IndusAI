import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

// POST multipart { file } → plain text from a .pdf, .docx, .txt or .md upload (max 8 MB)
export async function POST(req: Request) {
    try {
        const form = await req.formData()
        const file = form.get('file')
        if (!(file instanceof File)) return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 })
        if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: 'File is larger than 8 MB.' }, { status: 413 })
        const name = file.name.toLowerCase()
        let text = ''
        if (name.endsWith('.pdf') || file.type === 'application/pdf') {
            const { extractText, getDocumentProxy } = await import('unpdf')
            const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()))
            const out = await extractText(pdf, { mergePages: true })
            text = Array.isArray(out.text) ? out.text.join('\n') : out.text
        } else if (name.endsWith('.docx')) {
            const { default: mammoth } = await import('mammoth')
            text = (await mammoth.extractRawText({ buffer: Buffer.from(await file.arrayBuffer()) })).value
        } else if (/\.(txt|md|markdown|csv|py|js|ts|tsx|jsx|java|c|cpp|cs|go|rb|php|html|css|json)$/.test(name) || file.type.startsWith('text/')) {
            text = await file.text()
        } else {
            return NextResponse.json({ error: 'Please upload a PDF, Word (.docx) or TXT file.' }, { status: 415 })
        }
        text = text.replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
        if (!text) return NextResponse.json({ error: 'No readable text found (scanned PDFs are not supported yet).' }, { status: 422 })
        return NextResponse.json({ text: text.slice(0, 16000), truncated: text.length > 16000, chars: text.length })
    } catch (e) {
        console.error('File extract failed:', (e as Error).message)
        return NextResponse.json({ error: 'Could not read this file.' }, { status: 500 })
    }
}
