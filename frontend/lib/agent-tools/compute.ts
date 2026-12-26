// Arithmetic for the professional agents. Numbers shown to the user are calculated here, never by the AI.
export type Highlight = { label: string; value: string; note: string }
export type Table = { title: string; columns: string[]; rows: string[][] }
export type Chart = { title: string; unit?: string; points: { label: string; value: number }[] }
export type Computed = { highlights: Highlight[]; tables: Table[]; chart?: Chart; warnings?: string[] }

/** An input problem the user can fix; shown to them as is. */
export class InputError extends Error {}

type Input = Record<string, any>

const n = (v: unknown, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d }
const fmt = (v: number, digits = 2) => (Math.abs(v) < 1e-9 ? 0 : v).toLocaleString('en-IN', { maximumFractionDigits: digits })
const inr = (v: number) => `${v < 0 ? '−' : ''}₹${fmt(Math.abs(v), Math.abs(v) < 100 ? 2 : 0)}`
const h = (label: string, value: string, note = ''): Highlight => ({ label, value, note })

/** "₹1,200" / "45%" / "12.5" → number; anything else → null. */
export function toNumber(s: string): number | null {
    const t = s.trim().replace(/^\((.+)\)$/, '-$1').replace(/^(-?)\s*(?:₹|\$|€|£|Rs\.?|INR)\s*/i, '$1').replace(/%$/, '').replace(/,/g, '').trim()
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t) : null
}

export function parseCsv(text: string): string[][] {
    const first = text.trimStart().split(/\r?\n/, 1)[0]
    const sep = ['\t', ';', '|', ','].find(c => first.includes(c)) ?? ','
    const rows: string[][] = []
    let row: string[] = [], cell = '', quoted = false
    for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
            else if (c === '"') quoted = false
            else cell += c
        } else if (c === '"' && !cell.trim()) { quoted = true; cell = '' }
        else if (c === sep) { row.push(cell.trim()); cell = '' }
        else if (c === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = '' }
        else if (c !== '\r') cell += c
    }
    if (cell || row.length) { row.push(cell.trim()); rows.push(row) }
    return rows.filter(r => r.some(Boolean))
}

/** Lines like "Paneer, 320" → a name and `count` numbers. Lines that do not fit are reported back. */
function lines(text: unknown, count: number, example: string) {
    const items: { name: string; nums: number[]; note: string }[] = []
    const skipped: string[] = []
    for (const raw of String(text ?? '').split(/\r?\n/)) {
        if (!raw.trim()) continue
        const parts = raw.split(/[,;\t|]/).map(p => p.trim())
        const nums = parts.slice(1, count + 1).map(p => toNumber(p.replace(/\s*(hours?|hrs?|h|watts?|w|days?|pcs|units?)$/i, '')))
        if (!parts[0] || nums.length < count || nums.some(x => x === null || x < 0)) {
            // a header line is not an error
            if (items.length || skipped.length || nums.some(x => x !== null)) skipped.push(raw.trim())
            continue
        }
        items.push({ name: parts[0], nums: nums as number[], note: parts.slice(count + 1).join(', ') })
    }
    if (!items.length) throw new InputError(`Write one item per line like this: ${example}`)
    return { items: items.slice(0, 60), warnings: skipped.length ? [`Not counted, because the numbers could not be read: ${skipped.slice(0, 5).join(' · ')}`] : [] }
}

/* ─── tables of data ─── */

