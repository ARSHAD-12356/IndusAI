import mongoose from 'mongoose'

// One run of a Student Agent tool: what the student asked, what the agent produced,
// and their progress on it (checked tasks, quiz answers, revealed hints…).
const AgentRunSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    tool: { type: String, required: true, index: true },
    title: { type: String, default: '' },
    input: { type: mongoose.Schema.Types.Mixed, default: {} },
    output: { type: mongoose.Schema.Types.Mixed, default: {} },
    state: { type: mongoose.Schema.Types.Mixed, default: {} },
    model: { type: String, default: '' },
}, { timestamps: true, minimize: false })

AgentRunSchema.index({ userId: 1, tool: 1, createdAt: -1 })

export default mongoose.models.AgentRun || mongoose.model('AgentRun', AgentRunSchema)
