/* 正式版：資料由 Google Apps Script 讀試算表；密碼和設定存在 Google，不在這台裝置 */
const call=(op,o)=>new Promise((ok,no)=>google.script.run.withSuccessHandler(r=>r&&r.err?no(Object.assign(Error(r.err),{code:r.code})):ok(r)).withFailureHandler(e=>no(Error('連不上伺服器，請稍後再試（'+(e&&e.message||e)+'）'))).api(JSON.stringify(Object.assign({op,tok:(()=>{try{return localStorage.getItem(KEY+'_tok')||''}catch(e){return''}})()},o||{}))));
const BACK={name:'',hint:'',about:'資料讀自自主檢查統計表和送審管制總表（只讀）；設定存在 Google，大家共用。',
  tok:()=>{try{return!!localStorage.getItem(KEY+'_tok')}catch(e){return false}},
  login:async pw=>{const r=await call('login',{pw});try{localStorage.setItem(KEY+'_tok',r.tok)}catch(e){throw Error('這個瀏覽器不能記住登入，請換一個瀏覽器')}},
  logout(){try{localStorage.removeItem(KEY+'_tok')}catch(e){}},
  data:()=>call('data'),saveCfg:c=>call('cfg',{cfg:c}),saveLogo:d=>call('logo',{logo:d}),doSetup:o=>call('setup',o)};
