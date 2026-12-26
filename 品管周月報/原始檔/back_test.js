/* 測試版：假資料、設定存在這台裝置的瀏覽器 */
const BACK={name:'測試版',hint:'（測試版密碼：5678）',ahint:'（測試版設定密碼：1234）',about:'測試版的資料是假的；設定只存在這台裝置。',
  tok:()=>sessionStorage.getItem(KEY+'_in')==='1',
  login:async pw=>{if(pw!=='5678')throw Error('密碼不對');sessionStorage.setItem(KEY+'_in','1')},
  logout(){sessionStorage.removeItem(KEY+'_in')},
  data:async()=>{const d=makeFake(today());let cfg=null;try{cfg=JSON.parse(localStorage.getItem(KEY))}catch(e){}return Object.assign(d,{cfg})},
  /* 設定密碼（測試版 1234）：和正式版一樣，解鎖只記在這個分頁、8 小時後失效 */
  admOk:()=>+(sessionStorage.getItem(KEY+'_adm')||0)>Date.now(),
  adm:async apw=>{if(apw!=='1234')throw Error('設定密碼不對');sessionStorage.setItem(KEY+'_adm',String(Date.now()+8*36e5))},
  admOut(){sessionStorage.removeItem(KEY+'_adm')},
  setPw:async()=>{throw Error('測試版的密碼是固定的，不能改（正式版才能改）')},
  saveCfg:async c=>{if(!BACK.admOk())throw Object.assign(Error('請先在「設定」頁輸入設定密碼'),{code:'adm'});localStorage.setItem(KEY,JSON.stringify(c))}};
