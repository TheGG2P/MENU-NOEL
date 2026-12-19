import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import './style.css';

const CATEGORIES = [
['Apéritif',['Toasts au foie gras','Toasts au saumon fumé','Gougères au fromage','Feuilletés saucisse','Blinis au tarama','Crevettes roses','Mini-quiches','Mini-croissants au jambon','Toasts chèvre et miel','Saucisson sec','Jambon cru','Verrines avocat-crevettes','Escargots','Chips','Olives']],
['Boissons',['Champagne','Kir royal','Crémant','Vin blanc moelleux','Vin rouge','Vin blanc sec','Soupe champenoise','Punch','Mojito','Coca-Cola','Orangina','Ice Tea','Jus d’orange','Jus de pomme','Chocolat chaud']],
['Entrées',['Foie gras','Saumon fumé','Huîtres','Coquilles Saint-Jacques','Escargots','Boudin blanc','Crevettes mayonnaise','Cassolette de fruits de mer','Avocat aux crevettes','Pâté en croûte','Velouté de potimarron','Velouté de châtaignes','Salade périgourdine','Bouchée à la reine','Carpaccio de Saint-Jacques']],
['Plats principaux',['Chapon rôti','Dinde aux marrons','Magret de canard','Confit de canard','Filet de bœuf','Bœuf Wellington','Rôti de bœuf','Gigot d’agneau','Filet mignon','Pintade farcie','Poulet rôti','Saumon en croûte','Homard','Gambas flambées','Lasagnes maison']],
['Accompagnements',['Gratin dauphinois','Pommes duchesse','Pommes dauphine','Pommes de terre grenaille','Purée maison','Haricots verts','Haricots verts aux lardons','Marrons poêlés','Poêlée de champignons','Purée de patates douces','Carottes glacées','Gratin de légumes','Fondue de poireaux','Pommes de terre sarladaises','Riz pilaf']],
['Fromages',['Comté','Brie','Camembert','Roquefort','Chèvre','Reblochon','Saint-Nectaire','Mont d’Or','Morbier','Raclette','Beaufort','Munster','Cantal','Tomme de Savoie','Coulommiers']],
['Desserts',['Bûche de Noël au chocolat','Bûche glacée','Bûche pralinée','Tiramisu','Fondant au chocolat','Moelleux au chocolat','Tarte aux pommes','Profiteroles','Crème brûlée','Mousse au chocolat','Pavlova','Paris-Brest','Cheesecake','Tarte au citron meringuée','Millefeuille']],
['Chocolats & gourmandises',['Ferrero Rocher','Kinder Bueno','Kinder Schoko-Bons','Raffaello','Truffes au chocolat','Marrons glacés','Orangettes','Macarons','Papillotes','Célébrations','Mon Chéri','Nougat','Calissons','Mendiants au chocolat','Fruits déguisés']]
];
const TIERS=[['ideal','Mon menu idéal'],['overrated','Surcoté'],['underrated','Sous-côté'],['meh','Sans plus'],['nope','Hors de question']];
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const items=CATEGORIES.flatMap(([cat,names])=>names.map(name=>({id:slug(cat+'-'+name),cat,name})));
const supabaseUrl=import.meta.env.VITE_SUPABASE_URL, supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
const db=supabaseUrl&&supabaseKey&&!supabaseUrl.includes('VOTRE-PROJET')?createClient(supabaseUrl,supabaseKey):null;
function App(){
 const [tab,setTab]=useState('home'),[room,setRoom]=useState(null),[player,setPlayer]=useState(null),[name,setName]=useState(''),[code,setCode]=useState(''),[catIndex,setCatIndex]=useState(0),[ratings,setRatings]=useState({}),[players,setPlayers]=useState([]),[allRatings,setAllRatings]=useState([]),[notice,setNotice]=useState('');
 const category=CATEGORIES[catIndex];
 const ratedCount=Object.keys(ratings).length;
 const roomCode=room?.code;
 useEffect(()=>{if(!db||!room?.id)return; const ch=db.channel('room-'+room.id).on('postgres_changes',{event:'*',schema:'public',table:'players',filter:`room_id=eq.${room.id}`},load).on('postgres_changes',{event:'*',schema:'public',table:'ratings',filter:`room_id=eq.${room.id}`},load).subscribe(); load(); return()=>db.removeChannel(ch);},[room?.id]);
 async function load(){if(!db||!room?.id)return;const [p,r]=await Promise.all([db.from('players').select('*').eq('room_id',room.id),db.from('ratings').select('*').eq('room_id',room.id)]);if(!p.error)setPlayers(p.data);if(!r.error)setAllRatings(r.data);}
 async function createRoom(){if(!db){setNotice('La connexion Supabase doit être configurée avant de créer une salle.');return;} if(!name.trim())return setNotice('Entre ton prénom.');const c=Math.random().toString(36).slice(2,8).toUpperCase();const {data,error}=await db.from('rooms').insert({code:c}).select().single();if(error)return setNotice(error.message);const {data:p,error:e}=await db.from('players').insert({room_id:data.id,name:name.trim()}).select().single();if(e)return setNotice(e.message);setRoom(data);setPlayer(p);setTab('play');}
 async function joinRoom(){if(!db){setNotice('La connexion Supabase doit être configurée avant de rejoindre une salle.');return;}if(!name.trim()||!code.trim())return setNotice('Entre ton prénom et le code.');const {data:r,error}=await db.from('rooms').select('*').eq('code',code.trim().toUpperCase()).single();if(error)return setNotice('Code introuvable.');const {data:p,error:e}=await db.from('players').insert({room_id:r.id,name:name.trim()}).select().single();if(e)return setNotice('Ce prénom est peut-être déjà utilisé dans cette salle.');setRoom(r);setPlayer(p);setTab('play');}
 async function choose(item,tier){if(!player)return;const next={...ratings,[item.id]:tier};setRatings(next);const {error}=await db.from('ratings').upsert({room_id:room.id,player_id:player.id,item_id:item.id,tier},{onConflict:'player_id,item_id'});if(error)setNotice(error.message);else load();}
 async function finish(){if(ratedCount!==items.length){setNotice(`Il reste ${items.length-ratedCount} aliments à classer.`);return;}setTab('results');}
 const done=players.filter(p=>allRatings.filter(r=>r.player_id===p.id).length===items.length).length;
 const stats=useMemo(()=>items.map(it=>{const rs=allRatings.filter(r=>r.item_id===it.id);const ideal=rs.filter(r=>r.tier==='ideal').length;const nope=rs.filter(r=>r.tier==='nope').length;return {...it,ideal,nope,total:rs.length,score:rs.reduce((s,r)=>s+({ideal:2,underrated:1,meh:0,overrated:-1,nope:-2}[r.tier]),0)};}).sort((a,b)=>b.score-a.score),[allRatings]);
 if(tab==='home')return <main className="shell"><header><span className="eyebrow">LE REPAS À PARTAGER</span><h1>Notre Noël</h1><p>Le classement de vos envies, pour composer le menu à trois.</p></header><section className="panel"><h2>Créer une partie</h2><input placeholder="Ton prénom" value={name} onChange={e=>setName(e.target.value)}/><button onClick={createRoom}>Créer une salle</button><div className="or">ou rejoindre une partie</div><input placeholder="Code à 6 caractères" value={code} onChange={e=>setCode(e.target.value)}/><button className="secondary" onClick={joinRoom}>Rejoindre</button>{notice&&<p className="notice">{notice}</p>}</section><p className="foot">8 catégories · 120 aliments · 3 joueurs</p></main>;
 if(tab==='play')return <main className="shell"><div className="top"><span>PARTIE {roomCode}</span><span>{player?.name}</span></div><header className="compact"><span className="eyebrow">CATÉGORIE {catIndex+1} / 8</span><h1>{category[0]}</h1><p>{ratedCount} / 120 aliments classés</p></header><div className="progress"><i style={{width:`${ratedCount/120*100}%`}}/></div><div className="foodgrid">{items.filter(i=>i.cat===category[0]).map(it=><article className="food" key={it.id}><div className="photo">
  

<img
  src={`https://dfbgceppyselwlxucetw.supabase.co/storage/v1/object/public/aliments/${slug(it.cat + '-' + it.name)}.jpg`}
  alt={it.name}
  loading="lazy"
  onError={(e) => {
    e.currentTarget.style.display = 'none';
    e.currentTarget.parentElement.classList.add('photo-fallback');
  }}
/>


</div><b>{it.name}</b><select value={ratings[it.id]||''} onChange={e=>choose(it,e.target.value)}><option value="" disabled>Choisir une catégorie</option>{TIERS.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></article>)}</div><div className="actions"><button className="secondary" disabled={catIndex===0} onClick={()=>setCatIndex(catIndex-1)}>Précédent</button><button onClick={()=>catIndex===7?finish():setCatIndex(catIndex+1)}>{catIndex===7?'Terminer':'Suivant'}</button></div>{notice&&<p className="notice">{notice}</p>}</main>;
 return <main className="shell"><header><span className="eyebrow">RÉSULTATS COLLECTIFS</span><h1>Votre menu de Noël</h1><p>{done} joueur(s) ont terminé sur {players.length}.</p></header><section className="panel"><h2>Les favoris du groupe</h2>{stats.slice(0,12).map(it=><div className="result" key={it.id}><span>{it.name}</span><b>{it.score} pts</b><small>{it.ideal}/3 en menu idéal · {it.nope} refus</small></div>)}</section><section className="panel"><h2>Joueurs</h2>{players.map(p=><p key={p.id}>{p.name} · {allRatings.filter(r=>r.player_id===p.id).length}/120 classés</p>)}</section><button className="secondary" onClick={()=>setTab('home')}>Accueil</button></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
