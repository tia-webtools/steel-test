/* ===== 以下照中間樁送審資料頁（2026-12-09 版）的共用程式：小工具、照片處理、Word 組合 ===== */
/* ---------- 小工具 ---------- */
function lsRaw(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function p2(n){return(n<10?'0':'')+n}
function todayISO(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function rocOf(s){return/^\d{4}-\d{2}-\d{2}$/.test(s||'')?(+s.slice(0,4)-1911)+'/'+s.slice(5,7)+'/'+s.slice(8,10):''}
function slashOf(s){return/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.replace(/-/g,'/'):''}
function num(v){v=String(v==null?'':v).trim();if(v==='')return null;var m=/^1\s*\/\s*(\d+(\.\d+)?)$/.exec(v);if(m)return 100/ +m[1];var x=+v.replace(/^\+/,'');return isFinite(x)?x:null}
function sg(x){return(x>0?'+':'')+x}
function nOf(id){return +String(id).slice(1)}
function kindOf(id){var n=nOf(id);return G15.some(function(a){return n>=a[0]&&n<=a[1]})?'g':'m'}
function kname(k){return k==='g'?'構台樁':'中間樁'}
function validId(id){return/^H\d{2,3}$/.test(id||'')&&nOf(id)>=1&&nOf(id)<=145&&('H'+(nOf(id)<10?'0':'')+nOf(id))===id}
function fmtSize(b){return b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB'}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function newKey(p){return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function isPhone(){return window.innerWidth<760||/iPhone|Android.+Mobile/i.test(navigator.userAgent||'')}
function toast(msg,kind){var t=$('#toast');if(!t)return;var d=document.createElement('div');d.className='tst '+(kind||'');d.textContent=msg;t.appendChild(d);setTimeout(function(){d.remove()},kind==='err'?6000:3200)}
function busy(msg){var b=$('#busy');if(msg===false){busyN=Math.max(0,busyN-1);if(!busyN)b.hidden=true;return}if(msg===true){busyN++;msg='處理中…'}b.hidden=false;$('#busyMsg').textContent=msg}
function modal(html,btns,cls){return new Promise(function(res){var m=$('#modal');m.innerHTML='<div class="mbox '+(cls||'')+'">'+html+'<div class="mbtns">'+btns.map(function(b,i){return'<button class="btn '+(b.cls||'')+'" data-i="'+i+'">'+esc(b.t)+'</button>'}).join('')+'</div></div>';
  m.hidden=false;m._res=res;m.onclick=function(e){var b=e.target.closest('[data-i]');if(!b||!m.contains(b))return;var v=btns[+b.dataset.i].v;if(typeof v==='function')v=v(m);if(v===undefined)return;closeModal(v)};})}
function closeModal(v){var m=$('#modal');if(m.hidden)return;m.hidden=true;m.innerHTML='';var r=m._res;m._res=null;if(r)r(v)}
function ask(msg,ok){return modal('<p>'+msg+'</p>',[{t:'取消',v:false},{t:ok||'確定',v:true,cls:'pri'}])}
function pickFiles(accept,multi){return new Promise(function(res){var i=document.createElement('input');i.type='file';i.accept=accept||'';i.multiple=!!multi;i.style.display='none';
  i.onchange=function(){var f=Array.prototype.slice.call(i.files||[]);i.remove();res(f)};document.body.appendChild(i);i.click()})}
function downloadBlob(blob,name){try{var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}catch(e){toast('下載被瀏覽器擋住','err')}}
function copyText(t){var done=function(){toast('已複製')};
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(done).catch(function(){fallCopy(t)});fallCopy(t);return Promise.resolve()}
function fallCopy(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('已複製')}catch(e){toast('無法自動複製，請手動選取','err')}a.remove()}

function idb(){if(DB)return Promise.resolve(DB);return new Promise(function(res,rej){try{var r=indexedDB.open('steelC_pdoc_files',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('b')};r.onsuccess=function(){DB=r.result;res(DB)};r.onerror=function(){rej(r.error||new Error('IndexedDB 無法開啟'))}}catch(e){rej(e)}})}
function tx(mode,fn){return idb().then(function(db){return new Promise(function(res,rej){try{var t=db.transaction('b',mode),st=t.objectStore('b'),out;var r=fn(st);
  if(r)r.onsuccess=function(){out=r.result};t.oncomplete=function(){res(out)};t.onerror=function(){rej(t.error)};t.onabort=function(){rej(t.error||new Error('儲存空間不足'))}}catch(e){rej(e)}})})}
function bPut(k,v){return tx('readwrite',function(st){return st.put(v,k)})}
function bGet(k){return tx('readonly',function(st){return st.get(k)})}
function bDel(k){if(!k)return Promise.resolve();return tx('readwrite',function(st){return st.delete(k)}).catch(function(){})}
function urlOf(key){if(!key)return Promise.resolve('');if(MEM.url[key])return Promise.resolve(MEM.url[key]);
  return bGet(key).then(function(r){if(!r||!r.blob)return'';var u=URL.createObjectURL(r.blob);MEM.url[key]=u;return u}).catch(function(){return''})}
function dropUrl(key){[key,key+'_t'].forEach(function(k){if(MEM.url[k]){URL.revokeObjectURL(MEM.url[k]);delete MEM.url[k]}})}
/* ---------- 照片處理（壓縮、縮圖、重複偵測） ---------- */
function isImg(f){return/^image\//i.test(f.type)||/\.(jpe?g|png|gif|bmp|webp|heic|heif)$/i.test(f.name||'')}
function canvasBlob(c,q){return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej(new Error('圖片轉檔失敗'))},'image/jpeg',q||0.82)})}
async function toJpeg(src,sw,sh,maxLong,q){var s=Math.min(1,maxLong/Math.max(sw,sh));if(sw*s*sh*s>MAXPX)s=Math.sqrt(MAXPX/(sw*sh));var w=Math.max(1,Math.round(sw*s)),h=Math.max(1,Math.round(sh*s));
  var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(src,0,0,w,h);var b=await canvasBlob(c,q);var r={blob:b,w:w,h:h};c.width=c.height=0;return r}
