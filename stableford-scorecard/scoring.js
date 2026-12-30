(function(root){
'use strict';
const RATINGS={white:{label:'White men',scratch:'62.0',slope:103},red:{label:'Red women',scratch:'63.0',slope:105}};
const rows=[
['10','out',122,3,6,119,3,5],['11','out',319,4,8,319,4,6],['12a','out',297,4,11,266,4,11],['12b','out',140,3,13,140,3,13],['13','out',338,4,5,312,4,1],['14','out',188,3,2,168,3,8],['15a','out',240,4,17,176,4,16],['15b','out',130,3,16,130,3,18],['5','out',141,3,7,126,3,7],
['6','in',341,4,4,296,4,4],['3','in',135,3,9,121,3,9],['4','in',318,4,3,312,4,2],['16a','in',211,4,18,197,4,15],['16b','in',145,3,14,145,3,17],['17a','in',267,4,15,222,4,14],['17b','in',160,3,12,150,3,12],['18','in',373,4,1,304,4,3],['19','in',122,3,10,116,3,10]];
const HOLES=rows.map(([id,nine,wm,wp,ws,rm,rp,rs])=>({id,nine,white:{m:wm,par:wp,si:ws},red:{m:rm,par:rp,si:rs}}));
const validScore=v=>v==='P'||(Number.isInteger(v)&&v>=1&&v<=20);
const clampHandicap=v=>Number.isFinite(Number(v))?Math.min(54,Math.max(0,Math.trunc(Number(v)))):0;
function shots(hc,si){hc=clampHandicap(hc);return Math.floor(hc/18)+(hc%18>=si?1:0)}
function holeStats(hole,round){const info=hole[round.tee], received=shots(round.handicap,info.si),gross=round.scores[hole.id];const played=validScore(gross),pickup=gross==='P';const net=played&&!pickup?gross-received:null;return {...info,received,played,pickup,gross:played?gross:null,net,points:played?(pickup?0:Math.max(0,2+info.par-net)):null};}
function totals(round,holes=HOLES){return holes.reduce((t,h)=>{const s=holeStats(h,round);t.metres+=s.m;t.par+=s.par;t.shots+=s.received;if(s.played){t.played++;t.points+=s.points;if(s.pickup)t.pickups++;else{t.numeric++;t.gross+=s.gross;t.net+=s.net}}return t},{metres:0,par:0,shots:0,played:0,pickups:0,numeric:0,gross:0,net:0,points:0})}
function normaliseRound(raw={}){const scores={};for(const h of HOLES){const v=raw.scores?.[h.id];if(validScore(v))scores[h.id]=v}return {player:typeof (raw.player??raw.playerName)==='string'?(raw.player??raw.playerName).slice(0,80):'',tee:raw.tee==='red'?'red':'white',handicap:clampHandicap(raw.handicap??17),scores}}
const api={HOLES,RATINGS,validScore,clampHandicap,shots,holeStats,totals,normaliseRound};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Scoring=api;
})(typeof globalThis!=='undefined'?globalThis:this);
