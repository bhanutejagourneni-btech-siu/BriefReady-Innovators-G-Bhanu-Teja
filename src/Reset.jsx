import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim().toLowerCase()))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function Reset({ user, done }) {
  const [profile, setProfile] = useState(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [answer, setAnswer] = useState('')
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => setProfile(data))
  }, [])

  const question = profile?.security_question || user.user_metadata?.security_question
  const saved = profile?.security_answer || user.user_metadata?.security_answer

  async function submit() {
    if (password !== confirm) return setMsg('Passwords do not match')
    if (saved && await hash(answer) !== saved) return setMsg('Wrong answer. Try again.')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) setMsg(error.message)
    else { setMsg('Password changed successfully'); done() }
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
      <p className="sub">Set a new password</p>
      <section className="auth">
        {passField('New Password', password, setPassword)}
        {passField('Confirm Password', confirm, setConfirm)}
        {question && (<>
          <label>{question}</label>
          <input value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Your answer" />
        </>)}
        <button className="primary" onClick={submit}>Change Password</button>
        {msg && <p>{msg}</p>}
      </section>
    </div>
  )
}