export function csvStats(input: Input, students = false): Computed {
    const rows = parseCsv(String(input.data ?? ''))
    const header = rows[0] ?? []
    const body = rows.slice(1).filter(r => r.length === header.length)
    if (header.length < 2 || !body.length) throw new InputError('Paste a table with column names in the first row and at least one row of data, separated by commas.')
    const cols = header.map((name, i) => {
        const filled = body.map(r => r[i]).filter(Boolean)
        const nums = filled.map(toNumber).filter((x): x is number => x !== null)
        // an id or year column is a label, not a measurement
        const isId = /^(id|roll( ?no\.?)?|s\.? ?no\.?|sr\.? ?no\.?|year|phone|pin ?code)$/i.test(name.trim())
        return { name: name || `Column ${i + 1}`, i, nums, numeric: !isId && nums.length > 0 && nums.length >= filled.length * 0.8 }
    })
    const numeric = cols.filter(c => c.numeric)
    if (!numeric.length) throw new InputError('No column with numbers was found. Add at least one numeric column, e.g. Sales or Marks.')
    const labelCol = cols.find(c => !c.numeric) ?? null
    const label = (r: string[], k: number) => (labelCol ? r[labelCol.i] : '') || `Row ${k + 1}`
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length

    const highlights = [h('Rows read', fmt(body.length), rows.length - 1 > body.length ? `${rows.length - 1 - body.length} incomplete rows skipped` : `${header.length} columns`)]
    const tables: Table[] = [{
        title: 'Statistics', columns: ['Column', 'Total', 'Average', 'Lowest', 'Highest', ...(students ? [] : ['First → last'])],
        rows: numeric.map(c => {
            const first = c.nums[0], last = c.nums[c.nums.length - 1]
            return [c.name, fmt(c.nums.reduce((a, b) => a + b, 0)), fmt(mean(c.nums)), fmt(Math.min(...c.nums)), fmt(Math.max(...c.nums)),
                ...(students ? [] : [first ? `${last >= first ? '+' : ''}${fmt(((last - first) / Math.abs(first)) * 100, 1)}%` : '–'])]
        }),
    }]

    let points: Chart['points']
    let title: string
    if (students) {
        const avg = body.map((r, k) => ({ label: label(r, k), value: numeric.map(c => toNumber(r[c.i])).filter((x): x is number => x !== null) }))
            .filter(x => x.value.length).map(x => ({ label: x.label, value: Math.round(mean(x.value) * 100) / 100 }))
        const ranked = [...avg].sort((a, b) => b.value - a.value)
        const weakest = [...numeric].sort((a, b) => mean(a.nums) - mean(b.nums))[0]
        highlights.push(h('Class average', fmt(mean(avg.map(a => a.value)), 1)), h('Highest average', fmt(ranked[0].value, 1), ranked[0].label), h('Lowest column', weakest.name, `Average ${fmt(mean(weakest.nums), 1)}`))
        tables.push({ title: 'Students by average', columns: ['Rank', 'Student', 'Average', 'Lowest in'], rows: ranked.map(a => {
            const r = body.find((x, k) => label(x, k) === a.label)!
            const low = numeric.map(c => ({ name: c.name, v: toNumber(r[c.i]) })).filter(x => x.v !== null).sort((x, y) => x.v! - y.v!)[0]
            return [String(ranked.findIndex(x => x.value === a.value) + 1), a.label, fmt(a.value), low ? `${low.name} (${fmt(low.v!)})` : '–']
        }) })
        points = ranked
        title = 'Average per student'
    } else {
        const main = numeric[0]
        highlights.push(...numeric.slice(0, 3).map(c => h(`Average ${c.name}`, fmt(mean(c.nums)), `Highest ${fmt(Math.max(...c.nums))}`)))
        // rows with the same label (e.g. city) are added together
        const sums = new Map<string, number>()
        body.forEach((r, k) => { const v = toNumber(r[main.i]); if (v !== null) sums.set(label(r, k), (sums.get(label(r, k)) ?? 0) + v) })
        points = [...sums].map(([l, value]) => ({ label: l, value: Math.round(value * 100) / 100 }))
        title = `${main.name}${labelCol ? ` by ${labelCol.name}` : ''}`
    }
    if (points.length > 24) { points = points.slice(0, 24); title += ' (first 24)' }
    return { highlights, tables, chart: { title, points } }
}

