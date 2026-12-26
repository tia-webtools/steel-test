/* ---------- 安全監測：讀廠商每週的 PDF（只在這台電腦讀，不上傳） ----------
   PDF 由 Excel 轉出，文字可以選取。有些頁面是橫印（字轉 90 度），先換成「閱讀方向」的座標再找表格。
   pages：[{n:頁碼, items:[{str, transform, width}]}]（pdf.js getTextContent 的內容） */
const MON_DATE=/^(\d{2,3})[\/.](\d{1,2})[\/.](\d{1,2})$/;
const monIso=s=>{const m=MON_DATE.exec(String(s).trim());if(!m)return'';const y=+m[1]+1911;return y+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2)};
const monNum=s=>/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)||/^[-+]?1\/\d+$/.test(s);
/* 一頁的字：換成閱讀座標 rx（往右）、ry（往下），一個字串裡有好幾個名稱時拆開、各自估位置 */
function monTokens(items){
  const dir=it=>{const[a,b]=it.transform,l=Math.hypot(a,b)||1;return[a/l,b/l]};
  /* 這一頁的閱讀方向：看「日期」那個字，沒有就看大多數字 */
  const key=items.find(it=>it.str.normalize('NFKC').trim()==='日期');let u;
  if(key)u=dir(key);else{const c={};items.forEach(it=>{if(!it.str.trim())return;const d=dir(it).map(Math.round).join();c[d]=(c[d]||0)+it.str.length});u=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];u=u?u[0].split(',').map(Number):[1,0]}
  const dn=[u[1],-u[0]],T=[];
  items.forEach(it=>{const s=it.str.normalize('NFKC');if(!s.trim())return;const x=it.transform[4],y=it.transform[5],rx=x*u[0]+y*u[1],ry=x*dn[0]+y*dn[1],L=s.length||1,w=it.width||0;
    const re=/\S+/g;let m;while((m=re.exec(s))){const a=m.index/L*w,b=(m.index+m[0].length)/L*w;T.push({t:m[0],rx:rx+a,cx:rx+(a+b)/2,ry})}});
  return T}
function monRows(T,tol){const S=T.slice().sort((a,b)=>a.ry-b.ry),R=[];S.forEach(t=>{const r=R[R.length-1];if(r&&t.ry-r.ry0<=tol)r.L.push(t);else R.push({ry0:t.ry,L:[t]})});R.forEach(r=>r.L.sort((a,b)=>a.rx-b.rx));return R}
/* 第 1 頁：觀測最大值彙整 */
const MON_INST=['壁內傾斜儀','璧外傾斜儀','壁外傾斜儀','鋼筋計','支撐應變計','建物傾斜計','水位觀測井','電子水壓計','沉陷點','隆起點'];
function monSummary(T){
  const R=monRows(T,3),txt=R.map(r=>r.L.map(t=>t.t).join(' ')),hi=R.findIndex(r=>r.L.some(t=>t.t==='儀器名稱'));if(hi<0)return null;
  const H=R[hi].L,col=n=>{const t=H.find(x=>x.t.startsWith(n));return t?t.rx:null},xs=[col('注意值'),col('警戒值'),col('行動值'),col('監測儀器')];if(xs.some(v=>v==null))return null;
  const band=t=>{const c=t.cx;if(c<xs[0]-25)return'max';if(c<(xs[0]+xs[1])/2)return'a';if(c<(xs[1]+xs[2])/2)return'b';if(c<xs[3]-5)return'c';return'm'};
  const out=[];let cur=null,end=R.length;
  for(let i=hi+1;i<R.length;i++){const L=R[i].L;if(L.some(t=>t.t.startsWith('工程進度'))){end=i;break}
    const nm=L.find(t=>MON_INST.includes(t.t));if(nm){cur={name:nm.t.replace('璧','壁'),max:[],a:[],b:[],c:[],m:[]};out.push(cur)}if(!cur)continue;
    L.forEach(t=>{if(t===nm)return;const bd=band(t);if(bd==='a'&&/^[)）]$/.test(t.t)&&!cur.a.length)cur.max.push(t.t);else cur[bd].push(t.t)})}
  const j=a=>a.join(' ').replace(/\s+([)）])/g,'$1').replace(/([(（])\s+/g,'$1').trim();
  const u2=t=>t.replace(/cm2\b/g,'cm²'),rows=out.map(o=>({name:o.name,max:u2(j(o.max)),a:u2(j(o.a)),b:u2(j(o.b)),c:u2(j(o.c)),m:j(o.m)}));
  /* 工程進度、結論、其他說明 */
  const rest=R.slice(end).map(r=>r.L.filter(t=>!/^[結論]$/.test(t.t)).map(t=>t.t).join('').trim()).filter(Boolean);
  const pi=rest.findIndex(s=>s.startsWith('工程進度')),prog=[],conc=[];let k=pi>=0?pi:0;
  if(pi>=0){const s=rest[pi].replace(/^工程進度[:：]?/,'');if(s)prog.push(s);k=pi+1;while(k<rest.length&&MON_DATE.test(rest[k].split(/[，、,\s]/)[0])&&prog.length<4){prog.push(rest[k]);k++}}
  for(;k<rest.length;k++)conc.push(rest[k]);
  return{rows,prog:prog.join('；'),conc}}
