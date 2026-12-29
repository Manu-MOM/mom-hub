/* =====================================================================
 * codage-video.js — Codage vidéo du match (MOM Hub)
 * ---------------------------------------------------------------------
 * Version : v1.2 — 29 décembre 2026 — retour de Manu : points, cartons et
 *   changements restent saisissables avec une feuille FFR (souvent partielle) ;
 *   avertissement si le fait y est déjà à 3 min près (sql_301).
 * Version : v1.1 — 29 décembre 2026 — titre court (nom de l'adversaire seul)
 * Version : v1.0 — 29 décembre 2026 — CODAGE-VIDEO, lots L2 et L3
 *   FAIT FOI Conception-CODAGE-VIDEO-v1.md (gelé par Manu le 29/12/2026),
 *   sql_300, supabase-client v2.04, codage-ref.js v1.0, feuille-ffr.js v1.0.
 *   D2  aucun bouton de temps : la minute vient des coups d'envoi.
 *   D3  feuille FFR : autorité sur points, cartons, changements ; faits sans
 *       temps vidéo dans « À placer sur la vidéo ».
 *   D4  joueurs = compo active du match.
 *   D7  file d'attente locale : chaque action part tout de suite, sinon au
 *       retour du réseau. Rien n'est supprimé en base.
 *   D11 la vidéo reste sur l'ordinateur ; clip sans nom et sans son.
 * ===================================================================== */
