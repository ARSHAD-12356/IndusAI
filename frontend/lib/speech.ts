/** Thin helpers over the browser's own speech recognition and voices. No key, no cost. */
export type TalkLang = 'en-IN' | 'hi-IN'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createRecognizer(lang: TalkLang): any | null {
    if (typeof window === 'undefined') return null
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return null
    const rec = new SR()
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = false
    return rec
}

/** Browsers only allow speech that starts from a click; call this inside the click that opens talk mode. */
export function unlockSpeech() {
    const synth = window.speechSynthesis
    if (!synth) return
    synth.cancel()
    const silent = new SpeechSynthesisUtterance(' ')
    silent.volume = 0
    synth.speak(silent)
}

/** Text as it should be said aloud: no markdown, links, code or emoji. */
export const speakable = (text: string) => text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(?:[-*•]|\d+\.|#{1,6})\s+/gm, '')
    .replace(/[*_`#>|~]/g, '')
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Sentences of at most ~180 characters: Chrome cuts off longer utterances. */
export function speechChunks(text: string): string[] {
    const out: string[] = []
    for (const sentence of speakable(text).match(/[^.!?।]+(?:[.!?।]+(?=\s|$)|[.!?।]|$)/g) ?? []) {
        const last = out[out.length - 1]
        // "3.5" and "e.g." must not become separate sentences
        if (last && (!/^\s/.test(sentence) || last.length < 25) && last.length + sentence.length <= 180) { out[out.length - 1] = last + sentence; continue }
        let rest = sentence.trim()
        while (rest.length > 180) {
            const cut = rest.lastIndexOf(' ', 180)
            out.push(rest.slice(0, cut > 40 ? cut : 180))
            rest = rest.slice(cut > 40 ? cut : 180).trim()
        }
        if (rest) out.push(rest)
    }
    return out
}

export type TalkVoice = 'female' | 'male'
const VOICE_KEY = 'talkVoice'
export const savedVoice = (): TalkVoice => (localStorage.getItem(VOICE_KEY) === 'male' ? 'male' : 'female')
export const saveVoice = (v: TalkVoice) => localStorage.setItem(VOICE_KEY, v)

// Browsers do not say whether a voice is a man or a woman, so go by the names Windows, Edge, Chrome and Apple use.
const FEMALE = /\b(female|woman|heera|neerja|swara|kalpana|ananya|aashi|kavya|zira|aria|jenny|michelle|emma|ava|sonia|libby|susan|hazel|samantha|karen|moira|tessa|veena|lekha|kiyara|isha|google (us english|हिन्दी))\b|google हिन्दी/i
const MALE = /\b(male|man|ravi|prabhat|madhur|hemant|aarav|kunal|rehaan|arjun|rishi|david|mark|guy|christopher|eric|brian|andrew|roger|steffan|ryan|thomas|george|daniel|alex|fred|aaron)\b/i
const genderOf = (v: SpeechSynthesisVoice): TalkVoice | null => FEMALE.test(v.name) ? 'female' : MALE.test(v.name) ? 'male' : null

/** The best voice on this device. Without a real match, `pitch` moves another voice towards the one asked for. */
export function pickVoice(lang: TalkLang, want: TalkVoice): { voice?: SpeechSynthesisVoice; pitch: number; exact: boolean } {
    const voices = window.speechSynthesis?.getVoices() ?? []
    const score = (v: SpeechSynthesisVoice) => {
        const l = v.lang.replace('_', '-')
        if (!l.startsWith(lang.slice(0, 2))) return -1
        const g = genderOf(v)
        return (g === want ? 100 : g === null ? 20 : 0) + (l === lang ? 40 : 0) + (/natural|neural|online|google/i.test(v.name) ? 10 : 0)
    }
    const voice = voices.filter(v => score(v) >= 0).sort((a, b) => score(b) - score(a))[0]
    const exact = !!voice && genderOf(voice) === want
    return { voice, exact, pitch: exact ? 1 : want === 'male' ? 0.65 : 1.35 }
}

/**
 * Many devices have no Hindi voice, or only a woman's. An Indian English voice reads Hindi well when it is
 * written in English letters, so ask for that whenever it fits the chosen voice better.
 */
export function hindiInEnglishLetters(want: TalkVoice) {
    const hindi = pickVoice('hi-IN', want)
    if (hindi.exact) return false
    const english = pickVoice('en-IN', want)
    return !hindi.voice || (english.exact && english.voice!.lang.replace('_', '-') === 'en-IN')
}

/** Small talk and the clock need no AI, so they do not use up the daily limit. */
export function quickReply(text: string, hindi: boolean, letters: boolean): string | null {
    const t = text.toLowerCase().replace(/[.,!?।]/g, '').trim()
    const say = (en: string, deva: string, latin: string) => (hindi ? (letters ? latin : deva) : en)
    if (/^(hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|हेलो|हैलो|हाय)( (indus ?ai|इंडस एआई))?$/.test(t))
        return say('Hello! What would you like to talk about?', 'नमस्ते! बताइए, किस बारे में बात करें?', 'Namaste! Bataiye, kis baare mein baat karein?')
    if (/^(ok |okay )?(thanks|thank you|thank you so much|shukriya|dhanyavad|dhanyawad|शुक्रिया|धन्यवाद|थैंक यू)$/.test(t))
        return say('You’re welcome! Anything else?', 'आपका स्वागत है! और कुछ पूछना है?', 'Aapka swagat hai! Aur kuch poochna hai?')
    const now = new Date()
    if (/^(what time is it|what('s| is) the time|time kya hua hai|kitne baje hain|(अभी )?(टाइम|समय) क्या (हुआ|हो रहा) है|कितने बजे हैं)( now)?$/.test(t)) {
        const time = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
        return say(`It’s ${time}.`, `अभी ${time} हुए हैं।`, `Abhi ${time} hue hain.`)
    }
    if (/^(what('s| is) (the date today|today('s|s) date|the date)|what day is it( today)?|aaj kya (date|tarikh) hai|आज क्या (तारीख|डेट) है|आज कौन सा दिन है)$/.test(t)) {
        const date = (l: string) => now.toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        return say(`Today is ${date('en-IN')}.`, `आज ${date('hi-IN')} है।`, `Aaj ${date('en-IN')} hai.`)
    }
    return null
}
