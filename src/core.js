/* RAVE.EXE · Shared helpers, genre tables and the welcome popup. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GENRES=['Techno','House','Hard Techno','Drum & Bass','Dubstep / Bass','Hip-Hop / Trap','Pop / Hyperpop','Ambient / Chill'];
const FAMOF={'Techno':'phosphor','Hard Techno':'phosphor','House':'neon','Drum & Bass':'neon','Dubstep / Bass':'chrome','Hip-Hop / Trap':'chrome','Pop / Hyperpop':'y2k','Ambient / Chill':'y2k'};
const FAMNAME={phosphor:'Phosphor',neon:'Neon',chrome:'Chrome',y2k:'Y2K Pastel',any:'Mix of every style'};
$('#selGenre').innerHTML+=GENRES.map(g=>`<option>${g}</option>`).join('');
/* ---------------- welcome popup ---------------- */
{const m=$('#welcome'),close=()=>{m.hidden=true};$('#wgo').addEventListener('click',close);
 m.addEventListener('click',e=>{if(e.target===m)close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden)close()});setTimeout(()=>$('#wgo').focus(),50)}