(function () {
'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CR=window.CodageRef,{H,G,PIED,CO,SA,S,D}=CR,HUB=()=>window.SupabaseHub;
const EVT=(/^[0-9a-f-]{36}$/i.exec(new URLSearchParams(location.search).get('evenement')||'')||[])[0];
const T=[['j','Gestes'],['co','Collectif'],['f','Fautes'],['s','Points'],['d','Cartons, changements']];
const FREQ=['Hors-jeu au ruck ou en défense','Plaqué ne libère pas le ballon','Plaqueur ne lâche pas le plaqué','Plaquage haut','Entrée sur le côté','Mains dans le ruck','Ne reste pas sur ses appuis','Obstruction, écran'];
// M : réponse de la base ; A : actions ; J : joueurs par clé (numéro de maillot, sinon 100 et plus)
let M=null,A=[],J={},parId={},ctxR={fautes:{},marquantes:{}},ko=[],du=[35,35],excl={blanc:null,jaune:null},aFfr=false,FA=[],autreF=null;
let per='',sf=null,tab='j',camp='n',sel={n:null,x:null,t:null},edit=null,suite=null,repr=false,ctx='',reel=false,url=null,last=0,coches=new Set(),fin=5400,ipl=0;
const v=$('v'),mm=CR.tempsVeo;
const now=()=>reel?v.currentTime:0,joue=()=>reel&&!v.paused;
const go=s=>{if(reel){v.currentTime=Math.min(Math.max(0,s),fin);tic()}};
const lit=b=>{if(!reel){if(b)dire('Ouvre d\'abord la vidéo du match.');return}if(b)v.play().catch(()=>dire('Lecture impossible : ce format vidéo n\'est pas lu par le navigateur.'));else v.pause();$('lire').textContent=b?'Pause':'Lecture'};
const dec=p=>du.slice(0,p-1).reduce((s,x)=>s+x,0),TOTAL=()=>dec(du.length+1)*60;
const peDe=t=>{let p=null;ko.forEach((k,i)=>{if(k!=null&&t>=k)p=i+1});return p};
// secondes de match jouées à un temps vidéo
const jeu=t=>{const p=peDe(t);return p?dec(p)*60+Math.min(du[p-1]*60,t-ko[p-1]):0};
// instant de match d'une action : minute officielle si elle existe, sinon la vidéo
const gs=a=>{if(a.src!=='video'&&a.mi!=null){const o=dec(a.pe||1);return Math.min(TOTAL(),(a.mi<o?o+a.mi:a.mi)*60)}return a.t==null?0:jeu(a.t)};
const minute=a=>{if(a.mi!=null)return String(a.mi);const p=a.t==null?null:peDe(a.t);return p?String(Math.max(p===1?1:0,dec(p)+Math.floor((a.t-ko[p-1])/60))):''};
const pret=()=>ko.length&&du.every((_,i)=>ko[i]!=null);
const dire=t=>{$('msg').textContent=t;$('msg2').textContent=/[Cc]lip|[Mm]ontage|vidéo pour|navigateur/.test(t)?t:''};
const nomj=k=>J[k]?J[k].nom:'',num=k=>k?(k<100?'N° '+k+(nomj(k)?' '+nomj(k):''):nomj(k)||'Joueur'):'Équipe',nom=c=>c==='a'?'Adversaire':'Nous',qui=a=>a.c==='a'?'Adversaire':a.n==null?'Nous':num(a.n);
const maj=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- Ligne en base <-> action ---------- */
let ordre=0;
const deLigne=r=>({id:r.id,q:ordre++,t:r.t==null?null:+r.t,c:r.eq==='adverse'?'a':'n',n:parId[r.j]||null,src:r.src,mi:r.mi,pe:r.pe,...CR.lire(r.oid,r.pr,r.sa,ctxR),...(r.je?{e:parId[r.je]||null}:{}),as:(r.ja||[]).map(x=>parId[x]).filter(Boolean)});
const versLigne=(a,c)=>({id:a.id,oid:c.oid,eq:a.c==='a'?'adverse':'notre',j:a.c==='n'&&a.n&&J[a.n]?J[a.n].id:null,je:a.e&&J[a.e]?J[a.e].id:null,t:Math.round(a.t*10)/10,pr:c.pr||null,sa:c.sa||null});

/* ---------- File d'envoi (D7) ---------- */
const CLE='codage-video:file:'+EVT;let filM=null,occupe=false,relire=false,bloque='';
const file=()=>{if(filM)return filM;try{return JSON.parse(localStorage.getItem(CLE)||'[]')}catch(e){return []}};
const pose=L=>{if(!filM)try{localStorage.setItem(CLE,JSON.stringify(L));return}catch(e){}filM=L};
const etat=()=>{const n=file().length;$('etat').className=n?'att':'';$('etat').textContent=n?(bloque||n+(n>1?' actions attendent':' action attend')+' la connexion. Tu peux continuer.'):'Tout est enregistré dans le Hub.'};
let nenv=0;
const envoie=(f,p,plus)=>{nenv++;pose([...file(),{f,p}]);if(plus)relire=true;etat();vidange()};
const vidange=async()=>{if(occupe)return;occupe=true;let refus='';
 try{for(;;){const L=file();if(!L.length)break;const r=await HUB().codageVideo(L[0].f,{p_evenement_id:EVT,...L[0].p});
  if(r.ok){bloque='';if(Array.isArray(r.data))r.data.forEach(x=>{const a=A.find(y=>y.id===x.id);if(a){a.mi=x.mi;a.pe=x.pe}});pose(file().slice(1))}
  else if(r.refus){refus=r.error;pose(file().slice(1));relire=true}
  else{bloque=r.session?'Session expirée : reconnecte-toi au Hub dans un autre onglet. Tes actions sont gardées ici.':'';setTimeout(vidange,5000);break}
  etat()}}finally{occupe=false}
 etat();if(!file().length){if(relire){relire=false;await recharge()}else rendre()}
 if(refus)dire('Refusé par le Hub : '+refus)};
addEventListener('online',vidange);addEventListener('beforeunload',e=>{if(filM&&filM.length)e.preventDefault()});

/* ---------- Chargement ---------- */
// une action codée pendant la lecture ne doit pas disparaître de l'écran : on relit
const recharge=async()=>{for(let i=0;;i++){const n=nenv,r=await HUB().codageVideo('codage_video_lire',{p_evenement_id:EVT});if(!r.ok)return r;if(n===nenv&&!file().length){installe(r.data);return r}if(file().length||i>4){relire=true;return r}}};
const installe=d=>{M=d;J={};parId={};let k=100;const pris={};
 d.joueurs.forEach(p=>{const n=p.num>=1&&p.num<100&&!pris[p.num]?p.num:++k;pris[n]=1;J[n]={id:p.id,nom:((p.nom||'')+' '+(p.prenom||'')).trim(),p,tit:p.role==='titulaire',compo:true};parId[p.id]=n});
 d.autres.forEach(p=>{const n=++k;J[n]={id:p.id,nom:((p.nom||'')+' '+(p.prenom||'')).trim(),p,tit:false,compo:false};parId[p.id]=n});
 ctxR={fautes:{},marquantes:d.marquantes||{}};d.fautes.forEach(f=>ctxR.fautes[f.id]=f);
 autreF=d.fautes.find(f=>f.actif&&f.l==='Autre faute')||null;FA=d.fautes.filter(f=>f.actif&&f!==autreF);
 du=d.durees;ko=du.map((_,i)=>typeof d.coups_envoi[i]==='number'?d.coups_envoi[i]:null);excl=d.exclusion||{blanc:null,jaune:null};
 ordre=0;A=d.lignes.map(deLigne);aFfr=A.some(a=>a.src==='ffr');const memeE=e=>e&&A.find(a=>a.id===e.id)||null;edit=memeE(edit);if(suite&&suite.edit)suite.edit=memeE(suite.edit);reglages();rendre();pan()};
const phases=()=>[...new Set(FA.map(f=>f.g||'Fautes'))];
const nbNom=(i,n)=>n===2?(i?'2e':'1re')+' mi-temps':'période '+(i+1);
const reglages=()=>{const n=du.length;$('kos').innerHTML=du.map((_,i)=>`<button data-ko="${i}">${ko[i]==null?'Placer le coup':'Coup'} d'envoi ${nbNom(i,n)}${ko[i]==null?'':' : '+mm(ko[i])}</button>`).join('');
 const o=[[35,35],[30,30],[40,40]];if(!o.some(x=>x.join()===du.join()))o.unshift(du);
 $('mt').innerHTML=o.map(x=>`<option value="${x}"${x.join()===du.join()?' selected':''}>${new Set(x).size===1?x.length+' × '+x[0]+' min':x.join(' + ')+' min'}</option>`).join('');$('mt').disabled=M.chrono_lance;
 const p=per;$('per').innerHTML='<option value="">Match entier</option>'+du.map((_,i)=>`<option value="${i+1}">${maj(nbNom(i,n))}</option>`).join('');$('per').value=p};
const regle=()=>envoie('codage_video_regler',{p_coups_envoi:ko,p_durees:du},true);

/* ---------- Historique (Annuler) ---------- */
const hist=[];const note=x=>{hist.push(x);if(hist.length>60)hist.shift()};
const ajoute=(L,ancien,lignes)=>{if(ancien)A=A.filter(a=>a!==ancien);A.push(...L);note({ote:L.map(a=>a.id),remet:ancien?[ancien]:[]});envoie('codage_video_coder',{p_lignes:lignes,...(ancien?{p_remplace:ancien.id}:{})})};
const annule=()=>{const h=hist.pop();if(!h){dire('Rien à annuler.');return}
 if(h.ko){ko=h.ko;du=h.du;reglages();regle()}
 else if(h.place){const a=A.find(x=>x.id===h.place);if(a)a.t=h.t;envoie('codage_video_placer',{p_id:h.place,p_sec:h.t},true)}
 else{if(h.ote.length){A=A.filter(a=>!h.ote.includes(a.id));envoie('codage_video_annuler',{p_ids:h.ote,p_annule:true})}if(h.remet.length){A.push(...h.remet);envoie('codage_video_annuler',{p_ids:h.remet.map(a=>a.id),p_annule:false})}}
 vide();rendre();dire('Dernière modification annulée.')};

/* ---------- Lecture à la suite ---------- */
let pl=null,fic=null,mont=null,clipB=null,clipU=null;
const tic=()=>{const t=now();$('temps').textContent=mm(t);if(document.activeElement!==$('barre'))$('barre').value=t};
const lib=a=>a.ty==='j'?(a.g||H[a.h][0])+(a.h!=null&&!a.g?' '+a.k:''):a.ty==='co'?CO[a.l][0]+' : '+(a.lb||CO[a.l][2][a.o]).toLowerCase():a.ty==='f'?'Faute : '+a.l:a.ty==='r'?(a.e?'Remplacé par '+(a.e<100?'le n° '+a.e:nomj(a.e)):'Remplacement'):a.l;
const court=a=>(a.c==='a'?'Adversaire · ':'')+(a.ty==='j'&&!a.g?H[a.h][0]+' : '+H[a.h][1][a.k].toLowerCase():a.ty==='r'?'Changement':lib(a));
// l'entrée dans les 22 et l'essai sont codés à la fin de l'action : on remonte plus loin
const fen=a=>{const [x,y]=a.ty==='co'&&a.l===5?[20,4]:a.ty==='s'?[12,5]:[+$('av').value,+$('ap').value];return [Math.max(0,a.t-x),Math.min(a.t+y,fin-.15)]};
const stop=()=>{pl=null;$('suite').hidden=true};
const extrait=()=>{const a=pl.L[pl.i],w=fen(a);pl.fin=w[1];$('suite').hidden=false;$('suitet').textContent=(pl.i+1)+' sur '+pl.L.length+' · '+(a.c==='n'&&a.n?num(a.n)+' · ':'')+court(a);go(w[0]);lit(true)};
const suiv=d=>{const i=pl.i+d;if(i>=pl.L.length){stop();lit(false);dire('Lecture terminée.');return}pl.i=Math.max(0,i);extrait()};
const lance=L=>{if(!reel){dire('Ouvre d\'abord la vidéo du match.');return}if(!L.length){dire('Aucune action à lire avec ce choix.');return}pl={L:L.slice().sort(tri),i:0};extrait();$('ecran').scrollIntoView({block:'nearest'})};
const boucle=()=>{if(pl&&joue()&&!v.seeking&&now()>=pl.fin)suiv(1);tic();requestAnimationFrame(boucle)};
const det=a=>{const d=[];if(a.ty==='j'&&a.h!=null)d.push(a.g?H[a.h][0]+' '+a.k:H[a.h][1][a.k]);if(a.ctx)d.push(a.ctx);if(a.ty==='co')d.push(CO[a.l][1]+' : '+nom(a.c).toLowerCase());if(a.motif)d.push(a.motif);if(a.ty==='f')d.push(a.g+(SA[a.sa]?', '+SA[a.sa].toLowerCase():''));if(a.r)d.push(a.r);if(a.as&&a.as.length)d.push('avec '+a.as.map(num).join(', '));if(minute(a))d.push('min '+minute(a));if(a.src==='ffr')d.push('feuille FFR');return d.join(' · ')};

/* ---------- Présence et temps de jeu ---------- */
const presence=t0=>{const on={},tot={},exc={},ev=A.filter(a=>a.c==='n'&&('rde'.includes(a.ty)||a.ty==='b'&&a.out)&&a.n),max=t0==null?TOTAL():jeu(t0),L=[];
 ev.forEach(a=>{const g=gs(a);if(a.ty==='r'){L.push([g,'out',a.n]);if(a.e)L.push([g,'in',a.e])}else if(a.ty==='e')L.push([g,'re',a.n]);else if(a.l==='Carton rouge'||a.l==='Carton bleu'||a.ty==='b')L.push([g,'out',a.n]);else{L.push([g,'ex',a.n]);const m=a.l==='Carton blanc'?excl.blanc:excl.jaune;if(m)L.push([g+m*60,'re',a.n])}});L.sort((a,b)=>a[0]-b[0]);
 Object.keys(J).forEach(k=>{if(J[k].tit)on[k]=0});const off=(n,g)=>{if(on[n]!=null){tot[n]=(tot[n]||0)+g-on[n];delete on[n]}};
 for(const [g,q,n] of L){if(g>max)break;if(q==='out'){off(n,g);delete exc[n]}else if(q==='in'){if(on[n]==null)on[n]=g}else if(q==='ex'){if(on[n]!=null){off(n,g);exc[n]=1}}else if(exc[n]){on[n]=g;delete exc[n]}}
 const sur=Object.keys(on).map(Number);sur.forEach(n=>off(n,max));return{tot,sur,exc}};
const points=c=>A.filter(a=>a.ty==='s'&&a.c===c).reduce((s,a)=>s+a.p,0);

/* ---------- Saisie ---------- */
// fait déjà donné par la feuille FFR (même type, même équipe, à 3 min près) : on prévient avant d'en ajouter un
let averti='';
const doublon=(ty,l)=>{if(edit)return null;const g=jeu(sel.t);return A.find(a=>a.src==='ffr'&&a.ty===ty&&a.c===camp&&(ty==='r'?a.n===sel.n:a.l===l)&&Math.abs(gs(a)-g)<=180)};
const previent=(ty,l)=>{const x=doublon(ty,l),k=x&&x.id+'|'+sel.t;if(!x||averti===k)return false;averti=k;sel.x=null;lit(false);pan();dire('Déjà dans la feuille FFR à la minute '+minute(x)+' : '+qui(x)+', '+lib(x).toLowerCase()+'. '+(x.t==null?'Place-le avec le cadre jaune.':'Il est placé à '+mm(x.t)+'.')+' Pour en ajouter un autre, reclique sur l\'action.');return true};
const pave=()=>{const p=presence(now()),ks=Object.keys(J).map(Number).filter(k=>J[k].compo);$('zonej').hidden=camp==='a';
 $('nums').innerHTML=ks.map(k=>`<button data-n="${k}" class="${sel.n===k?'on ':''}${k>99?'nomj ':''}${p.exc[k]?'exclu':p.sur.includes(k)?'':'banc'}" title="${esc(nomj(k)+' : '+(p.exc[k]?'exclu temporairement':p.sur.includes(k)?'sur le terrain':'remplaçant ou sorti'))}">${k<100?k:esc(nomj(k))}</button>`).join('')+`<button data-n="0" class="${sel.n===0?'on':''}">Équipe</button>`;
 $('autrej').innerHTML=`<option value="">${ks.length?'Joueur absent de la feuille de match':'Pas de compo pour ce match : choisis le joueur ici'}</option>`+Object.keys(J).map(Number).filter(k=>!J[k].compo).map(k=>`<option value="${k}"${sel.n===k?' selected':''}>${esc(nomj(k))}</option>`).join('')};
const bt=(x,l,c='',s='')=>`<button data-x="${esc(x)}" class="${c}${sel.x===x?' on':''}">${esc(l)}${s?` <small>${esc(s)}</small>`:''}</button>`,grp=(t,b)=>`<div class="grp"><h3>${t}</h3><div>${b}</div></div>`;
const pan=()=>{const E=camp==='a'?'Eux':'Nous';document.querySelectorAll('#camp button').forEach(b=>b.classList.toggle('act1',b.dataset.camp===camp));
 $('tabs').innerHTML=T.map(t=>`<button data-tab="${t[0]}" class="${t[0]===tab?'act1':''}">${t[1]}</button>`).join('');let h='';
 const dF=tys=>A.filter(a=>a.src==='ffr'&&tys.includes(a.ty)).length,off=tys=>dF(tys)?'<p class="note"><b>La feuille FFR contient déjà '+dF(tys)+' '+(tys==='s'?'points':'cartons ou changements')+'.</b> Ne les ressaisis pas : place-les avec le cadre jaune sous la vidéo. Ajoute ici seulement ce qui manque.</p>':'';
 if(suite&&suite.q==='r')h=grp('Qui entre ?','<span>Clique sur le numéro du joueur qui entre.</span>');
 else if(suite)h=grp('Quelle faute ?',FA.filter(f=>f.g===CO[suite.a.l][0]).map(f=>bt('m|'+f.id,f.l,'',SA[f.sa])).join('')+bt('m|P','Pénalité, sans précision')+bt('m|C','Coup franc, sans précision'));
 else if(tab==='j')h='<div id="grille">'+H.map((q,i)=>`<div class="hab"><b>${q[0]}</b>${q[1].map((l,k)=>`<button class="k${k}${sel.x==='j|'+i+'|'+k?' on':''}" data-x="j|${i}|${k}"><i>${k}</i>${l}</button>`).join('')}</div>`).join('')+'</div><div class="row" style="margin:8px 0 12px"><select id="ctx" aria-label="Type de coup de pied"><option value="">Type de coup de pied (facultatif)</option>'+PIED.map(p=>`<option${p===ctx?' selected':''}>${esc(p)}</option>`).join('')+'</select></div>'+grp('Gestes réussis',G.map((g,i)=>g[5]&&g[3]?bt('g|'+i,g[0],'b'):'').join(''))+grp('Ballons perdus',G.map((g,i)=>g[5]&&!g[3]?bt('g|'+i,g[0],'r'):'').join(''));
 else if(tab==='co')h=[5,0,1,2,3,4].map(i=>[CO[i],i]).map(([c,i])=>grp(c[0]+' ('+c[1].toLowerCase()+' : '+E.toLowerCase()+')',c[2].map((o,k)=>bt('c|'+i+'|'+k,o,i===5?(k<2?'b':'r'):'')).join('')+(i===5?'<span class="note" style="flex-basis:100%;margin:0">Clique quand l\'action se termine. Le score se note toujours dans Points.</span>':'')+(i<2?bt('c|'+i+'|n','Faute adverse','b')+bt('c|'+i+'|a','Faute de chez nous','r'):''))).join('');
 else if(tab==='f'){const fr=FA.filter(f=>FREQ.includes(f.l)),P=phases();if(sf===null||sf!=='*'&&!P.includes(sf))sf=fr.length?'*':P[0];
  h='<div class="seg">'+[...(fr.length?[['*','Fréquentes']]:[]),...P.map(p=>[p,p])].map(x=>`<button data-sf="${esc(x[0])}" class="${sf===x[0]?'act1':''}">${esc(x[1])}</button>`).join('')+'</div>'+grp('Qui est fautif : '+E.toLowerCase(),(sf==='*'?FREQ.map(l=>fr.find(f=>f.l===l)).filter(Boolean):FA.filter(f=>(f.g||'Fautes')===sf)).map(f=>bt('f|'+f.id,f.l,'',SA[f.sa]||'')).join(''))
  +(autreF?grp('Autre faute','<input id="autre" class="txt" maxlength="80" placeholder="Préciser la faute" aria-label="Préciser la faute"><select id="autresa" aria-label="Sanction"><option value="P">Pénalité</option><option value="C">Coup franc</option><option value="M">Mêlée</option></select>'+bt('f|x','Ajouter')):'')}
 else if(tab==='s')h=off('s')+grp('Points marqués ou tentés',S.map((p,i)=>bt('s|'+i,p[0],p[1]?'b':'r',p[1]?p[1]+' pts':'')).join(''));
 else{const d5=x=>x?x+' min':'jusqu\'au retour';h=off('dr')+grp('Cartons',D.map((d,i)=>bt('d|'+i,d[0],d[1],[d5(excl.blanc),d5(excl.jaune),'définitif','commotion, sortie définitive'][i])).join('')+(camp==='n'?bt('e|0','Retour d\'exclusion'):''))+(camp==='n'?grp('Changements (clique d\'abord sur le joueur qui sort)',bt('r|0','Remplacement')+bt('r|1','Remplacement sur blessure'))+grp('Blessure',bt('b|0','Blessé, reste en jeu')+bt('b|1','Blessé, sort sans remplaçant')):'')}
 $('pan').innerHTML=h;pave()};
const vide=()=>{sel={n:null,x:null,t:null};edit=null;suite=null;repr=false;pan()};
const fini=m=>{ctx='';const r=repr;repr=false;sel={n:null,x:null,t:null};edit=null;suite=null;rendre();pan();dire(m);if(r)lit(true)};
const prise=()=>{if(!reel){dire('Ouvre d\'abord la vidéo du match.');return false}if(pl)stop();if(sel.t===null){sel.t=now();repr=joue()}return true};
const enregistre=(o,m)=>{const ancien=edit,base={src:'video',mi:null,pe:1,t:sel.t,c:camp,n:camp==='a'||!sel.n?null:sel.n,...o};
 const C=CR.codes(base),L=C.map(c=>{const id=crypto.randomUUID(),a={...base,id,q:ordre++};if(C.length>1)Object.assign(a,CR.lire(c.oid,c.pr,c.sa,ctxR),{n:null});return a});
 ajoute(L,ancien,L.map((a,i)=>versLigne(a,C[i])));fini(m(L[0]))};
// faute en mêlée ou en touche : enregistrée une seule fois, avec son motif (D6)
const finSuite=(sa,motif)=>{const s=suite;if(!s||s.q!=='m')return;sel=s.sel;edit=s.edit;repr=s.repr;camp=s.camp;enregistre({...s.a,sa,...(motif?{motif}:{})},a=>'Enregistré à '+mm(a.t)+' : '+lib(a).toLowerCase()+(motif?', '+motif.toLowerCase():'')+'.')};
const construit=()=>{const [q,i,k]=sel.x.split('|');
 if(q==='j')return{ty:'j',h:+i,k:+k,...(+i===4&&ctx?{ctx}:{})};
 if(q==='g'){const g=G[+i];return{ty:'j',g:g[0],h:g[1],k:g[2],b:g[3]}}
 if(q==='c')return k==='n'||k==='a'?{ty:'co',l:+i,o:null,fc:k==='n'?'a':'n',lb:k==='n'?'Faute adverse':'Faute de chez nous'}:{ty:'co',l:+i,o:+k};
 if(q==='f'){if(i==='x')return{ty:'f',l:sel.txt,g:'Autre faute',sa:sel.sa,fid:autreF.id,libre:true};const f=ctxR.fautes[i];return{ty:'f',l:f.l,g:f.g||'Fautes',sa:f.sa||'P',fid:f.id}}
 if(q==='s')return{ty:'s',l:S[+i][0],p:S[+i][1]};
 if(q==='d')return{ty:'d',l:D[+i][0]};
 if(q==='e')return{ty:'e',l:"Retour d'exclusion"};
 return{ty:'b',l:i==='1'?'Blessé, sort':'Blessé, reste en jeu',out:i==='1'}};
const essaie=()=>{const q=sel.x&&sel.x[0];
 if(!sel.x){if(joue())lit(false);pan();dire(num(sel.n)+' à '+mm(sel.t)+' : choisis l\'action.');return}
 if(camp==='n'&&sel.n===null&&q!=='c'&&sel.x!=='s|1'){if(joue())lit(false);pan();dire('Action à '+mm(sel.t)+' : choisis le joueur.');return}
 const P=camp==='n'&&sel.n&&pret()?presence(sel.t):null,hors=P&&M.avec_compo&&!P.sur.includes(sel.n)&&!'rde'.includes(q)?' Attention : '+num(sel.n)+' n\'est pas sur le terrain à ce moment. Changement oublié ?':'';
 if('rbe'.includes(q)&&!sel.n){sel.x=null;pan();dire('Choisis le joueur, puis l\'action.');return}
 if(q==='r'&&previent('r'))return;
 if(q==='r'){lit(false);suite={q:'r',r:sel.x==='r|1'?'sur blessure':''};pan();dire(num(sel.n)+' sort à '+mm(sel.t)+' : clique sur le joueur qui entre.');return}
 const o=construit();
 if('sd'.includes(o.ty)&&previent(o.ty,o.l))return;
 if(o.fc){const r=repr||joue();lit(false);suite={q:'m',a:o,sel:{...sel,n:null},edit,repr:r,camp};pan();dire(CO[o.l][0]+' à '+mm(sel.t)+' : quelle faute ?');return}
 const deux=o.l==='Carton jaune'&&sel.n&&A.some(x=>x.ty==='d'&&x.c==='n'&&x.n===sel.n&&x.l==='Carton jaune'&&x!==edit),sort=o.l==='Carton bleu'||o.out;
 enregistre(o,a=>deux?'2e carton jaune du '+num(a.n)+' : c\'est une exclusion définitive. Ajoute le carton rouge.':'Enregistré à '+mm(a.t)+' : '+qui(a)+', '+lib(a).toLowerCase()+'.'+hors+(sort&&a.c==='n'?' S\'il est remplacé, note aussi le changement.':''))};

/* ---------- Listes et bilans ---------- */
const FI=[['','Toutes les actions',()=>1],['j','Gestes',a=>a.ty==='j'],['pq','Plaquages',a=>a.h===2],['k3','Gestes de niveau 3',a=>a.k===3],['k0','Gestes de niveau 0',a=>a.k===0],['22','Entrées dans les 22',a=>a.ty==='co'&&a.l===5],['me','Mêlées',a=>a.ty==='co'&&a.l===0],['to','Touches',a=>a.ty==='co'&&a.l===1],['co','Tout le collectif',a=>a.ty==='co'],['fn','Nos fautes',a=>a.ty==='f'&&a.c==='n'||a.fc==='n'],['f','Toutes les fautes',a=>a.ty==='f'||!!a.fc],['s','Points',a=>a.ty==='s'],['d','Cartons, changements',a=>'drbe'.includes(a.ty)],['a','Adversaire',a=>a.c==='a']];
$('filtre').innerHTML=FI.map(f=>`<option value="${f[0]}">${f[1]}</option>`).join('');
const vus=()=>{const q=FI.find(f=>f[0]===$('filtre').value)[2],n=+$('fj').value;return A.filter(a=>a.t!=null&&q(a)&&(!n||a.c==='n'&&(a.n===n||a.e===n||(a.as||[]).includes(n))))};
const tri=(a,b)=>(a.t??1e9)-(b.t??1e9)||a.q-b.q,ntr=(a,b)=>(a>99)-(b>99)||(a>99?nomj(a).localeCompare(nomj(b)):a-b);
const aPlacer=()=>A.filter(a=>a.t==null).sort((a,b)=>gs(a)-gs(b)||a.q-b.q);
const cadre=()=>{const L=aPlacer();$('aplacer').hidden=!L.length;if(!L.length)return;ipl=ipl%L.length;const a=L[ipl];$('aplt').innerHTML='<b>À placer sur la vidéo ('+L.length+')</b><br>'+(minute(a)?'Minute '+minute(a)+' · ':'')+esc(qui(a))+' · '+esc(lib(a));$('aplacer').dataset.id=a.id};
const rendre=()=>{const fj=$('fj').value;$('fj').innerHTML='<option value="">Tous les joueurs</option>'+[...new Set(A.filter(a=>a.c==='n').flatMap(a=>[a.n,a.e]).filter(Boolean))].sort(ntr).map(n=>`<option value="${n}">${esc(num(n))}</option>`).join('');$('fj').value=fj;if($('fj').selectedIndex<0)$('fj').value='';
 const L=vus().sort((a,b)=>tri(b,a)),nt=A.filter(a=>a.t!=null).length;
 $('score').textContent='Nous '+points('n')+' – '+points('a')+' Eux';$('tl').textContent=nt+(nt>1?' actions codées':' action codée');
 $('liste').innerHTML=L.map(a=>`<div class="act"><button data-go="${a.id}" aria-label="Revoir l'action à ${mm(a.t)}">${mm(a.t)}</button><div><b>${esc(qui(a))}</b> · ${esc(a.ty==='j'&&!a.g?H[a.h][0]:lib(a))} ${a.k!=null?`<span class="niv k${a.k}">${a.k}</span>`:''}<small>${esc(det(a))}</small></div><div class="row" style="margin:0">${a.src==='ffr'?`<button class="x" data-depl="${a.id}">Replacer ici</button>`:`<button class="x" data-ed="${a.id}">Corriger</button><button class="x" data-del="${a.id}">Suppr.</button>`}</div></div>`).join('')||'<p>Aucune action pour le moment.</p>';
 cadre();match();const P=presence(null),ns=[...new Set([...Object.keys(P.tot).map(Number),...A.filter(a=>a.c==='n'&&a.n).map(a=>a.n)])].sort(ntr),cur=+$('qui').value;
 $('qui').innerHTML=ns.map(n=>`<option value="${n}">${esc(num(n))}</option>`).join('');if(ns.length)$('qui').value=ns.includes(cur)?cur:ns[0];
 $('temps2').innerHTML=!M.avec_compo?'<p>Il faut une compo de match pour calculer le temps de jeu.</p>':!pret()&&!aFfr?'<p>Place les coups d\'envoi pour calculer le temps de jeu.</p>':ns.map(n=>{const m=Math.round((P.tot[n]||0)/60);return `<div class="bil" style="margin:4px 0"><b>${esc(num(n))}</b><div class="bar" style="height:18px"><span style="width:${m/(TOTAL()/60)*100}%;background:var(--n2)"></span></div><span>${m} min</span></div>`}).join('');
 fiche()};
const code=()=>A.some(a=>a.src==='video'&&a.ty==='j');   // D12 : pourcentages seulement avec le nouvel outil
const plaq=q=>{const p=code()?A.filter(a=>a.ty==='j'&&a.h===2&&q(a)):[],k=p.filter(a=>a.k>0).length;return p.length?k+' sur '+p.length+' ('+Math.round(k/p.length*100)+' %)':'–'};
const match=()=>{const X=per?A.filter(a=>(a.t!=null&&a.src==='video'?peDe(a.t):a.pe)===+per):A,c2=f=>[f('n'),f('a')],cnt=(c,q)=>X.filter(a=>a.c===c&&q(a)).length,pc=(k,n)=>n?k+' sur '+n+' ('+Math.round(k/n*100)+' %)':'–';
 const conq=i=>c2(c=>{const p=X.filter(a=>a.ty==='co'&&a.l===i&&a.c===c);return pc(p.filter(a=>a.o===0||a.o===1||a.fc&&a.fc!==c).length,p.length)}),fautes=c=>X.filter(a=>a.ty==='f'&&a.c===c||a.ty==='co'&&a.fc===c),sa=(c,x)=>fautes(c).filter(a=>(a.sa||'P')===x).length;
 const top=c=>{const m={};fautes(c).forEach(a=>{const l=a.ty==='f'?a.l:a.motif||'En '+CO[a.l][0].toLowerCase();m[l]=(m[l]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>esc(e[0])+' ('+e[1]+')').join('<br>')||'–'};
 const tir=(o,r)=>c2(c=>{const k=cnt(c,a=>a.ty==='s'&&a.l===o),x=cnt(c,a=>a.ty==='s'&&a.l===r);return k+x?k+' sur '+(k+x):'–'}),e22=c=>X.filter(a=>a.ty==='co'&&a.l===5&&a.c===c),pq=c=>{const p=code()?X.filter(a=>a.ty==='j'&&a.h===2&&a.c===c):[];return pc(p.filter(a=>a.k>0).length,p.length)};
 const R=[['Points',c2(c=>X.filter(a=>a.ty==='s'&&a.c===c).reduce((s,a)=>s+a.p,0))],['Essais',c2(c=>cnt(c,a=>a.ty==='s'&&a.l==='Essai'))],['Transformations',tir('Transformation réussie','Transformation ratée')],['Pénalités tentées',tir('Pénalité réussie','Pénalité ratée')],['Mêlées gagnées sur introduction',conq(0)],['Touches gagnées sur lancer',conq(1)],['Entrées dans les 22 adverses',c2(c=>e22(c).length)],['Entrées avec points',c2(c=>pc(e22(c).filter(a=>a.o<2).length,e22(c).length))],['Points par entrée (sans les transformations)',c2(c=>{const e=e22(c);return e.length?(e.reduce((s,a)=>s+[5,3,0,0][a.o],0)/e.length).toFixed(1).replace('.',','):'–'})],['Plaquages réussis',c2(pq)],['Aides au plaquage',c2(c=>cnt(c,a=>a.g==='Aide au plaquage'))],['En-avants',c2(c=>cnt(c,a=>a.g==='En-avant'||a.g==='Passe en avant'))],['Pénalités concédées',c2(c=>sa(c,'P'))],['Coups francs concédés',c2(c=>sa(c,'C'))],['Fautes les plus fréquentes',c2(top)],['Cartons blancs, jaunes, rouges',c2(c=>['Carton blanc','Carton jaune','Carton rouge'].map(l=>cnt(c,a=>a.ty==='d'&&a.l===l)).join(' / '))]];
 $('match').innerHTML='<thead><tr><th></th><th>Nous</th><th>Eux</th></tr></thead><tbody>'+R.map(r=>`<tr><td>${r[0]}</td><td>${r[1][0]}</td><td>${r[1][1]}</td></tr>`).join('')+'</tbody>'};
const fiche=()=>{const n=+$('qui').value,P=A.filter(a=>a.c==='n'&&a.n&&a.n===n).sort(tri),pr=presence(null),pts=P.filter(a=>a.ty==='s').reduce((s,a)=>s+a.p,0),fa=P.filter(a=>a.ty==='f').length+A.filter(a=>a.ty==='f'&&a.n!==n&&(a.as||[]).includes(n)).length;
 $('tdj').textContent=!n?'':(M.avec_compo&&(pret()||aFfr)?Math.round((pr.tot[n]||0)/60)+' min · ':'')+pts+' point'+(pts>1?'s':'')+' · '+fa+' faute'+(fa>1?'s':'')+(code()&&P.some(a=>a.h===2)?' · plaquages réussis : '+plaq(a=>a.c==='n'&&a.n===n):'');
 $('bilan').innerHTML=!code()?'<p>Pas de gestes notés sur ce match.</p>':H.map((h,i)=>{const p=P.filter(a=>a.ty==='j'&&a.h===i);if(!p.length)return '';return `<div class="bil"><b>${h[0]}</b><div class="bar">${[0,1,2,3].map(k=>{const c=p.filter(a=>a.k===k).length;return c?`<span class="k${k}" style="width:${c/p.length*100}%" title="Niveau ${k}">${k} × ${c}</span>`:''}).join('')}</div><span>${p.length} action${p.length>1?'s':''}</span></div>`}).join('')||'<p>Aucun geste noté pour ce joueur.</p>';
 const R=P.filter(a=>a.t!=null&&(a.ty==='j'&&(a.k===0||a.k===3||a.h==null)||'fsd'.includes(a.ty)));
 $('revoir').innerHTML=R.map(a=>`<label class="rev"><input type="checkbox" data-r="${a.id}" ${coches.has(a.id)?'checked':''}>${a.k!=null?`<span class="niv k${a.k}">${a.k}</span>`:''}<span>${mm(a.t)} · ${esc(court(a))}</span></label>`).join('')||'<p>Rien à revoir pour ce joueur.</p>'};
const copier=(t,ok)=>navigator.clipboard.writeText(t).then(()=>dire(ok),()=>dire('Copie refusée par le navigateur.'));
const replace=(id,t)=>{const a=A.find(x=>x.id===id);if(!a)return;if(!reel){dire('Ouvre d\'abord la vidéo du match.');return}note({place:id,t:a.t});a.t=Math.round(t*10)/10;envoie('codage_video_placer',{p_id:id,p_sec:a.t},true);rendre();pave();dire('Placé à '+mm(a.t)+' : '+qui(a)+', '+lib(a).toLowerCase()+'.')};

/* ---------- Clics ---------- */
const choisit=n=>{if(suite&&suite.q==='r'){if(!n||n===sel.n){dire('Choisis un autre joueur pour celui qui entre.');return}if(pret()&&presence(sel.t).sur.includes(n)){dire(num(n)+' est déjà sur le terrain. Choisis un remplaçant.');return}
  const s=suite;enregistre({ty:'r',e:n,...(s.r?{r:s.r}:{})},a=>'Enregistré : '+num(a.n)+' remplacé par '+num(n)+'.');return}
 if(suite||!prise())return;sel.n=n;essaie()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('dialog'))return;const d=b.dataset,get=i=>A.find(a=>a.id===i);
 if(d.n!=null)choisit(+d.n);
 else if(d.x){if(suite&&suite.q==='m'){const k=d.x.slice(2),f=ctxR.fautes[k];f?finSuite(f.sa||'P',f.l):finSuite(k);return}
  if(d.x==='f|x'){const t=$('autre').value.trim();if(!t){dire('Écris d\'abord la faute à préciser.');$('autre').focus();return}if(!prise())return;sel.txt=t;sel.sa=$('autresa').value}else if(!prise())return;sel.x=d.x;essaie()}
 else if(d.tab){finSuite('P');tab=d.tab;sel.x=null;suite=null;pan()}
 else if(d.sf!=null){sf=d.sf;sel.x=null;pan()}
 else if(d.camp){finSuite('P');camp=d.camp;sel.n=null;suite=null;pan();if(sel.x)essaie()}
 else if(d.ko!=null){const i=+d.ko;if(!reel){dire('Ouvre d\'abord la vidéo du match.');return}const t=Math.round(now()*10)/10,K=ko.slice();K[i]=t;const L=K.filter(x=>x!=null);if(L.some((x,k)=>k&&x<=L[k-1])){dire('Les coups d\'envoi doivent se suivre dans la vidéo.');return}note({ko,du});ko=K;reglages();regle();rendre();pave();dire('Coup d\'envoi '+nbNom(i,du.length)+' placé à '+mm(t)+'.')}
 else if(d.s)go(now()+ +d.s);
 else if(d.pl!=null){if(pl){if(+d.pl)suiv(+d.pl);else{stop();lit(false)}}}
 else if(d.go){if(!reel){dire('Ouvre d\'abord la vidéo du match.');return}stop();go(get(d.go).t-4);lit(true);$('ecran').scrollIntoView({block:'nearest'})}
 else if(d.depl)replace(d.depl,now());
 else if(d.del){const a=get(d.del);A=A.filter(x=>x!==a);coches.delete(a.id);note({ote:[],remet:[a]});envoie('codage_video_annuler',{p_ids:[a.id],p_annule:true});vide();rendre();dire('Action supprimée. Le bouton Annuler la rétablit.')}
 else if(d.ed){lit(false);repr=false;suite=null;edit=get(d.ed);camp=edit.c;tab='rbe'.includes(edit.ty)?'d':edit.ty==='x'?'j':edit.ty;sel={n:edit.c==='a'?null:edit.n,x:null,t:edit.t};pan();dire('Correction à '+mm(edit.t)+' : change le joueur si besoin, puis clique sur la bonne action.');$('saisie').scrollIntoView({block:'nearest'})}
 if(e.detail)b.blur()});
$('pan').addEventListener('change',e=>{if(e.target.id==='ctx')ctx=e.target.value;if(e.target.id!=='autre')e.target.blur()});
$('autrej').onchange=e=>{const n=+e.target.value;e.target.blur();if(n)choisit(n)};
$('lire').onclick=()=>lit(!joue());$('vit').onchange=e=>{v.playbackRate=+e.target.value;e.target.blur()};$('barre').oninput=e=>go(+e.target.value);$('barre').onchange=e=>{e.target.blur();pave()};
$('mt').onchange=e=>{note({ko,du});du=e.target.value.split(',').map(Number);reglages();regle();rendre();pave();e.target.blur()};
$('undo').onclick=annule;$('abandon').onclick=()=>{vide();dire('Choix effacé.')};$('filtre').onchange=$('fj').onchange=()=>rendre();$('joue').onclick=()=>lance(vus());$('qui').onchange=()=>{coches.clear();$('clip').hidden=true;fiche()};
$('aply').onclick=()=>{const a=A.find(x=>x.id===$('aplacer').dataset.id);if(!a||!reel){dire('Ouvre d\'abord la vidéo du match.');return}const p=a.pe||1;if(ko[p-1]==null){dire('Place d\'abord le coup d\'envoi '+nbNom(p-1,du.length)+'.');return}go(ko[p-1]+Math.max(0,gs(a)-dec(p)*60-10));dire('Vidéo à la minute indiquée, à ajuster. Place au bon moment, puis clique sur Placer ici.')};
$('aplok').onclick=()=>replace($('aplacer').dataset.id,now());$('apls').onclick=()=>{ipl++;cadre()};
$('revoir').onchange=e=>{const i=e.target.dataset.r;if(e.target.checked){if(coches.size>=5){e.target.checked=false;dire('5 actions au plus par joueur.');return}coches.add(i)}else coches.delete(i)};
$('per').onchange=e=>{per=e.target.value;match()};
$('grand').onclick=()=>{const g=document.querySelector('main').classList.toggle('large');$('grand').textContent=g?'Réduire la vidéo':'Agrandir la vidéo';$('grand').setAttribute('aria-pressed',g)};
const cochees=()=>A.filter(a=>coches.has(a.id)&&a.c==='n'&&a.n===+$('qui').value).sort(tri);
$('lirec').onclick=()=>lance(cochees());
$('plein').onclick=()=>{const q=document.fullscreenElement?document.exitFullscreen():$('ecran').requestFullscreen?.();if(!q)dire('Plein écran indisponible ici.');else q.catch(()=>dire('Plein écran refusé par le navigateur.'))};
const cell=s=>String(s??'').replace(/[\t\n]/g,' ').replace(/^[=+@-]/,"'$&");
$('csv').onclick=()=>copier([['Temps vidéo','Minute','Équipe','Joueur','Type','Action','Niveau','Sanction','Détail','Points'].join('\t'),...A.slice().sort(tri).map(a=>[a.t==null?'':mm(a.t),minute(a),nom(a.c),a.n?num(a.n):'',{j:'Geste',co:'Collectif',f:'Faute',s:'Points',d:'Carton',r:'Changement',b:'Blessure',e:'Retour',x:'Autre'}[a.ty],lib(a),a.k??'',a.sa?SA[a.sa]:'',det(a),a.p??''].map(cell).join('\t'))].join('\n'),'Actions copiées : colle-les dans Excel.');

/* ---------- Clip du joueur (D11) ---------- */
const MB='https://cdn.jsdelivr.net/npm/mediabunny@1.65.2/dist/bundles/mediabunny.min.mjs';
$('monte').onclick=async()=>{if(mont){mont.stop=true;return}const L=cochees();
 if(!fic){dire('Ouvre d\'abord la vidéo du match pour créer un clip.');return}if(!L.length){dire('Coche au moins une action pour le clip.');return}
 const job=mont={stop:false};stop();lit(false);$('monte').textContent='Arrêter le montage';$('clip').hidden=true;let sortie=null;
 try{dire('Préparation du clip…');let B;try{B=await import(window.MEDIABUNNY||MB)}catch(e){throw new Error('L\'outil de montage n\'a pas pu se charger : vérifie la connexion internet.')}
  const inp=new B.Input({source:new B.BlobSource(fic),formats:B.ALL_FORMATS}),tr=await inp.getPrimaryVideoTrack();
  if(!tr||!(await tr.canDecode()))throw new Error('Ce navigateur ne sait pas lire cette vidéo pour le montage. Essaie avec Chrome.');
  const w0=tr.displayWidth,h0=tr.displayHeight,z=Math.min(1,1280/w0),W=Math.round(w0*z/2)*2,Ht=Math.round(h0*z/2)*2;
  const codec=await B.getFirstEncodableVideoCodec(['avc','vp9','vp8'],{width:W,height:Ht,bitrate:2e6});if(!codec)throw new Error('Ce navigateur ne sait pas créer de vidéo. Essaie avec Chrome sur ordinateur.');
  const mp4=codec==='avc',cv=document.createElement('canvas');cv.width=W;cv.height=Ht;const g=cv.getContext('2d'),px=Math.round(Ht/20);
  sortie=new B.Output({format:mp4?new B.Mp4OutputFormat({fastStart:'in-memory'}):new B.WebMOutputFormat(),target:new B.BufferTarget()});
  const src=new B.CanvasSource(cv,{codec,bitrate:2e6,keyFrameInterval:2});sortie.addVideoTrack(src);await sortie.start();
  const sink=new B.CanvasSink(tr,{width:W,height:Ht,fit:'contain',poolSize:2});let t0=0;
  for(let i=0;i<L.length;i++){const [d,f]=fen(L[i]),txt=mm(L[i].t)+'  '+court(L[i]);dire('Montage : action '+(i+1)+' sur '+L.length+'…');let bout=t0;
   for await(const q of sink.canvases(d,f)){if(job.stop)throw new Error('Montage arrêté.');const t=t0+Math.max(0,q.timestamp-d);g.drawImage(q.canvas,0,0);g.fillStyle='rgba(0,0,0,.68)';g.fillRect(0,Ht-px*2,W,px*2);g.fillStyle='#fff';g.font='600 '+px+'px Barlow, sans-serif';g.textBaseline='middle';g.fillText(txt,px*.7,Ht-px,W-px*1.4);await src.add(t,q.duration||1/30);bout=t+(q.duration||1/30)}t0=bout}
  if(!t0)throw new Error('Aucune image trouvée à ces moments de la vidéo.');await sortie.finalize();
  const k=+$('qui').value;clipB=new Blob([sortie.target.buffer],{type:mp4?'video/mp4':'video/webm'});clipB.nom='clip-'+(k<100?'n'+k:'joueur')+(mp4?'.mp4':'.webm');if(clipU)URL.revokeObjectURL(clipU);clipU=URL.createObjectURL(clipB);$('apercu').src=clipU;$('clip').hidden=false;
  $('poids').textContent=Math.round(t0)+' s, '+(clipB.size/1e6).toFixed(1).replace('.',',')+' Mo';dire('Clip prêt'+(mp4?'.':', au format WebM : WhatsApp risque de le refuser.'))}
 catch(e){if(sortie&&sortie.state!=='finalized')try{await sortie.cancel()}catch(_){}dire(e.message||'Le montage a échoué.')}
 mont=null;$('monte').textContent='Créer le clip du joueur'};
$('garde').onclick=()=>{if(!clipB)return;const l=document.createElement('a');l.href=clipU;l.download=clipB.nom;document.body.appendChild(l);l.click();l.remove();dire('Clip enregistré dans tes téléchargements : '+clipB.nom+'.')};

/* ---------- Vidéo ---------- */
const DER='codage-video:fichier:'+EVT;
$('fichier').onchange=e=>{const f=e.target.files[0];if(!f)return;let der=null;try{der=localStorage.getItem(DER);localStorage.setItem(DER,f.name)}catch(_){}
 stop();fic=f;if(mont)mont.stop=true;$('clip').hidden=true;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);reel=true;v.hidden=false;$('vide').hidden=true;v.src=url;vide();
 dire(der&&der!==f.name?'Attention : la dernière fois, tu avais ouvert « '+der+' ». Vérifie que c\'est le bon match.':pret()?'Vidéo ouverte.':'Vidéo ouverte. Place les coups d\'envoi quand tu y arrives.')};
v.onloadedmetadata=()=>{fin=v.duration||5400;$('barre').max=fin;v.playbackRate=+$('vit').value};v.onended=()=>pl?suiv(1):lit(false);v.onpause=()=>$('lire').textContent='Lecture';v.onplay=()=>$('lire').textContent='Pause';v.onerror=()=>{if(reel)dire('Ce fichier n\'est pas lisible ici. Essaie un fichier MP4.')};
document.addEventListener('keydown',e=>{if($('dffr').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.target.type!=='range'||e.ctrlKey||e.metaKey)return;
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();lit(!joue())}else if(e.key==='ArrowLeft'){e.preventDefault();go(now()-3)}else if(e.key==='ArrowRight'){e.preventDefault();go(now()+3)}else if(e.key==='Escape')vide()});
addEventListener('pagehide',()=>finSuite('P'));