/** Log lines: level counts and the messages that repeat most. */
export function logStats(input: Input): Computed {
    const all = String(input.logs ?? '').split(/\r?\n/).filter(l => l.trim())
    const count = { Errors: 0, Warnings: 0, Info: 0 }
    const groups = new Map<string, number>()
    for (const l of all) {
        const level = /\b(ERROR|FATAL|CRITICAL|EXCEPTION|SEVERE)\b/i.test(l) ? 'Errors' : /\bWARN(ING)?\b/i.test(l) ? 'Warnings' : /\b(INFO|DEBUG|TRACE)\b/i.test(l) ? 'Info' : null
        if (level) count[level]++
        if (level === 'Errors' || level === 'Warnings') {
            // same message with other times and numbers counts as one
            const key = l.replace(/^[\d\-/:.,TZ+\s[\]]+/, '').replace(/\d+/g, '#').trim().slice(0, 120)
            groups.set(key, (groups.get(key) ?? 0) + 1)
        }
    }
    const top = [...groups].sort((a, b) => b[1] - a[1]).slice(0, 10)
    return {
        highlights: [h('Log lines', fmt(all.length)), h('Errors', fmt(count.Errors)), h('Warnings', fmt(count.Warnings)), h('Different problems', fmt(groups.size))],
        tables: top.length ? [{ title: 'Most repeated problems', columns: ['Message (numbers shown as #)', 'Times'], rows: top.map(([m, c]) => [m, String(c)]) }] : [],
        chart: { title: 'Lines per level', points: Object.entries(count).map(([label, value]) => ({ label, value })) },
    }
}

/* ─── engineering ─── */

export function concrete(input: Input): Computed {
    const [l, w, d, nos] = [n(input.length), n(input.width), n(input.depth) / 1000, Math.max(1, n(input.nos, 1))]
    if (l <= 0 || w <= 0 || d <= 0) throw new InputError('Length, width and depth must be more than zero.')
    const mix = ({ '1:3:6': [1, 3, 6], '1:2:4': [1, 2, 4], '1:1.5:3': [1, 1.5, 3] } as Record<string, number[]>)[input.grade] ?? [1, 1.5, 3]
    const wastage = Math.min(20, Math.max(0, n(input.wastage)))
    const net = l * w * d * nos
    const wet = net * (1 + wastage / 100)
    const dry = wet * 1.54
    const parts = mix[0] + mix[1] + mix[2]
    const cement = (dry * mix[0]) / parts, sand = (dry * mix[1]) / parts, stone = (dry * mix[2]) / parts
    const kg = cement * 1440
    return {
        highlights: [h('Concrete volume', `${fmt(net)} m³`, `${fmt(wet)} m³ with ${fmt(wastage)}% wastage`), h('Cement', `${fmt(Math.ceil(kg / 50), 0)} bags`, '50 kg bags'), h('Sand', `${fmt(sand)} m³`, `${fmt(sand * 35.3147, 0)} cu ft`), h('Aggregate', `${fmt(stone)} m³`, `${fmt(stone * 35.3147, 0)} cu ft`)],
        tables: [{ title: 'Material calculation', columns: ['Step', 'Working', 'Result'], rows: [
            ['Net volume', `${fmt(l)} × ${fmt(w)} × ${fmt(d, 3)} × ${fmt(nos)}`, `${fmt(net, 3)} m³`],
            ['With wastage', `+ ${fmt(wastage)}%`, `${fmt(wet, 3)} m³`],
            ['Dry volume', '× 1.54', `${fmt(dry, 3)} m³`],
            ['Cement', `${mix[0]}/${parts} of dry volume × 1440 kg/m³`, `${fmt(kg, 0)} kg`],
            ['Sand', `${mix[1]}/${parts} of dry volume`, `${fmt(sand, 3)} m³`],
            ['Aggregate', `${mix[2]}/${parts} of dry volume`, `${fmt(stone, 3)} m³`],
        ] }],
        warnings: ['Reinforcement steel and formwork are not included in this calculation.'],
    }
}

