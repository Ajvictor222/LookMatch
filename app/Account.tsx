'use client'
import {createClient, type User} from '@supabase/supabase-js'
import {useEffect,useState} from 'react'
import {palettes,type Shape} from '../lib/style'

type Occasion=keyof typeof palettes
type Guide={id:string,shape:Shape,occasion:Occasion,created_at:string}
type Props={shape?:Shape,occasion:Occasion,restore:(shape:Shape|undefined,occasion:Occasion)=>void}
const url=process.env.NEXT_PUBLIC_SUPABASE_URL
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const client=typeof window!=='undefined' && url && key ? createClient(url,key) : null
const modes=['Sign in','Create account','Forgot password','Set new password'] as const

export default function Account(props:Props){
  const [user,setUser]=useState<User|null>(null)
  const [open,toggle]=useState(false)
  const [mode,setMode]=useState<typeof modes[number]>('Sign in')
  const [note,notify]=useState('')
  const [busy,wait]=useState(false)
  useEffect(()=>{
    if(!client)return
    const {data}=client.auth.onAuthStateChange((event,session)=>{
      setUser(session?.user??null)
      if(event==='PASSWORD_RECOVERY'){setMode('Set new password');toggle(true)}
      if(event==='SIGNED_OUT'){setMode('Sign in');notify('');toggle(false)}
    })
    return ()=>data.subscription.unsubscribe()
  },[])
  const recovery=mode==='Set new password'
  return <section className="mt-5 rounded-2xl border border-[#cad1c5] p-4">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <button aria-expanded={open} onClick={()=>toggle(!open)}>{open?'Close':user?'My dashboard':'Sign in / Register'}</button>
      <small>{user?'My LookMatch':'Use the guide for free. Sign in to save your looks.'}</small>
    </div>
    {open && (user&&!recovery ? <Dashboard key={user.id} user={user} {...props}/> :
    <form className="max-w-md mx-auto py-5" onSubmit={async e=>{
      e.preventDefault()
      if(!client){notify('Account service unavailable. Please try again later.');return}
      const form=new FormData(e.currentTarget)
      const email=String(form.get('email')??'').trim()
      const password=String(form.get('password')??'')
      wait(true);notify('')
      try{
        const auth=client.auth
        const redirectTo=window.location.origin
        const response=recovery?await auth.updateUser({password}):
          mode==='Forgot password'?await auth.resetPasswordForEmail(email,{redirectTo}):
          mode==='Create account'?await auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}):
          await auth.signInWithPassword({email,password})
        if(response.error){notify(response.error.message);return}
        if(recovery){setMode('Sign in');notify('Password updated.')}
        else if(mode==='Forgot password')notify('If your account exists, check your inbox for a reset link.')
        else if(mode==='Create account')notify('Check your inbox for a confirmation link or sign in if already registered.')
      }catch{notify('Connection failed. Please try again.')}finally{wait(false)}
    }}>
      <fieldset disabled={busy} key={mode}>
        <h2 className="text-3xl">{mode}</h2>
        {!recovery&&<label>Email<input name="email" type="email" autoComplete="email" required/></label>}
        {mode!=='Forgot password'&&<label>{mode==='Sign in'?'Password':'Password (8 characters minimum)'}<input name="password" type="password" required minLength={mode==='Sign in'?1:8} autoComplete={mode==='Sign in'?'current-password':'new-password'}/></label>}
        <button type="submit">{busy?'Please wait…':mode==='Forgot password'?'Send reset link':mode}</button>
        {!recovery&&<div className="flex gap-4 mt-5 flex-wrap">{modes.slice(0,3).filter(m=>m!==mode).map(m=><button className="!bg-transparent !p-0 underline" type="button" key={m} onClick={()=>{setMode(m);notify('')}}>{m}</button>)}</div>}
        {!recovery&&process.env.NEXT_PUBLIC_GOOGLE_ENABLED==='true'&&<button type="button" className="mt-4" onClick={async()=>{
          const result=await client?.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin}})
          if(result?.error)notify(result.error.message)
        }}>Continue with Google</button>}
      </fieldset>
      <p role="status">{note}</p>
    </form>)}
  </section>
}

function Dashboard({user,shape,occasion,restore}:Props & {user:User}){
  const [name,rename]=useState('')
  const [preferred,prefer]=useState<Occasion>('Everyday')
  const [history,list]=useState<Guide[]>([])
  const [busy,wait]=useState(true)
  const [message,report]=useState('')
  useEffect(()=>{
    if(!client)return
    let active=true
    Promise.all([
      client.from('profiles').select('display_name,occasion').eq('user_id',user.id).maybeSingle(),
      client.from('guides').select('id,shape,occasion,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(50)
    ]).then(([profile,guides])=>{
      if(!active)return
      if(profile.error||guides.error)report('Could not load your dashboard. Reopen it to retry.')
      if(profile.data){rename(profile.data.display_name);prefer(profile.data.occasion)}
      if(guides.data)list(guides.data as Guide[])
      wait(false)
    })
    return ()=>{active=false}
  },[user.id])
  async function act(action:()=>Promise<string>){
    wait(true);report('')
    try{report(await action())}catch{report('Could not complete that action. Please retry.')}finally{wait(false)}
  }
  if(!client)return null
  const db=client
  return <fieldset disabled={busy} className="pt-5 min-w-0">
    <div className="flex flex-wrap items-center gap-3"><strong className="break-all">{user.email}</strong>
      <button onClick={()=>act(async()=>{const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;return ''})}>Sign out</button></div>
    <div className="grid gap-6 md:grid-cols-2 mt-5">
      <form onSubmit={e=>{e.preventDefault();void act(async()=>{
        if(!name.trim())return 'Enter a display name.'
        const {error}=await db.from('profiles').upsert({user_id:user.id,display_name:name.trim(),occasion:preferred})
        if(error)throw error
        restore(shape,preferred)
        return 'Profile saved and palette applied.'
      })}}>
        <label>Display name<input required maxLength={60} value={name} onChange={e=>rename(e.target.value)}/></label>
        <label>Favorite occasion<select value={preferred} onChange={e=>prefer(e.target.value as Occasion)}>{Object.keys(palettes).map(o=><option key={o}>{o}</option>)}</select></label>
        <button>Save profile</button>
      </form>
      <div><strong>Saved looks</strong>
        <p>Save only your shape, occasion and date. Photos stay on your device.</p>
        {shape?<button onClick={()=>act(async()=>{
          const {data,error}=await db.from('guides').insert({shape,occasion,user_id:user.id}).select('id,shape,occasion,created_at').single()
          if(error)throw error
          list(old=>[data as Guide,...old].slice(0,50))
          return 'Look saved.'
        })}>Save {shape} · {occasion}</button>:<small>Choose a face shape below to save a look.</small>}
        <ul className="mt-3 max-h-64 overflow-auto">{history.map(g=><li key={g.id} className="flex flex-wrap gap-2 py-2">
          <button onClick={()=>restore(g.shape,g.occasion)}>{g.shape} · {g.occasion} · {new Date(g.created_at).toLocaleDateString()}</button>
          <button onClick={()=>{if(confirm('Remove this saved look?'))void act(async()=>{
            const {error}=await db.from('guides').delete().eq('id',g.id).eq('user_id',user.id)
            if(error)throw error
            list(old=>old.filter(item=>item.id!==g.id));return 'Look removed.'
          })}}>Remove</button>
        </li>)}</ul>
      </div>
    </div>
    <div role="status">{busy?'Working…':message}</div>
  </fieldset>
}
