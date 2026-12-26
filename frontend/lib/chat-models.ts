/** Models offered in Chat Mode. Free ones run on OpenRouter; paid ones are part of the Pro plan. */
export type ChatModel = { id: string; name: string; note: string; paid?: boolean; vision?: boolean }

export const AUTO_MODEL = 'openrouter/free'

export const CHAT_MODELS: ChatModel[] = [
    { id: AUTO_MODEL, name: 'Auto', note: 'Picks a free model that is available', vision: true },
    { id: 'nvidia/nemotron-3.5-super-vl:free', name: 'Nemotron 3.5 Super', note: 'NVIDIA · reads images', vision: true },
    { id: 'z-ai/glm-5.3:free', name: 'GLM 5.3', note: 'Z.ai · thinks before it answers' },
    { id: 'google/gemma-4-31b-it:free', name: 'Gemma 4 31B', note: 'Google · reads images', vision: true },
    { id: 'prime-intellect/intellect-4:free', name: 'INTELLECT-4', note: 'Prime Intellect · thinks before it answers' },
    { id: 'anthropic/claude-haiku-5.5', name: 'Claude Haiku 5.5', note: 'Anthropic · for everyday tasks', paid: true, vision: true },
    { id: 'anthropic/claude-sonnet-5.6', name: 'Claude Sonnet 5.6', note: 'Anthropic · for complex tasks', paid: true, vision: true },
]

export const FREE_MODELS = CHAT_MODELS.filter(m => !m.paid)
export const PAID_MODELS = CHAT_MODELS.filter(m => m.paid)
export const chatModel = (id: unknown) => CHAT_MODELS.find(m => m.id === id)
