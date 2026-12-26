// Languages for IndusAI's replies: the 22 languages of the Eighth Schedule of India's Constitution, English and Hinglish.
export type Script = 'Latn' | 'Deva' | 'Beng' | 'Guru' | 'Gujr' | 'Orya' | 'Taml' | 'Telu' | 'Knda' | 'Mlym' | 'Arab' | 'Olck' | 'Mtei'

export type Language = {
    code: string
    name: string
    native: string
    script: Script
    /** Short greeting for the homepage globe. */
    hi: string
    /** Full answer to "hello", so greetings need no AI. Left out where the AI should write it. */
    hello?: string
    /** Tag for the browser's voice typing and read-aloud, where browsers support the language. */
    speech?: string
    /** Free AI models know this language less well. */
    beta?: boolean
    /** Listed but not selectable: tested Dec 2026, the free models write nonsense in it. Remove the flag once a model can. */
    soon?: boolean
}

export const LANGUAGES: Language[] = [
    { code: 'en', name: 'English', native: 'English', script: 'Latn', hi: 'Hello', speech: 'en-IN', hello: 'Hello! 👋 How can I help you today?' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', script: 'Deva', hi: 'नमस्ते', speech: 'hi-IN', hello: 'नमस्ते! 👋 आज मैं आपकी क्या मदद कर सकता हूँ?' },
    { code: 'hinglish', name: 'Hinglish', native: 'Hinglish', script: 'Latn', hi: 'Namaste', speech: 'en-IN', hello: 'Namaste! 👋 Aaj main aapki kya madad kar sakta hoon?' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', script: 'Beng', hi: 'নমস্কার', speech: 'bn-IN', hello: 'নমস্কার! 👋 আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', script: 'Telu', hi: 'నమస్కారం', speech: 'te-IN', hello: 'నమస్కారం! 👋 ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?' },
    { code: 'mr', name: 'Marathi', native: 'मराठी', script: 'Deva', hi: 'नमस्कार', speech: 'mr-IN', hello: 'नमस्कार! 👋 आज मी तुम्हाला कशी मदत करू शकतो?' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', script: 'Taml', hi: 'வணக்கம்', speech: 'ta-IN', hello: 'வணக்கம்! 👋 இன்று நான் உங்களுக்கு எப்படி உதவலாம்?' },
    { code: 'ur', name: 'Urdu', native: 'اردو', script: 'Arab', hi: 'آداب', speech: 'ur-IN', hello: 'آداب! 👋 آج میں آپ کی کیا مدد کر سکتا ہوں؟' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', script: 'Gujr', hi: 'નમસ્તે', speech: 'gu-IN', hello: 'નમસ્તે! 👋 આજે હું તમને કેવી રીતે મદદ કરી શકું?' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', script: 'Knda', hi: 'ನಮಸ್ಕಾರ', speech: 'kn-IN', hello: 'ನಮಸ್ಕಾರ! 👋 ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം', script: 'Mlym', hi: 'നമസ്കാരം', speech: 'ml-IN', hello: 'നമസ്കാരം! 👋 ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കണം?' },
    { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', script: 'Orya', hi: 'ନମସ୍କାର', hello: 'ନମସ୍କାର! 👋 ଆଜି ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?' },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'Guru', hi: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', speech: 'pa-Guru-IN', hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! 👋 ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?' },
    { code: 'as', name: 'Assamese', native: 'অসমীয়া', script: 'Beng', hi: 'নমস্কাৰ', hello: 'নমস্কাৰ! 👋 আজি মই আপোনাক কেনেদৰে সহায় কৰিব পাৰোঁ?' },
    { code: 'ne', name: 'Nepali', native: 'नेपाली', script: 'Deva', hi: 'नमस्ते', speech: 'ne-NP', hello: 'नमस्ते! 👋 आज म तपाईंलाई कसरी मद्दत गर्न सक्छु?' },
    { code: 'mai', name: 'Maithili', native: 'मैथिली', script: 'Deva', hi: 'प्रणाम', hello: 'प्रणाम! 👋 आइ हम अहाँक की मदद कऽ सकैत छी?' },
    { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', script: 'Deva', hi: 'नमो नमः', beta: true },
    { code: 'kok', name: 'Konkani', native: 'कोंकणी', script: 'Deva', hi: 'देव बरें करूं', beta: true },
    { code: 'sd', name: 'Sindhi', native: 'سنڌي', script: 'Arab', hi: 'سلام', beta: true },
    { code: 'doi', name: 'Dogri', native: 'डोगरी', script: 'Deva', hi: 'नमस्ते', beta: true },
    { code: 'ks', name: 'Kashmiri', native: 'کٲشُر', script: 'Arab', hi: 'آداب', soon: true },
    { code: 'mni', name: 'Manipuri', native: 'ꯃꯤꯇꯩꯂꯣꯟ', script: 'Mtei', hi: 'ꯈꯨꯔꯨꯝꯖꯔꯤ', soon: true },
    { code: 'brx', name: 'Bodo', native: 'बर’', script: 'Deva', hi: 'खुलुमबाय', soon: true },
    { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', script: 'Olck', hi: 'ᱡᱚᱦᱟᱨ', soon: true },
]

/** "auto" answers in the language the user writes in. */
export const AUTO_LANGUAGE = 'auto'
/** The languages a user can choose. */
export const READY_LANGUAGES = LANGUAGES.filter(l => !l.soon)
export const languageOf = (code: unknown) => READY_LANGUAGES.find(l => l.code === code)

const SCRIPT: Record<Script, { name: string; range: string }> = {
    Latn: { name: 'Latin', range: 'A-Za-z' },
    Deva: { name: 'Devanagari', range: '\\u0900-\\u0963\\u0966-\\u097F' }, // without the danda, which Bengali and Odia share
    Beng: { name: 'Bengali-Assamese', range: '\\u0980-\\u09FF' },
    Guru: { name: 'Gurmukhi', range: '\\u0A00-\\u0A7F' },
    Gujr: { name: 'Gujarati', range: '\\u0A80-\\u0AFF' },
    Orya: { name: 'Odia', range: '\\u0B00-\\u0B7F' },
    Taml: { name: 'Tamil', range: '\\u0B80-\\u0BFF' },
    Telu: { name: 'Telugu', range: '\\u0C00-\\u0C7F' },
    Knda: { name: 'Kannada', range: '\\u0C80-\\u0CFF' },
    Mlym: { name: 'Malayalam', range: '\\u0D00-\\u0D7F' },
    Arab: { name: 'Perso-Arabic', range: '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFC' },
    Olck: { name: 'Ol Chiki', range: '\\u1C50-\\u1C7F' },
    Mtei: { name: 'Meetei Mayek', range: '\\uABC0-\\uABFF\\uAAE0-\\uAAFF' },
}

/** What the AI is told about the language to answer in. */
export function languagePrompt(l: Language): string {
    const how = l.code === 'hinglish'
        ? 'Hinglish: everyday Hindi written only in English letters, mixed with common English words (for example "Aap ye kaam aise kar sakte hain"). Never use Devanagari'
        : l.code === 'en' ? 'English' : `${l.name} (${l.native}), written in the ${SCRIPT[l.script].name} script`
    return `The user chose their reply language. Write your whole reply in ${how}, whatever language they write in and even if earlier replies used another language. Use natural words a native speaker uses and do not mix in a related language. Headings and table text are in that language too. Keep code, commands, links, formulas and proper names unchanged. Only when the user asks for a translation or for text in another language, give that text in the language they asked for and explain it in ${l.name}.`
}

/** True when the reply is really written in the language's script. Code, links and a fair share of English terms are fine. */
export function inScript(l: Language, text: string): boolean {
    const plain = text.replace(/```[\s\S]*?(```|$)/g, '').replace(/`[^`]*`/g, '').replace(/https?:\S+/g, '')
    const letters = plain.match(/[\p{L}\p{M}]/gu)?.length ?? 0
    if (letters < 12) return true
    const own = plain.match(new RegExp(`[${SCRIPT[l.script].range}]`, 'g'))?.length ?? 0
    return own / letters > (l.script === 'Latn' ? 0.7 : 0.35)
}

/** True when letters of an unrelated script slipped in, as free models do ("每天" in a Malayalam reply). */
export function hasStrayScript(l: Language, text: string): boolean {
    const plain = text.replace(/```[\s\S]*?(```|$)/g, '')
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Cyrillic}\p{Script=Thai}]/u.test(plain)) return true
    return (Object.keys(SCRIPT) as Script[]).some(s => s !== 'Latn' && s !== l.script && new RegExp(`[${SCRIPT[s].range}]`).test(plain))
}

/** Voice tag for reading `text` aloud: the chosen language when the text is in its script, else a guess from the script. */
export function speechTag(text: string, chosen?: Language): string {
    if (chosen?.speech && inScript(chosen, text)) return chosen.speech
    return LANGUAGES.find(l => l.speech && l.script !== 'Latn' && inScript(l, text) && text.length > 11)?.speech ?? 'en-IN'
}
