import React,{useState,useEffect,createContext,useContext} from 'react';
const Location=createContext('/');
export function FileRouter({children}:any){const [path,setPath]=useState(location.hash.slice(1)||'/');useEffect(()=>{const fn=()=>setPath(location.hash.slice(1)||'/');addEventListener('hashchange',fn);return()=>removeEventListener('hashchange',fn)},[]);return <Location.Provider value={path}>{children}</Location.Provider>}
export function Routes({children}:any){const path=useContext(Location);return React.Children.toArray(children).find((c:any)=>c.props.path===path)||<p>الصفحة غير موجودة. <a href="#/">الرئيسية</a></p>}
export function Route({element}:any){return element}
export function Link({to,children}:any){return <a href={'#'+to}>{children}</a>}
export function TextLink({href,children}:any){return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>}
export function FileCard({children,...props}:any){return <main className="page" lang={props.lang} dir={props.dir}>{children}</main>}
export function Header({title,fact,intro}:any){return <header><h1>{title}</h1><p className="muted">{fact}</p>{intro&&<p>{intro}</p>}</header>}
export function Group({label,heading,children}:any){return <section className="group">{typeof heading==='string'?<><p className="muted">{label}</p><h2>{heading}</h2></>:<h2>{label}</h2>}{children}</section>}
export function Paragraph({children}:any){return <p>{typeof children==='string'?children.split(/(\d{4}-\d{2}-\d{2})/g).map((s:string,i:number)=>/^\d{4}-\d{2}-\d{2}$/.test(s)?<bdi key={i} dir="ltr" className="set-date">{s}</bdi>:s):children}</p>}
export function Text({children}:any){return <div>{children}</div>}
export function Callout({title,children,tone}:any){return <aside className={'callout '+(tone||'')}><strong>{title}</strong><div>{children}</div></aside>}
export function Closing({children}:any){return <footer>{children}</footer>}
export function Rows({children}:any){return <div className="rows">{children}</div>}
export function Row({number,name,detail}:any){return <article className="row">{number!==undefined&&<span className="number">{number}.</span>}<div><h3>{name}</h3><p>{detail}</p></div></article>}
export function Facts({items}:any){return <dl>{items.map((v:any,i:number)=><div className="fact" key={i}><dt>{v.label}</dt><dd>{v.value}</dd></div>)}</dl>}
export function FileButton({children,onClick,disabled,selected,variant}:any){return <button type="button" onClick={onClick} disabled={disabled} aria-pressed={selected===undefined?undefined:!!selected} className={(selected?'selected ':'')+(variant==='primary'?'primary':'')}>{children}</button>}
export function TextField({label,value,onChange,placeholder}:any){return <label className="set-field">{label}<input dir={String(label).includes('YYYY-MM')?'ltr':undefined} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>}
export function CopyButton({text,label}:any){const [status,setStatus]=useState('');return <><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(text);setStatus('تم النسخ')}catch{setStatus('تعذر النسخ التلقائي، حددي النص وانسخيه يدويًا')}}}>{label}</button><span role="status">{status}</span></>}