export function electricalLoad(input: Input): Computed {
    const { items, warnings } = lines(input.loads, 2, 'LED light, 20, 12 (name, quantity, watts)')
    const three = input.supply === '3'
    const demand = Math.min(100, Math.max(10, n(input.demand, 70))) / 100
    const pf = Math.min(100, Math.max(50, n(input.pf, 90))) / 100
    const total = items.reduce((s, i) => s + i.nums[0] * i.nums[1], 0)
    if (!total) throw new InputError('The total load is zero. Check the quantity and watts of each line.')
    const max = total * demand
    const amps = max / ((three ? Math.sqrt(3) * 415 : 230) * pf)
    const next = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630].find(b => b >= amps * 1.25)
    return {
        highlights: [h('Connected load', `${fmt(total / 1000)} kW`), h('Maximum demand', `${fmt(max / 1000)} kW`, `At ${fmt(demand * 100)}% demand factor`), h('Design current', `${fmt(amps, 1)} A`, three ? 'Per phase, balanced' : 'Single phase'), h('Main breaker, first estimate', next ? `${next} A` : 'Above 630 A', '25% above design current')],
        tables: [{ title: 'Load schedule', columns: ['Load', 'Quantity', 'Watts each', 'Total W'], rows: items.map(i => [i.name, fmt(i.nums[0]), fmt(i.nums[1]), fmt(i.nums[0] * i.nums[1])]) }],
        chart: { title: 'Connected load', unit: 'W', points: items.map(i => ({ label: i.name, value: i.nums[0] * i.nums[1] })) },
        warnings: [...warnings, 'Cable size and breaker must be fixed after checking voltage drop, short-circuit level and motor starting current.'],
    }
}

/* ─── business ─── */

export function sprint(input: Input): Computed {
    const { items, warnings } = lines(input.stories, 1, 'Login page, 16 (name, hours)')
    const capacity = Math.max(0, n(input.team, 1) * n(input.days, 10) - n(input.leave)) * n(input.focus, 6)
    if (!capacity) throw new InputError('Leave days use up the whole sprint. Check the people, working days and leave.')
    const asked = items.reduce((s, i) => s + i.nums[0], 0)
    return {
        highlights: [h('Real capacity', `${fmt(capacity)} h`, `${fmt(n(input.team) * n(input.days) - n(input.leave))} person-days × ${fmt(n(input.focus))} h`), h('Work requested', `${fmt(asked)} h`, `${items.length} stories`), h('Load', `${fmt((asked / capacity) * 100, 0)}%`, asked > capacity ? `${fmt(asked - capacity)} h too much` : `${fmt(capacity - asked)} h free`)],
        tables: [{ title: 'Stories', columns: ['Story', 'Hours', 'Share of capacity'], rows: items.map(i => [i.name, fmt(i.nums[0]), `${fmt((i.nums[0] / capacity) * 100, 0)}%`]) }],
        warnings: asked > capacity ? [...warnings, 'All the stories do not fit in this sprint. Some must move to the next one.'] : warnings,
    }
}

