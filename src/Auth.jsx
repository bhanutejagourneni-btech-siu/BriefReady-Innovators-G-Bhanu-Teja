import { useState } from 'react'
import { supabase } from './supabase.js'

async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim().toLowerCase()))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function Auth() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [show, setShow] = useState(false)
  const [mode, setMode] = useState('login')
  const [msg, setMsg] = useState('')

  async function submit() {
    setMsg('Please wait...')
    if (mode === 'signup') {
      if (!name.trim()) return setMsg('Please enter your name')
      if (phone.replace(/\D/g, '').length < 10) return setMsg('Enter a valid phone number')
      if (password !== confirm) return setMsg('Passwords do not match')
      if (!question.trim() || !answer.trim()) return setMsg('Write your security question and answer')
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name, phone, security_question: question, security_answer: await hash(answer) } }
      })
      if (error) return setMsg(error.message)
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id, full_name: name, phone, email,
          security_question: question, security_answer: await hash(answer)
        })
      }
      setMsg('Account created. Now login.')
    } else if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
      setMsg(error ? error.message : 'Reset link sent. Check inbox and spam.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      setMsg(error ? error.message : '')
    }
  }

  const passField = (label, value, setValue) => (
    <>
      <label>{label}</label>
      <div className="passrow">
        <input type={show ? 'text' : 'password'} value={value} onChange={e => setValue(e.target.value)} placeholder="Minimum 6 characters" />
        <button type="button" onClick={() => setShow(!show)}>{show ? '🙈' : '👁️'}</button>
      </div>
    </>
  )

  return (
    <div className="page">
      <h1>BriefReady</h1>
      <p className="sub">{mode === 'signup' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Login to continue'}</p>
      <section className="auth">
        {mode === 'signup' && (<>
          <label>Full Name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          <label>Phone Number</label>
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="98765 43210" />
        </>)}
        <label>Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
        {mode !== 'forgot' && passField('Password', password, setPassword)}
        {mode === 'signup' && (<>
          {passField('Confirm Password', confirm, setConfirm)}
          <label>For Security Write any common question you remember</label>
          <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ex: What is my favourite teacher name?" />
          <label>Answer</label>
          <input value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write your answer" />
        </>)}
        <button className="primary" onClick={submit}>
          {mode === 'signup' ? 'Sign Up' : mode === 'forgot' ? 'Send Reset Link' : 'Login'}
        </button>
        {mode === 'login' && <button className = "linkbtn"onClick={() => setMode('forgot')}>Forgot Password?</button>}
        <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
          {mode === 'signup' ? 'Already have an account? Login' : 'New here? Sign Up'}
        </button>
        {msg && <p>{msg}</p>}
      </section>
    </div>
  )
}