function loadImg(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),i=new Image();i.onload=function(){res({img:i,url:u})};
  i.onerror=function(){URL.revokeObjectURL(u);rej(new Error((/heic|heif/i.test((file.type||'')+(file.name||''))?'HEIC 格式':'這張圖片')+'無法讀取，請改用 JPG 或 PNG'))};i.src=u})}
async function sha256(buf){try{var h=await crypto.subtle.digest('SHA-256',buf);return Array.from(new Uint8Array(h)).map(function(b){return(b<16?'0':'')+b.toString(16)}).join('')}catch(e){return''}}
function dhashOf(img,w,h){try{var c=document.createElement('canvas');c.width=9;c.height=8;var g=c.getContext('2d');g.drawImage(img,0,0,w,h,0,0,9,8);var d=g.getImageData(0,0,9,8).data,bits='',out='';
  for(var y=0;y<8;y++)for(var x=0;x<8;x++){var i=(y*9+x)*4,j=i+4;bits+=(d[i]*3+d[i+1]*6+d[i+2])>(d[j]*3+d[j+1]*6+d[j+2])?'1':'0'}
  for(var k=0;k<64;k+=4)out+=parseInt(bits.slice(k,k+4),2).toString(16);return out}catch(e){return''}}
function hdist(a,b){if(!a||!b||a.length!==b.length)return 99;var n=0;for(var i=0;i<a.length;i++)n+=POP[parseInt(a[i],16)^parseInt(b[i],16)];return n}

/* ---------- Word（.docx）組合：不壓縮的 zip ---------- */
function crc32(u){if(!CRC_T){CRC_T=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC_T[n]=c>>>0}}
  var c2=0xFFFFFFFF;for(var i=0;i<u.length;i++)c2=CRC_T[(c2^u[i])&0xFF]^(c2>>>8);return(c2^0xFFFFFFFF)>>>0}