/* ---------- Feuille FFR (D3) ---------- */
const FF=()=>window.FeuilleFfr.creer({joueurs:Object.keys(J).map(k=>({uuid:J[k].id,prenom:J[k].p.prenom,nom:J[k].p.nom,num:k<100?+k:null,compo:J[k].compo,titulaire:J[k].tit})),lignes:M.lignes.map(l=>({observable_id:l.oid,minute_match:l.mi,periode:l.pe,equipe_concernee:l.eq,joueur_uuid:l.j})),durees:du});
$('ffr').onclick=async()=>{if(file().length){dire('Attends que toutes les actions soient enregistrées avant d\'importer la feuille.');return}lit(false);const r=await recharge();if(!r.ok){dire('Connexion nécessaire pour importer la feuille.');return}
 $('dffrc').innerHTML='<p>Sur Mon Club House, ouvre le match, onglet <b>Résumé</b> : sélectionne tout le déroulé, de « Début de match » à « Fin de match », et colle-le ici. L\'onglet <b>Statistiques</b> est facultatif, il aide à attribuer les cartons.</p>'+(M.durees_connues?'':'<p class="err">Vérifie d\'abord la durée des mi-temps, à côté des coups d\'envoi : '+esc(du.join(' + '))+' min pour l\'instant.</p>')+'<textarea id="fr" aria-label="Résumé du match" placeholder="Début de match&#10;1&#39;&#10;C. NOM(Pénalité)"></textarea><textarea id="fs" aria-label="Statistiques, facultatif" placeholder="Statistiques (facultatif)" style="min-height:70px"></textarea><p id="fe" class="err"></p><div class="row"><button id="fa" class="gold">Lire la feuille</button><button id="fx" class="clair">Fermer</button></div>';
 $('dffr').showModal();$('fx').onclick=()=>$('dffr').close();
 $('fa').onclick=()=>{const X=FF(),R=X.resume($('fr').value);if(!R.faits.length){$('fe').textContent='Aucun fait reconnu. Colle le texte de l\'onglet Résumé.';return}const st=X.stats($('fs').value);apercu(X,X.analyser(R,Object.keys(st).length?st:null))}};