/* 讀數表：表頭有「日期」那一列，後面接資料列；初始值的日期比觀測期間早，或寫著「初始」 */
function monTables(T,start){
  const R=monRows(T,3.2),out=[];let tb=null;
  const close=()=>{if(tb&&tb.rows.length)out.push(tb);tb=null};
  R.forEach(r=>{const L=r.L,hd=L.find(t=>t.t==='日期');if(L.some(t=>/^\(\d+\)/.test(t.t)||/注意值|警戒值|行動值/.test(t.t)))return;
    if(hd&&L.some(t=>t.t==='溫度')){close();const tp=L.find(t=>t.t==='溫度'),C=[];
      L.filter(t=>t.rx>tp.rx+4).forEach(t=>{if(/^[內外](側)?$/.test(t.t)&&C.length){const c=C[C.length-1];c.n+=t.t;c.x2=t.rx+8;return}C.push({n:t.t,x:t.cx,x2:t.cx})});
      tb={cols:C.map(c=>c.n),cx:C.map(c=>(c.x+c.x2)/2),lim:tp.rx+4,rows:[],init:null};return}
    if(!tb)return;
    const d=L.find(t=>t.rx<tb.lim&&MON_DATE.test(t.t)),vals={};let nv=0;
    L.forEach(t=>{if(t.rx<tb.lim-2||!monNum(t.t))return;let bi=-1,bd=1e9;tb.cx.forEach((x,i)=>{const dd=Math.abs(x-t.cx);if(dd<bd){bd=dd;bi=i}});const gap=tb.cx.length>1?Math.abs(tb.cx[1]-tb.cx[0]):40;if(bi>=0&&bd<gap*.75&&!(tb.cols[bi] in vals)){vals[tb.cols[bi]]=t.t;nv++}});
    const iso=d?monIso(d.t):'',lab=L.some(t=>t.t.includes('初始'));
    if(iso&&(!start||iso>=start)&&!lab){const tm=L.find(t=>/^\d{1,2}:\d{2}$/.test(t.t)),wx=L.find(t=>/^[(（].+[)）]$/.test(t.t)&&!monNum(t.t)),tp=L.find(t=>/(℃|°C)$/.test(t.t));tb.rows.push({date:iso,time:tm?tm.t:'',wx:wx?wx.t:'',temp:tp?tp.t:'',v:vals})}
    else if(nv&&(iso||lab||tb.rows.length)){if(!tb.init)tb.init={date:iso,v:vals};else Object.keys(vals).forEach(k=>{if(!(k in tb.init.v))tb.init.v[k]=vals[k];else tb.init.v2=Object.assign(tb.init.v2||{},{[k]:vals[k]})});if(iso&&!tb.init.date)tb.init.date=iso}});
  close();return out}
/* 整份 PDF：基地、觀測期間、彙整、各儀器讀數表、配置圖的頁碼 */
function monParse(pages){
  const r={site:'',from:'',to:'',sum:null,tabs:{},maps:[],shots:[]};let type='';
  pages.forEach(p=>{const T=monTokens(p.items),all=T.map(t=>t.t).join('');
    if(!r.site){const m=/([A-Z])基地/.exec(all);if(m)r.site=m[1]}
    if(!r.from){const m=/觀測日期[:：](\d{2,3}\/\d{1,2}\/\d{1,2})[~～](\d{2,3}\/\d{1,2}\/\d{1,2})/.exec(all);if(m){r.from=monIso(m[1]);r.to=monIso(m[2])}}
    if(all.includes('配置示意圖')&&T.length<20){r.maps.push(p.n);return}
    if(all.includes('最大值資料彙整')){r.sum=monSummary(T);return}
    const ty=/觀測項目[:：]([^\s]+?\([A-Z]+\))/.exec(all);if(ty)type=ty[1].replace('璧','壁');
    if(!type||/傾斜儀/.test(type))return;
    if(T.some(t=>t.t==='日期')&&!all.includes('歷時曲線'))r.shots.push({n:p.n,type});
    monTables(T,r.from).forEach(tb=>{const isR=tb.rows.some(x=>Object.values(x.v).some(v=>/^[-+]?1\//.test(v))),key=type+(isR?'－徑度量':'');
      const o=r.tabs[key]=r.tabs[key]||{type,key,cols:[],rows:{},init:{},init2:{}};
      tb.cols.forEach(c=>{if(!o.cols.includes(c))o.cols.push(c)});
      tb.rows.forEach(x=>{const k=x.date+' '+x.time,w=o.rows[k]=o.rows[k]||{date:x.date,time:x.time,wx:x.wx,temp:x.temp,v:{}};Object.assign(w.v,x.v)});
      if(tb.init){Object.assign(o.init,tb.init.v);if(tb.init.v2)Object.assign(o.init2,tb.init.v2);if(tb.init.date)o.initDate=tb.init.date}})});
  return r}
if(typeof module!=='undefined')module.exports={monParse,monTokens,monIso,monSummary,monTables,monRows};
