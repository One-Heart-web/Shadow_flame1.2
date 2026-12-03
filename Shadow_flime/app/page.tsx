"use client";
import {useEffect,useState} from "react";

type Participant={id:string;nickname:string;created_at:string};
type Giveaway={id:string;title:string;description:string;capacity:number;media_url:string|null;status:string;winner_id:string|null};
export default function Home(){
 const [data,setData]=useState<{giveaway:Giveaway|null,count:number,participants:Participant[]}>({giveaway:null,count:0,participants:[]});
 const [nick,setNick]=useState(""); const [msg,setMsg]=useState(""); const [busy,setBusy]=useState(false);
 async function load(){const r=await fetch("/api/public/active",{cache:"no-store"}); if(r.ok)setData(await r.json());}
 useEffect(()=>{load();const t=setInterval(load,5000);return()=>clearInterval(t)},[]);
 async function join(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{const r=await fetch("/api/join",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nickname:nick})});const j=await r.json();setMsg(r.ok?"Ты успешно участвуешь!":j.error);if(r.ok){setNick("");load()}}catch{setMsg("Ошибка соединения")}finally{setBusy(false)}}
 const g=data.giveaway; const pct=g?Math.min(100,data.count/g.capacity*100):0;
 return <main className="publicShell"><nav className="topbar"><b>SHADOW<span>_</span>FLIME</b><a href="/admin">ADMIN ↗</a></nav><section className="hero">
 <div className="eyebrow">COMMUNITY GIVEAWAY</div><h1>{g?.title || "РОЗЫГРЫШИ SHADOW_FLIME"}</h1><p>{g?.description || "Следи за новыми играми и участвуй в розыгрышах."}</p>
 {g?.media_url&&<img className="heroMedia" src={g.media_url} alt="Изображение розыгрыша"/>}
 {g?<div className="joinCard"><div className="countLine"><span>УЧАСТНИКИ</span><strong>{data.count} <small>/ {g.capacity}</small></strong></div><div className="progress"><i style={{width:`${pct}%`}}/></div>
 <form onSubmit={join}><label htmlFor="nick">ТВОЙ FORTNITE NICKNAME</label><input id="nick" value={nick} onChange={e=>setNick(e.target.value)} placeholder="Введи игровой ник" maxLength={32}/><button disabled={busy||data.count>=g.capacity}>{busy?"ОТПРАВКА...":data.count>=g.capacity?"МЕСТА ЗАПОЛНЕНЫ":"УЧАСТВОВАТЬ"}</button></form>{msg&&<div className="message">{msg}</div>}
 <div className="participantHeading">СПИСОК УЧАСТНИКОВ <span>{data.count}</span></div><div className="participants">{data.participants.map((p,i)=><div key={p.id}><span>{String(i+1).padStart(2,"0")}</span>{p.nickname}</div>)}</div>
 </div>:<div className="empty">Сейчас нет активного розыгрыша. Загляни позже!</div>}
 <footer>SHADOW_FLIME · FORTNITE COMMUNITY</footer></section></main>
}
