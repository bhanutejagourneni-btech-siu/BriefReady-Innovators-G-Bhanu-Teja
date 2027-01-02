import { useState } from 'react'
import { useEffect } from 'react'
import { supabase } from './supabase.js'
import Auth from './Auth.jsx'


export default function App() {
    const[showProfile,setShowProfile] = useState(false)
    const [user, setUser] = useState(null)
    const [checked, setChecked] = useState({})
    const [recovery,setRecovery] = useState(false)
useEffect(() => {
  supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
      const { data } = supabase.auth.onAuthStateChange((e, session) => {
      setUser(session?.user || null)
      if (e === 'PASSWORD_RECOVERY') setRecovery(true)
    }) 
  return () => data.subscription.unsubscribe()
}, [])
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [done, setDone] = useState({})
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('briefs') || '[]'))

    const [loading, setLoading] = useState(false)

  async function analyse() {
    if (!text.trim()) return
    setLoading(true)
        let { data, error } = await supabase.functions.invoke('generate-brief', {
      body: { brief: text }
    })
    if (error || !data || data.error) {
      const backup = await supabase.functions.invoke('analyse-brief', {
        body: { brief: text }
      })
      data = backup.data
      error = backup.error
    }
    setLoading(false)
    if (error || data?.error) { alert('AI: ' + (data?.error || error.message)); return }
     const r = {
      confirmed: data.confirmed || [],
      yetToConfirm: data.yetoconfirm || data.yetToConfirm || [],
      unclear: data.unclear || [],
      missing: data.missing || [],
      questions: data.questions || []
    }
    setResult(r)
    setDone({})
    const h = [{ text, date: new Date().toLocaleString() }, ...history].slice(0, 10)
    setHistory(h)
    localStorage.setItem('briefs', JSON.stringify(h))
  } 
   const total = result ? result.confirmed.length : 0
  const doneCount = Object.values(done).filter(Boolean).length
  function copyQuestions() {navigator.clipboard.writeText(result.questions
    .map((q,i) => `${i + 1}. ${q}`)
  .join('\n'))
  alert("Questions copied")
}
 function deleteBrief(i) {
  if (!window.confirm("Delete this brief?")) return

  const h = history.filter((_, x) => x !== i)
  setHistory(h)
  localStorage.setItem('briefs', JSON.stringify(h))
 }  
function clearHistory() {
  if (!window.confirm("Clear all history? This cannot be get undone.")) return
  setHistory([])
  localStorage.removeItem('briefs')
}
  if (recovery && user) return <Reset user={user} done={() => setRecovery(false)} />
if (!user) return <Auth />
  return (
    <div className="page">
              <div className="topbar">
        <h1>BriefReady</h1>
      <div className="profile-wrap">
  <button className="avatar" onClick={() => setShowProfile(!showProfile)}>
    {(user.user_metadata?.full_name || user.email)[0].toUpperCase()}
  </button>
  {showProfile && (
    <div className="profile-box">
      <p className="profile-name">{user.user_metadata?.full_name || user.email}</p>
      <p className="profile-id">ID: {user.id.slice(0,8)}</p>
      <button className="logout-btn" onClick={() => supabase.auth.signOut()}>Logout</button>
    </div>
  )}
</div>
      </div>
      <p className="sub">Paste a messy client request. Get a clear checklist, and see what is unclear or missing.</p>

      <textarea rows="6" value={text} onChange={e => setText(e.target.value)}
        placeholder="Example: Make a nice modern website for our shop soon. Add photos and contact details." />
      <button className="primary" onClick={analyse} disabled={!text.trim() || loading}>{loading ? 'AI is reading....':'Analyse Brief'}</button>

     {result && (
  <div>
    <div className= "grid">
      <div className="card">
        <h3>✅ Confirmed</h3>
        {result.confirmed?.map((p,i)=><p key={i}>• {p}</p>)}
      </div>
      <div className="card">
        <h3>⏳ Yet to Confirm</h3>
       {[...(result.yetToConfirm||[]), ...(result.unclear||[]), ...(result.missing||[])].map((p,i)=><p key={i}>• {p}</p>)}
        </div>
    </div>

  <div className="card">
  <h3>☑ Checklist</h3>
  {result.confirmed?.map((p,i)=>(
  <label key={'c'+i} className="check done">
    <input type="checkbox" checked readOnly />
    {' '}{p} — Confirmed
  </label>
))}
  {[...(result.yetToConfirm||[]), ...(result.unclear||[]), ...(result.missing||[])].map((p,i)=>(
    <label key={i} className={checked[i] ? 'check done' : 'check pending'}>
      <input type="checkbox" checked={!!checked[i]}
        onChange={()=>setChecked({...checked, [i]: !checked[i]})} />
      {' '}{p} {checked[i] ? '— Confirmed' : '— Yet to Confirm'}
    </label>
  ))}
</div>
    
    <div className="grid">
  <div className="card">
    <h3>🌫️ Unclear</h3>
    {result.unclear?.map((p,i)=><p key={i}>• {p}</p>)}
  </div>
  <div className="card">
    <h3>🚫 Missing</h3>
    {result.missing?.map((p,i)=><p key={i}>• {p}</p>)}
  </div>
</div>

    <div className="card">
      <h3>❓ Questions</h3>
           {result.questions?.map((p,i)=><p key={i}>• {p}</p>)}
     <button onClick={copyQuestions}>Copy</button>
 
    </div>
  </div>
)}

      {history.length > 0 && (
  <section className="history">
    <h2>History</h2>
    <button className = "clear-btn" onClick={clearHistory}>Clear all</button>
    {history.map((h, i) => (
      <p key={i}>
        <span onClick={() => setText(h.text)}>
          {h.date} - {h.text.slice(0, 60)}...
        </span>
        <button class = "delete-btn"onClick={() => deleteBrief(i)}>Delete</button>
      </p>
    ))}
  </section>
)}
    </div>
  )
}