const apercu=(X,Z)=>{const K=X.controler(Z),sc=Z.resume.scoreFin,ok=!!(sc&&K.cote),ks=Object.keys(J).map(Number).sort(ntr);
 const opt=u=>'<option value="">À choisir</option>'+ks.map(k=>`<option value="${J[k].id}"${J[k].id===u?' selected':''}>${esc(k<100?k+' '+nomj(k):nomj(k))}</option>`).join(''),sj=(c,i,u,l)=>`<select data-${c}="${i}" aria-label="${l}">${opt(u)}</select>`;
 const off=A.filter(a=>'sdr'.includes(a.ty)&&(a.ty!=='s'||a.p)&&a.l!=='Carton bleu'),nbt=off.filter(a=>a.t!=null).length;
 $('dffrc').innerHTML='<p>'+(sc?'Score FFR : '+sc[0]+' – '+sc[1]+'. ':'')+'Points lus : nous '+K.ptsNous+', adversaire '+K.ptsAutres+'. '+(K.cote?'Nous jouions à '+(K.cote==='domicile'?'domicile':'l\'extérieur')+'.':'')+'</p>'
 +(K.mode==='ecartAdv'?'<p class="err">La feuille est incohérente côté adverse : les faits donnent '+K.ptsAutres+' points pour '+(K.cote==='domicile'?sc[1]:sc[0])+' au score. Nos points sont exacts, l\'import est possible.</p>':'')
 +(ok?'':'<p class="err">Import bloqué : '+(sc?'les points lus ne redonnent pas le score FFR. Vérifie l\'équipe de chaque fait.':'le score final est introuvable dans le texte.')+'</p>')
 +(ok&&off.length?'<p>'+off.length+' points, cartons ou changements déjà notés seront remplacés par ceux de la feuille.'+(nbt?' Leur temps vidéo est repris quand le fait correspond.':'')+'</p>':'')
 +(Z.resume.ignorees.length?'<p>Lignes ignorées : '+esc(Z.resume.ignorees.slice(0,6).join(' · '))+'</p>':'')
 +'<div class="tw"><table><thead><tr><th></th><th>Min</th><th>Fait</th><th>Équipe</th><th>Joueur</th></tr></thead><tbody>'+Z.lignes.map((L,i)=>{const f=L.f,r=f.genre==='remplacement',adv=r&&L.equipe==='adverse';
  return `<tr class="${L.alertes.length&&!adv?'alerte':''}"><td><input type="checkbox" data-on="${i}" aria-label="Garder ce fait"${L.inclure?' checked':''}${adv?' disabled':''}></td><td>${f.minute}'</td><td>${esc(f.genre==='points'?L.def.lib+' : '+f.nom:r?f.entrant+' remplace '+f.sortant:'Carton '+f.couleur.toLowerCase())}${L.alertes.length&&!adv?'<br><small>'+esc(L.alertes.join(' · '))+'</small>':''}</td><td>${adv?'Adversaire (ignoré)':`<select data-eq="${i}" aria-label="Équipe"><option value="">À choisir</option><option value="notre"${L.equipe==='notre'?' selected':''}>Nous</option><option value="adverse"${L.equipe==='adverse'?' selected':''}>Adversaire</option></select>`}</td><td>${adv?'':r?'Sort '+sj('so',i,L.sortant,'Joueur qui sort')+'<br>Entre '+sj('en',i,L.entrant,'Joueur qui entre'):L.equipe==='adverse'?'':sj('jo',i,L.joueur,'Joueur')}</td></tr>`}).join('')+'</tbody></table></div><p id="fe" class="err" role="status"></p><div class="row">'+(ok?'<button id="fi" class="gold">Importer</button>':'')+'<button id="fx" class="clair">Fermer</button></div>';
 $('fx').onclick=()=>$('dffr').close();
 $('dffrc').onchange=e=>{const d=e.target.dataset,w=e.target.value||null;if(d.on!=null){Z.lignes[d.on].inclure=e.target.checked;apercu(X,Z)}else if(d.eq!=null){Z.lignes[d.eq].equipe=w||'';apercu(X,Z)}else if(d.jo!=null)Z.lignes[d.jo].joueur=w;else if(d.so!=null)Z.lignes[d.so].sortant=w;else if(d.en!=null)Z.lignes[d.en].entrant=w};
 if(ok)$('fi').onclick=async()=>{if(Z.lignes.some(L=>L.inclure&&!L.equipe)){$('fe').textContent='Choisis l\'équipe de chaque fait gardé.';return}
  const F=X.faits(Z).map(f=>({...f,id:crypto.randomUUID()}));$('fi').disabled=true;$('fe').textContent='Import en cours…';
  const r=await HUB().codageVideo('codage_video_importer_ffr',{p_evenement_id:EVT,p_faits:F});
  if(!r.ok){$('fi').disabled=false;$('fe').textContent='Import non fait : '+r.error+' Rien n\'a été modifié.';if(!r.refus)$('fe').textContent='Connexion coupée. Ferme et vérifie si la feuille est déjà importée avant de recommencer.';return}
  hist.length=0;ipl=0;$('dffr').close();const q=await recharge();if(!q.ok){dire('Feuille importée. Recharge la page.');return}const n=aPlacer().filter(a=>a.src==='ffr').length;
  dire('Feuille importée : '+r.data.importes+' faits, '+r.data.places+' déjà placés sur la vidéo'+(n?', '+n+' à placer.':'.'))}};

