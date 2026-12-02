import*as fs from'node:fs';
const F=c=>({e:c}),VE=F('#VALUE!'),NA=F('#N/A'),DV=F('#DIV/0!'),NM=F('#NUM!'),RF=F('#REF!'),U=undefined,iE=v=>v!==null&&typeof v==='object'&&typeof v.e==='string',fin=x=>Number.isFinite(x)?x:NM,cel=s=>[s.charCodeAt(0)-64,+s.slice(1)],run=f=>{try{return f()}catch(e){return e}};
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(s,rf){let pos=0,buf=null;
function nx(){TR.lastIndex=pos;const m=TR.exec(s);if(m===null)return U;pos=TR.lastIndex;return m}
const pk=()=>buf??(buf=nx()),cn=()=>{const t=pk();buf=null;return t},is=v=>pk()!==U&&pk()[5]===v;
function lv(n){let a=n===0?un():lv(n-1);const os=LV[n];while(pk()!==U&&os.includes(pk()[5])){const o=cn()[5];a=[6,o,a,n===0?un():lv(n-1)]}return a}
function prim(){const m=cn();if(m[1]!==U||m[2]!==U)return[0,m[1]!==U?+m[1]:m[2].slice(1,-1).replaceAll('""','"')];
if(m[3]!==U){const p=m[3].replaceAll('$','').split(':'),a=cel(p[0]);if(p[1]===U){const nd=[1,a[0],a[1]];rf.push(nd);return nd}const b=cel(p[1]),nd=[2,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];rf.push(nd);return nd}
if(m[4]!==U){const w=m[4].toUpperCase();if(is('(')){cn();const as=[];if(!is(')'))do{as.push(lv(4))}while(is(',')&&cn());cn();return[7,w,as]}return w==='TRUE'?[0,true]:w==='FALSE'?[0,false]:[3,w]}
const e=lv(4);cn();return e}
function un(){let a=is('-')||is('+')?[4,cn()[5],un()]:prim();while(is('%')){cn();a=[5,a]}return a}
const LV=['^','*/','+-','&',['=','<>','<','>','<=','>=']];return lv(4)}
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function toN(v){if(typeof v==='string'){const m=NR.exec(v);return m===null?VE:m[2]?+m[1]/100:+m[1]}return v===null?0:iE(v)?v:typeof v==='boolean'?+v:v}
function toT(v){return typeof v==='string'?v:v===null?'':iE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':''+ +v.toPrecision(15)}
function toB(v){return typeof v==='boolean'?v:iE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:VE)(v.toUpperCase())}
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2,konst=s=>s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function ord(a,b){if(a===null)a=b===null?0:typeof b==='number'?0:typeof b==='string'?'':false;if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;const p=x===1?a.toLowerCase():Number(a),q=x===1?b.toLowerCase():Number(b);return p<q?-1:p>q?1:0}
function sheet(cells){const at={},fs2=[];
for(const cl of cells){const t=cl.t,f=t[0]==='=';cl.f=f;cl.rf=[];cl.a=f?parse(t.slice(1),cl.rf):null;cl.v=f?U:konst(t);at[cl.r*32+cl.c]=cl;if(f)fs2.push(cl)}
for(const o of fs2){const s=new Set();for(const g of o.rf)if(g[0]===1){const t=at[g[2]*32+g[1]];if(t&&t.f)s.add(t)}else for(const h of fs2)if(h.c>=g[1]&&h.c<=g[3]&&h.r>=g[2]&&h.r<=g[4])s.add(h);o.dp=[...s]}
const circ=new Set();
for(const o of fs2){const seen=new Set(),st=[...o.dp];while(st.length){const w=st.pop();if(w===o){circ.add(o);break}if(seen.has(w))continue;seen.add(w);st.push(...w.dp)}}
function cellVal(c,r){const x=at[r*32+c];if(x===U)return null;if(!x.f)return x.v;if(circ.has(x))return F('#CIRC!');if(x.v===U){const v=ev(x.a);x.v=v===null?0:v}return x.v}
const rect=n=>n[0]===2?n:n[0]===1?[2,n[1],n[2],n[1],n[2]]:null;
function each(a,cb){for(const g of a){const q=rect(g);if(q!==null){for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)cb(cellVal(c,r),1)}else cb(ev(g),0)}}
function nums(a){const o=[];each(a,(v,rf)=>{const n=rf?v:toN(v);if(iE(n))throw n;if(typeof n==='number')o.push(n)});return o}
function look(v,list,t){let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||iE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0?o===0:t===1?o<=0:o>=0){if(t===0)return k;f=k}else if(t!==0)break}return f}
const wh=v=>iE(v)?v:Math.trunc(v),cnt=(a,l,h)=>a.length>=l&&a.length<=h,evN=(a,i)=>wh(toN(ev(a[i]))),lk0=a=>{const v=ev(a[0]);if(iE(v))return v;if(v===null)return NA;const q=rect(a[1]);return q===null?VE:[v,q]};
function side(a,l){if(!cnt(a,1,2))return VE;const t=toT(ev(a[0]));if(iE(t))return t;const n=a.length===2?evN(a,1):1;if(iE(n))return n;if(n<0)return VE;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){if(!cnt(a,1,1))return VE;let n=toN(ev(a[0]));if(iE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const agg=(a,f)=>run(()=>f(nums(a))),sm=x=>x.reduce((s,n)=>s+n,0);
const FN={__proto__:null,SUM:a=>agg(a,x=>fin(sm(x))),AVERAGE:a=>agg(a,x=>x.length?fin(sm(x)/x.length):DV),MIN:a=>agg(a,x=>x.reduce((m,n)=>n<m?n:m,x[0]??0)),MAX:a=>agg(a,x=>x.reduce((m,n)=>n>m?n:m,x[0]??0)),
COUNT:a=>{let n=0;each(a,(v,rf)=>{if(rf){if(typeof v==='number')n++}else if(typeof v!=='object'&&(typeof v!=='string'||!iE(toN(v))))n++});return n},
IF:a=>{if(!cnt(a,2,3))return VE;const c=toB(ev(a[0]));if(iE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return VE;const z=lk0(a);if(iE(z))return z;const v=z[0],q=z[1],col=evN(a,2);if(iE(col))return col;const ap=a.length===4?toB(ev(a[3])):true;if(iE(ap))return ap;if(col<1)return VE;if(col>q[3]-q[1]+1)return RF;const ks=[];each([[2,q[1],q[2],q[1],q[4]]],x=>ks.push(x));const k=look(v,ks,ap?1:0);return k<0?NA:cellVal(q[1]+col-1,q[2]+k)},
INDEX:a=>{if(!cnt(a,2,3))return VE;const q=rect(a[0]);if(q===null)return VE;let row=evN(a,1);if(iE(row))return row;let col=1;if(a.length===3){col=evN(a,2);if(iE(col))return col}else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1}if(row<1||col<1)return VE;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return RF;return cellVal(q[1]+col-1,q[2]+row-1)},
MATCH:a=>{if(!cnt(a,2,3))return VE;const z=lk0(a);if(iE(z))return z;const v=z[0],q=z[1];let t=1;if(a.length===3){t=evN(a,2);if(iE(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return NA;const ks=[];each([a[1]],x=>ks.push(x));const k=look(v,ks,t);return k<0?NA:k+1},
CONCAT:a=>run(()=>{let s='';each(a,v=>{const t=toT(v);if(iE(t))throw t;s+=t});return s}),
LEFT:a=>side(a,true),RIGHT:a=>side(a,false),LEN:a=>{if(!cnt(a,1,1))return VE;const t=toT(ev(a[0]));return iE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return VE;const p=a.map(g=>wh(toN(ev(g)))),bad=p.find(iE);if(bad)return bad;if(p[0]<1900||p[0]>9999)return NM;const s=Date.UTC(p[0],p[1]-1,1)/864e5+25569+p[2]-1;return s<61||s>2958465?NM:s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){switch(n[0]){case 0:return n[1];case 1:return cellVal(n[1],n[2]);case 2:return VE;case 3:return F('#NAME?');
case 4:case 5:{const v=ev(n[n[0]===4?2:1]);if(n[0]===4&&n[1]==='+')return v;const x=toN(v);if(iE(x))return x;return n[0]===4?(x===0?0:-x):x/100}
case 7:return FN[n[1]]?FN[n[1]](n[2]):F('#NAME?');
case 6:{const o=n[1],a=ev(n[2]),b=ev(n[3]);
if(o==='&'){const s=toT(a);if(iE(s))return s;const t=toT(b);return iE(t)?t:s+t}
if(!'+-*/^'.includes(o)){if(iE(a))return a;if(iE(b))return b;const q=ord(a,b);return{'=':q===0,'<>':q!==0,'<':q<0,'>':q>0,'<=':q<=0,'>=':q>=0}[o]}
const x=toN(a);if(iE(x))return x;const y=toN(b);if(iE(y))return y;
if(o==='^'){const p=Math.pow(x,y);return x===0&&y===0?NM:x===0&&y<0?DV:Number.isNaN(p)?NM:fin(p)}
const r=o==='+'?x+y:o==='-'?x-y:o==='*'?x*y:y===0?DV:x/y;return iE(r)?r:fin(r)}}}
return cellVal}
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of fs.readdirSync(I)){const cells=[];
for(const ln of fs.readFileSync(`${I}/${id}/workbook.txt`,'utf8').split('\n')){if(ln==='')continue;const t=ln.indexOf('\t');cells.push({p:ln.slice(0,t),c:ln.charCodeAt(0)-64,r:+ln.slice(1,t),t:ln.slice(t+1)})}
const cv=sheet(cells);fs.mkdirSync(`${O}/${id}`,{recursive:true});
fs.writeFileSync(`${O}/${id}/values.txt`,cells.filter(x=>x.t[0]==='=').map(x=>{const v=cv(...cel(x.p));return x.p+'\t'+(iE(v)?v.e:v===true?'TRUE':v===false?'FALSE':typeof v==='string'?JSON.stringify(v):v===null?'0':v+'')+'\n'}).join(''))}
