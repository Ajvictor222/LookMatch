'use client'
import {useState} from 'react'
import Account from './Account'
import {styles, palettes, type Shape} from '../lib/style'
import {analyze} from '../lib/analyze'

export default function Home(){
  const [shape,select] = useState<Shape>()
  const [occasion,setOccasion] = useState<keyof typeof palettes>('Everyday')
  const [busy,setBusy] = useState(false)
  const [message,status] = useState('')
  async function check(file:File){
    setBusy(true)
    select(undefined)
    status('Loading the face model and checking your photo…')
    try {
      select(await analyze(file))
      status('This is a rough estimate. You can change the shape below.')
    } catch(e) {
      status(e instanceof Error && /^(Use |Try |Choose |Cannot open)/.test(e.message)
        ? e.message : 'Unable to run the model. Check your connection or pick a shape below.')
    } finally { setBusy(false) }
  }
  return <main className="mx-auto max-w-5xl px-6 pb-16">
    <header className="flex items-center justify-between border-b py-6">
      <strong className="text-2xl tracking-tight">✳ LookMatch</strong><small>PRIVATE STYLE GUIDE</small>
    </header>
    <Account shape={shape} occasion={occasion} restore={(value,palette)=>{
      select(value);setOccasion(palette);status('')
    }}/>
    <div className="grid gap-10 pt-12 md:grid-cols-2 md:pt-24">
      <section>
        <h1>Find your<br/><em>signature look.</em></h1>
        <p>Start with a selfie or pick your face shape. Explore haircuts, frames and colors for your plans.</p>
        <fieldset disabled={busy}>
          <label>Choose a front-facing selfie
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
              const file=e.target.files?.[0]
              e.target.value=''
              if(file) void check(file)
            }}/>
          </label>
          <small>JPEG, PNG or WebP · 8 MB max. The model downloads from jsDelivr and Google. Your photo stays on this device.</small>
          <p role="status">{message}</p>
          <label>Face shape
            <select value={shape??''} onChange={e=>{select(e.target.value as Shape || undefined);status('')}}>
              <option value="">Choose manually</option>
              {Object.keys(styles).map(s=><option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Occasion
            <select value={occasion} onChange={e=>setOccasion(e.target.value as keyof typeof palettes)}>
              {Object.keys(palettes).map(s=><option key={s}>{s}</option>)}
            </select>
          </label>
        </fieldset>
      </section>
      <article aria-live="polite" className="rounded-3xl p-8 md:p-12">
        <small>{shape?'YOUR STYLE GUIDE':'SAMPLE GUIDE'}</small>
        <h2>{shape??'Oval'}</h2>
        <h3>Hair</h3><p>{styles[shape??'Oval'][0]}</p>
        <h3>Eyewear</h3><p>{styles[shape??'Oval'][1]}</p>
        <h3>{occasion} palette</h3>
        <div className="flex gap-2 my-4">{palettes[occasion].map(c=>
          <div className="flex-1" key={c}><div className="h-16 rounded-lg" style={{background:c}}/>
          <span className="text-xs">{c.replace(/([a-z])([A-Z])/g,'$1 $2')}</span></div>)}</div>
        <p>Try the first color as a base, the second as a layer and the third as an accent.</p>
        {shape&&<button onClick={()=>{select(undefined);status('');setOccasion('Everyday')}}>Start over ↗</button>}
      </article>
    </div>
  </main>
}