export function pricing(input: Input): Computed {
    const [cost, price, units, fixed] = [n(input.cost), n(input.price), n(input.units), n(input.fixed)]
    if (price <= 0) throw new InputError('Selling price must be more than zero.')
    const row = (p: number) => {
        const m = p - cost
        return [inr(p), inr(m), `${fmt((m / p) * 100, 1)}%`, inr(m * units - fixed), m > 0 ? fmt(Math.ceil(fixed / m), 0) : 'Never']
    }
    const margin = price - cost
    const profit = margin * units - fixed
    return {
        highlights: [h('Margin per unit', inr(margin), `${fmt((margin / price) * 100, 1)}% of price`), h('Monthly profit', inr(profit), `At ${fmt(units)} units`), h('Break-even', margin > 0 ? `${fmt(Math.ceil(fixed / margin), 0)} units` : 'Not possible', 'Per month'), h('Monthly sales', inr(price * units))],
        tables: [{ title: 'Price options (same number of units)', columns: ['Price', 'Margin', 'Margin %', 'Monthly profit', 'Break-even units'], rows: [0.9, 0.95, 1, 1.05, 1.1, 1.2].map(f => row(Math.round(price * f))) }],
        chart: { title: 'Monthly money flow', unit: '₹', points: [{ label: 'Sales', value: price * units }, { label: 'Product cost', value: cost * units }, { label: 'Fixed cost', value: fixed }, { label: 'Profit', value: profit }] },
        warnings: margin <= 0 ? ['You lose money on every unit at this price.'] : profit < 0 ? ['At this volume the business makes a loss.'] : [],
    }
}

export function inventory(input: Input): Computed {
    const { items, warnings } = lines(input.stock, 3, 'Item A, 120, 8, 10 (name, stock, sold per day, supplier days)')
    const safety = n(input.safety, 5), cover = n(input.cover, 30)
    const rows = items.map(({ name, nums: [stock, daily, lead] }) => {
        const left = daily > 0 ? stock / daily : Infinity
        const point = daily * (lead + safety)
        const now = daily > 0 && stock <= point
        return { name, stock, left, point, now, late: left < lead, buy: now ? Math.max(0, Math.ceil(daily * (lead + safety + cover) - stock)) : 0 }
    }).sort((a, b) => a.left - b.left)
    const order = rows.filter(r => r.now)
    return {
        highlights: [h('Items checked', fmt(rows.length)), h('Order now', fmt(order.length), order.map(r => r.name).slice(0, 3).join(', ') || 'Nothing to order'), h('Runs out first', rows[0].name, rows[0].left === Infinity ? 'No sales' : `In ${fmt(rows[0].left, 1)} days`), h('Will run out before delivery', fmt(rows.filter(r => r.late).length))],
        tables: [{ title: 'Reorder plan', columns: ['Item', 'Stock', 'Days left', 'Reorder at', 'Status', 'Buy'], rows: rows.map(r => [r.name, fmt(r.stock), r.left === Infinity ? 'No sales' : fmt(r.left, 1), fmt(Math.ceil(r.point)), r.late ? 'Late, order today' : r.now ? 'Order now' : 'OK', r.buy ? fmt(r.buy) : '–']) }],
        chart: { title: 'Days of stock left', unit: 'days', points: rows.filter(r => r.left !== Infinity).slice(0, 24).map(r => ({ label: r.name, value: Math.round(r.left * 10) / 10 })) },
        warnings,
    }
}

export function recipe(input: Input): Computed {
    const { items, warnings } = lines(input.ingredients, 1, 'Paneer, 320 (name, cost)')
    const portions = Math.max(1, n(input.portions, 1)), price = n(input.price), target = Math.min(90, Math.max(5, n(input.target, 30)))
    if (price <= 0) throw new InputError('Selling price must be more than zero.')
    const total = items.reduce((s, i) => s + i.nums[0], 0)
    const each = total / portions
    return {
        highlights: [h('Cost per portion', inr(each), `${inr(total)} for the batch`), h('Food cost', `${fmt((each / price) * 100, 1)}%`, `Target ${fmt(target)}%`), h('Earned per portion', inr(price - each), 'Before rent, staff and packing'), h('Price for target', inr(each / (target / 100)))],
        tables: [{ title: 'Ingredient cost', columns: ['Ingredient', 'Batch cost', 'Per portion', 'Share'], rows: [...items].sort((a, b) => b.nums[0] - a.nums[0]).map(i => [i.name, inr(i.nums[0]), inr(i.nums[0] / portions), total ? `${fmt((i.nums[0] / total) * 100, 0)}%` : '–']) }],
        chart: { title: 'Where the cost goes', unit: '₹', points: [...items].sort((a, b) => b.nums[0] - a.nums[0]).map(i => ({ label: i.name, value: i.nums[0] })) },
        warnings: each > price ? [...warnings, 'The ingredients cost more than the selling price.'] : warnings,
    }
}