/* ---------- Démarrage ---------- */
const echec=t=>{document.body.classList.remove('auth-pending');$('page').hidden=true;$('erreur').hidden=false;$('erreurt').textContent=t};
(async()=>{
 if(!EVT){echec('Ouvre cette page depuis l\'onglet Suivi d\'une feuille de match.');return}
 const s=await HUB().getSession();if(!s){location.replace('login.html');return}
 // actions restées en attente (coupure pendant la dernière saisie) : elles partent d'abord
 const refus=[];await vidangeInit(refus);relire=file().length>0;
 const r=await HUB().codageVideo('codage_video_lire',{p_evenement_id:EVT});
 if(!r.ok){echec(r.refus?r.error:'Le Hub ne répond pas. Vérifie ta connexion, puis recharge la page.');return}
 const m=r.data.match;const adv=m.adversaire||((m.libelle||'').split(/\bVS\b/i)[1]||m.libelle||'match').trim();document.title='Codage vidéo · '+adv;
 $('titre').textContent='Codage vidéo : '+adv;$('titre').title=m.libelle||'';
 $('soustitre').textContent=[m.categorie,m.niveau,m.date?m.date.split('-').reverse().join('/'):''].filter(Boolean).join(' · ');
 $('versEval').href='eval-match.html?evenement='+EVT;
 try{const f=localStorage.getItem(DER);if(f)$('derniere').textContent='Dernier fichier ouvert : '+f}catch(_){}
 installe(r.data);document.body.classList.remove('auth-pending');$('page').hidden=false;
 $('regle').textContent='Le temps de jeu ne retire pas les arrêts de jeu. Carton blanc : '+(excl.blanc?excl.blanc+' min':'jusqu\'au retour noté')+', jaune : '+(excl.jaune?excl.jaune+' min':'jusqu\'au retour noté')+'.';
 etat();vidange();dire(refus.length?refus.length+' action(s) en attente refusée(s) par le Hub : '+refus[0]:m.ouvert===false?'Match clôturé : lecture seule.':A.length?'Actions retrouvées : '+A.length+'. Ouvre la vidéo pour continuer.':'Ouvre la vidéo du match pour commencer.');requestAnimationFrame(boucle)})();
async function vidangeInit(refus){const L=file();while(L.length){const r=await HUB().codageVideo(L[0].f,{p_evenement_id:EVT,...L[0].p});if(!r.ok&&!r.refus)return;if(r.refus)refus.push(r.error);L.shift();pose(L)}}
})();
