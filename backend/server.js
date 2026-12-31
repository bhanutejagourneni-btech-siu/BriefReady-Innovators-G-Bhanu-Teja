import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

const vagueWords = ['soon', 'asap', 'nice', 'good', 'modern', 'simple', 'quickly', 'etc', 'something', 'like that']
const checks = [
  ['deadline', ['deadline', 'by ', 'date', 'tomorrow', 'week'], 'What is the exact deadline?'],
  ['budget', ['budget', 'rs', '₹', '$', 'price', 'cost'], 'What is the budget for this work?'],
  ['audience', ['audience', 'users', 'customers', 'students', 'clients'], 'Who is this for? Who will use it?'],
  ['format', ['website', 'app', 'poster', 'video', 'pdf', 'logo', 'page'], 'What exactly should be delivered, and in what format?'],
  ['contact', ['email', 'phone', 'whatsapp', 'contact'], 'Who should we contact for approval?']
]

app.get('/', (req, res) => {
  res.json({ message: 'BriefReady backend is running' })
})

app.post('/api/analyse', (req, res) => {
  const text = req.body.text || ''
  const sentences = text.split(/[.\n]/).map(s => s.trim()).filter(s => s.length > 3)
  const unclear = sentences.filter(s => vagueWords.some(w => s.toLowerCase().includes(w)))
  const confirmed = sentences.filter(s => !unclear.includes(s))
  const lower = text.toLowerCase()
  const missing = checks.filter(([, keys]) => !keys.some(k => lower.includes(k)))
  const questions = [
    ...missing.map(m => m[2]),
    ...unclear.map(s => `You said "${s}". Can you explain this clearly?`)
  ]
  res.json({ confirmed, unclear, missing: missing.map(m => m[0]), questions })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`))