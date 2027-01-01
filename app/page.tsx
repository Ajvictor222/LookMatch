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

  const [dark,setDark]=useState(false)
  return <main className={dark?'night':''}>
    <div className="strip">Free style guide &nbsp; · &nbsp; Your selfie stays on your device</div>
    <header><div className="wrap bar">
      <a className="logo" href="#">LookMatch<span>.</span></a>
      <nav><a href="#analysis">Face shape</a><a href="#hair">Hairstyles</a><a href="#frames">Eyewear</a><a href="#colors">Colors</a></nav>
      <button className="theme" aria-label="Dark mode" aria-pressed={dark} onClick={()=>setDark(!dark)}>{dark?'☀':'☾'}</button>
      <Account shape={shape} occasion={occasion} restore={(value,palette)=>{
      select(value);setOccasion(palette);status('')
    }}/>
    </div></header>
    <div className="wrap hero">
      <section>
        <small>Your personal style guide</small>
        <h1>Discover what<br/>looks good <em>on you.</em></h1>
        <p>Find hairstyles and glasses that suit your face shape, then choose a color palette for your plans.</p>
        <div className="tags"><span>Face shape</span><span>Hair &amp; eyewear</span><span>Outfit colors</span></div>
        <div className="actions"><a className="cta" href="#analysis">Analyze my face</a><a className="cta outline" href="#guide">Explore styles</a></div>
      </section>
      <div className="photos">
        <a href="#hair"><img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800" alt="Hairstyle inspiration"/><span>Hairstyles ↗</span></a>
        <a href="#frames"><img src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=600" alt="Tortoiseshell frames"/><span>Eyewear ↗</span></a>
        <a href="#colors" className="swatches">{palettes[occasion].map(c=><i key={c} style={{background:c}}/>)}<span>Colors ↗</span></a>
      </div>
    </div>
    <div className="wrap studio" id="analysis">
      <section><small>Face shape finder</small><h2>Find your shape</h2>
        <p>Use a front-facing selfie with your hair back, or choose a shape below.</p>
        <fieldset disabled={busy}>
          <label>Choose a front-facing selfie
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
              const file=e.target.files?.[0]
              e.target.value=''
              if(file) void check(file)
            }}/>
          </label>
          <small className="hint">JPEG, PNG or WebP · 8 MB max. The model downloads from jsDelivr and Google. Your photo stays on this device.</small>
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
      <article aria-live="polite" id="guide">
        <small>{shape?'YOUR STYLE GUIDE':'SAMPLE GUIDE'}</small>
        <h2>{shape??'Oval'}</h2>
        <h3 id="hair">Hair</h3><p>{styles[shape??'Oval'][0]}</p>
        <h3 id="frames">Eyewear</h3><p>{styles[shape??'Oval'][1]}</p>
        <h3 id="colors">{occasion} palette</h3>
        <div className="flex gap-2 my-4">{palettes[occasion].map(c=>
          <div className="flex-1" key={c}><div className="h-16 rounded-lg" style={{background:c}}/>
          <span className="text-xs">{c.replace(/([a-z])([A-Z])/g,'$1 $2')}</span></div>)}</div>
        <p>Try the first color as a base, the second as a layer and the third as an accent.</p>
        {shape&&<button onClick={()=>{select(undefined);status('');setOccasion('Everyday')}}>Start over ↗</button>}
      </article>
    </div>
  </main>
}