export function production(input: Input): Computed {
    const { items, warnings } = lines(input.orders, 2, 'Bracket A, 2000, 80 (product, quantity, units per hour)')
    if (items.some(i => !i.nums[1])) throw new InputError('Units per hour must be more than zero for every product.')
    const perDay = n(input.machines, 1) * n(input.hours, 8) * (Math.min(100, Math.max(10, n(input.efficiency, 80))) / 100)
    if (perDay <= 0) throw new InputError('Machines and hours per day must be more than zero.')
    const jobs = items.map(i => ({ name: i.name, qty: i.nums[0], hours: i.nums[0] / i.nums[1] }))
    const total = jobs.reduce((s, j) => s + j.hours, 0)
    return {
        highlights: [h('Machine hours needed', `${fmt(total, 1)} h`), h('Capacity per day', `${fmt(perDay, 1)} h`, `${fmt(n(input.machines))} machines at ${fmt(n(input.efficiency, 80))}%`), h('Working days needed', fmt(total / perDay, 1), 'If work can be shared between machines')],
        tables: [{ title: 'Load per order', columns: ['Product', 'Quantity', 'Machine hours', 'Share of load'], rows: jobs.map(j => [j.name, fmt(j.qty), fmt(j.hours, 1), `${total ? fmt((j.hours / total) * 100, 0) : 0}%`]) }],
        chart: { title: 'Machine hours per product', unit: 'h', points: jobs.map(j => ({ label: j.name, value: Math.round(j.hours * 10) / 10 })) },
        warnings: [...warnings, 'Set-up and changeover time is not included.'],
    }
}

export function storeFunnel(input: Input): Computed {
    const [visitors, orders, aov, returns] = [n(input.visitors), n(input.orders), n(input.aov), Math.min(100, Math.max(0, n(input.returns)))]
    if (visitors <= 0) throw new InputError('Visitors per month must be more than zero.')
    const sales = orders * aov, net = sales * (1 - returns / 100)
    return {
        highlights: [h('Conversion', `${fmt((orders / visitors) * 100)}%`, 'Orders ÷ visitors'), h('Monthly sales', inr(sales)), h('After returns', inr(net), `${fmt(returns)}% returned`), h('Sales per visitor', inr(sales / visitors))],
        tables: [{ title: 'What one change is worth per month', columns: ['Change', 'Extra sales before returns'], rows: [
            ['Conversion up by 0.5 points', inr(visitors * 0.005 * aov)], ['Average order up 10%', inr(sales * 0.1)], ['Visitors up 10%', inr(sales * 0.1)], ['Returns cut by half (sales kept)', inr(sales * (returns / 200))],
        ] }],
        warnings: orders > visitors ? ['Orders are higher than visitors. Please check the numbers.'] : [],
    }
}

export function distribution(input: Input): Computed {
    const [now, target, reps, calls] = [n(input.outlets), n(input.target), Math.max(1, n(input.reps, 1)), Math.max(1, n(input.calls, 25))]
    const perDay = reps * calls
    return {
        highlights: [h('New outlets needed', fmt(Math.max(0, target - now))), h('Shop visits per day', fmt(perDay), `${fmt(reps)} people × ${fmt(calls)}`), h('Days to visit every target outlet once', fmt(Math.ceil(target / perDay))), h('Coverage today', target ? `${fmt((now / target) * 100, 0)}%` : '–', `${fmt(now)} of ${fmt(target)}`)],
        tables: [],
    }
}