function u8(s){return new TextEncoder().encode(s)}
function zipStore(files,mime){var parts=[],central=[],off=0;
  files.forEach(function(f){var nm=u8(f.name),d=f.data,crc=crc32(d),h=new Uint8Array(30+nm.length),v=new DataView(h.buffer);
    v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(8,0,true);v.setUint16(10,0,true);v.setUint16(12,0x21,true);
    v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,nm.length,true);v.setUint16(28,0,true);h.set(nm,30);parts.push(h,d);
    var c=new Uint8Array(46+nm.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x0800,true);
    w.setUint16(10,0,true);w.setUint16(12,0,true);w.setUint16(14,0x21,true);w.setUint32(16,crc,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);
    w.setUint16(28,nm.length,true);w.setUint16(30,0,true);w.setUint16(32,0,true);w.setUint16(34,0,true);w.setUint16(36,0,true);w.setUint32(38,0,true);w.setUint32(42,off,true);c.set(nm,46);
    central.push(c);off+=h.length+d.length});
  var cs=0;central.forEach(function(c){cs+=c.length});var e=new Uint8Array(22),ev=new DataView(e.buffer);ev.setUint32(0,0x06054b50,true);
  ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,cs,true);ev.setUint32(16,off,true);
  return new Blob(parts.concat(central,[e]),{type:mime||'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function xe(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
var W_PAGE='<w:pgSz w:w="11906" w:h="16838"/>';
var SEC_FORM='<w:sectPr>'+W_PAGE+'<w:pgMar w:top="680" w:right="1000" w:bottom="454" w:left="1000" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
var SEC_PHOTO='<w:sectPr>'+W_PAGE+'<w:pgMar w:top="680" w:right="1304" w:bottom="340" w:left="1304" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
var IMG_M=284,SEC_IMG='<w:sectPr>'+W_PAGE+'<w:pgMar w:top="'+IMG_M+'" w:right="'+IMG_M+'" w:bottom="'+IMG_M+'" w:left="'+IMG_M+'" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
/* 段落：t 文字（可以是 [{t,b,u}] 多段），o:{sz 半點,al,b,pb 換頁,sp 段前,ind 縮排} */
function wR(t,o){o=o||{};var sz=o.sz||24;return'<w:r><w:rPr>'+(o.b?'<w:b/><w:bCs/>':'')+(o.u?'<w:u w:val="single"/>':'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+String(t==null?'':t).split('\u2011').map(xe).join('</w:t><w:noBreakHyphen/><w:t xml:space="preserve">')+'</w:t></w:r>'}
function wP(text,o){o=o||{};var runs=Array.isArray(text)?text.map(function(x){return wR(x.t,{sz:x.sz||o.sz,b:x.b,u:x.u})}).join(''):(text===''?'':wR(text,o));
  return'<w:p><w:pPr>'+(o.pb?'<w:pageBreakBefore/>':'')+'<w:spacing w:before="'+(o.sp||0)+'" w:after="0" w:line="'+(o.line||240)+'" w:lineRule="'+(o.exact?'exact':'auto')+'"/>'+(o.ind?'<w:ind w:left="'+o.ind+'"/>':'')+(o.al?'<w:jc w:val="'+o.al+'"/>':'')+(o.sect||'')+'</w:pPr>'+runs+'</w:p>'}
function wDrawing(rid,n,cxTw,cyTw){var cx=Math.round(cxTw*635),cy=Math.round(cyTw*635);
  return'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+n+'" name="Picture '+n+'"/>'+
  '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
  '<pic:pic><pic:nvPicPr><pic:cNvPr id="'+n+'" name="img'+n+'.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
  '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'}
function fitBox(w,h,BW,BH){if(!(w>0&&h>0)){w=4;h=3}return(w/h>BW/BH)?[BW,Math.round(BW*h/w)]:[Math.round(BH*w/h),BH]}
/* 表格：cols=[寬 twips…]；rows=[{h, exact, cells:[{w:跨幾欄, c:內容 XML, va, vm:'restart'|'cont', diag, nob}]}] */
var BORD=['top','left','bottom','right','insideH','insideV'].map(function(x){return'<w:'+x+' w:val="single" w:sz="8" w:space="0" w:color="000000"/>'}).join('');
function wTbl(cols,rows){var tw=cols.reduce(function(a,b){return a+b},0);
  var x='<w:tbl><w:tblPr><w:tblW w:w="'+tw+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+BORD+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cols.map(function(w){return'<w:gridCol w:w="'+w+'"/>'}).join('')+'</w:tblGrid>';
  rows.forEach(function(r){x+='<w:tr><w:trPr><w:cantSplit/>'+(r.h?'<w:trHeight w:val="'+r.h+'" w:hRule="'+(r.exact?'exact':'atLeast')+'"/>':'')+'</w:trPr>';var ci=0;
    r.cells.forEach(function(c){var span=c.w||1,w=0;for(var i=0;i<span;i++)w+=cols[ci+i]||0;ci+=span;
      x+='<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(span>1?'<w:gridSpan w:val="'+span+'"/>':'')+(c.vm==='restart'?'<w:vMerge w:val="restart"/>':c.vm==='cont'?'<w:vMerge/>':'')+
        (c.diag||c.nob?'<w:tcBorders>'+(c.diag?'<w:tr2bl w:val="single" w:sz="8" w:space="0" w:color="1F4E9A"/>':'')+(c.nob?'<w:top w:val="nil"/><w:bottom w:val="nil"/>':'')+'</w:tcBorders>':'')+
        '<w:vAlign w:val="'+(c.va||'center')+'"/></w:tcPr>'+(c.c||'<w:p/>')+'</w:tc>'});x+='</w:tr>'});
  return x+'</w:tbl>'}
function DocB(){this.media=[];this.mmap={};this.secs=[];this.n=0}
DocB.prototype.addMedia=function(key,data){if(this.mmap[key])return this.mmap[key];var i=this.media.length+1,rid='rIdM'+i;this.media.push({rid:rid,name:'image'+i+'.jpeg',data:data});this.mmap[key]=rid;return rid};
DocB.prototype.hasMedia=function(key){return!!this.mmap[key]};
DocB.prototype._sec=function(kind){var s=this.secs[this.secs.length-1];if(!s||s.kind!==kind){s={kind:kind,pages:[]};this.secs.push(s)}return s};
DocB.prototype.imgPage=function(rid,w,h){this._sec('img').pages.push({rid:rid,w:w,h:h})};
DocB.prototype.photoPage=function(pg){this._sec('photo').pages.push(pg)};
DocB.prototype.notePage=function(lines){this._sec('photo').pages.push({note:lines})};
DocB.prototype.formPage=function(xml){this._sec('form').pages.push({xml:xml})};
DocB.prototype.pageCount=function(){var n=0;this.secs.forEach(function(s){n+=s.pages.length});return n};
DocB.prototype._note=function(p,first){var b=wP('',{pb:!first})+'<w:p><w:pPr><w:spacing w:before="5200" w:after="400"/><w:jc w:val="center"/></w:pPr>'+wR(p.note[0],{sz:48,b:1})+'</w:p>';
  p.note.slice(1).forEach(function(t){b+=wP(t,{sz:28,al:'center'})});return b};
DocB.prototype._img=function(p,first,sect){this.n++;var box=fitBox(p.w,p.h,11906-2*IMG_M,16838-2*IMG_M-320);
  return'<w:p><w:pPr>'+(first?'':'<w:pageBreakBefore/>')+'<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>'+(sect||'')+'</w:pPr>'+wDrawing(p.rid,this.n,box[0],box[1])+'</w:p>'};
var WC1=6374,WC2=2914,RH=[454,1305,454,2268];
DocB.prototype._photo=function(pg,first){var self=this,b='';
  b+=wP('國家住宅及都市更新中心',{sz:32,al:'center',pb:!first})+wP('臺南市東區平實安居(二期)社會住宅新建統包工程',{sz:32,al:'center'})+wP(pg.title,{sz:32,al:'center'});
  b+='<w:tbl><w:tblPr><w:tblW w:w="'+(WC1+WC2)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(function(x){return'<w:'+x+' w:val="single" w:sz="6" w:space="0" w:color="000000"/>'}).join('')+
  '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="85" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr>'+
  '<w:tblGrid><w:gridCol w:w="'+WC1+'"/><w:gridCol w:w="'+WC2+'"/></w:tblGrid>';
  b+='<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="454" w:hRule="exact"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="'+(WC1+WC2)+'" w:type="dxa"/><w:gridSpan w:val="2"/><w:vAlign w:val="center"/></w:tcPr>'+wP(pg.head)+'</w:tc></w:tr>';
  for(var k=0;k<3;k++){var ph=pg.photos[k];
    for(var r=0;r<4;r++){b+='<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="'+RH[r]+'" w:hRule="exact"/></w:trPr>';
      if(r===0){var inner='';if(ph){self.n++;var bx=fitBox(ph.w,ph.h,6150,4300);inner=wDrawing(ph.rid,self.n,bx[0],bx[1])}
        b+='<w:tc><w:tcPr><w:tcW w:w="'+WC1+'" w:type="dxa"/><w:vMerge w:val="restart"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>'+inner+'</w:p></w:tc>'}
      else b+='<w:tc><w:tcPr><w:tcW w:w="'+WC1+'" w:type="dxa"/><w:vMerge/></w:tcPr><w:p/></w:tc>';
      var cell,va='center';
      if(r===0)cell=wP('日期：'+pg.date);
      else if(r===1){va='top';cell=wP('位置：')+pg.loc.map(function(t){return wP(t)}).join('')}
      else if(r===2)cell=wP('說明：');
      else{va='top';cell=((pg.descS&&pg.descS[k])||pg.desc).map(function(t){return wP(t,{sz:pg.dsz||22})}).join('')}
      b+='<w:tc><w:tcPr><w:tcW w:w="'+WC2+'" w:type="dxa"/><w:vAlign w:val="'+va+'"/></w:tcPr>'+cell+'</w:tc></w:tr>'}}
  return b+'</w:tbl>'};
DocB.prototype.build=function(){var self=this,body='';
  if(!self.secs.length)self.secs.push({kind:'photo',pages:[]});
  self.secs.forEach(function(s,si){var last=si===self.secs.length-1,sect=s.kind==='img'?SEC_IMG:s.kind==='form'?SEC_FORM:SEC_PHOTO;
    if(s.kind==='img'){s.pages.forEach(function(p,pi){body+=self._img(p,pi===0,(!last&&pi===s.pages.length-1)?sect:'')});if(last)body+=sect}
    else if(s.kind==='form'){s.pages.forEach(function(p,pi){body+=(pi>0?wP('',{pb:1,line:20}):'')+p.xml});
      body+='<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>'+(last?'':sect)+'</w:pPr></w:p>';if(last)body+=sect}
    else{s.pages.forEach(function(p,pi){body+=p.note?self._note(p,pi===0):self._photo(p,pi===0)});
      body+='<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>'+(last?'':sect)+'</w:pPr></w:p>';if(last)body+=sect}});
  var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"';
  var X='<'+'?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var doc=X+'<w:document '+NS+'><w:body>'+body+'</w:body></w:document>';
  var F='標楷體';
  var sty=X+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+F+'" w:hAnsi="'+F+'" w:eastAsia="'+F+'" w:cs="'+F+'"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-US" w:eastAsia="zh-TW"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:widowControl w:val="0"/></w:pPr></w:style>'+
    '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
  var ct=X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/></Types>';
  var CW='http://schemas.microsoft.com/office/word';
  var set=X+'<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="480"/><w:characterSpacingControl w:val="compressPunctuation"/><w:compat><w:spaceForUL/><w:balanceSingleByteDoubleByteWidth/><w:doNotLeaveBackslashAlone/><w:ulTrailSpace/><w:doNotExpandShiftReturn/><w:adjustLineHeightInTable/><w:useFELayout/>'+
    '<w:compatSetting w:name="compatibilityMode" w:uri="'+CW+'" w:val="15"/><w:compatSetting w:name="overrideTableStyleFontSizeAndJustification" w:uri="'+CW+'" w:val="1"/><w:compatSetting w:name="enableOpenTypeFeatures" w:uri="'+CW+'" w:val="1"/><w:compatSetting w:name="doNotFlipMirrorIndents" w:uri="'+CW+'" w:val="1"/><w:compatSetting w:name="differentiateMultirowTableHeaders" w:uri="'+CW+'" w:val="1"/></w:compat></w:settings>';
  var rels=X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  var drels=X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdSty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>'+
    self.media.map(function(m){return'<Relationship Id="'+m.rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+m.name+'"/>'}).join('')+'</Relationships>';
  var files=[{name:'[Content_Types].xml',data:u8(ct)},{name:'_rels/.rels',data:u8(rels)},{name:'word/document.xml',data:u8(doc)},{name:'word/styles.xml',data:u8(sty)},{name:'word/_rels/document.xml.rels',data:u8(drels)},{name:'word/settings.xml',data:u8(set)}];
  self.media.forEach(function(m){files.push({name:'word/media/'+m.name,data:m.data})});
  return zipStore(files)};
