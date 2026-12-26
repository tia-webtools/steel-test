/* 測試版：假資料、設定存在這台裝置的瀏覽器 */
const BACK={name:'測試版',hint:'（測試版密碼：5678）',about:'測試版的資料是假的；設定只存在這台裝置。',
  tok:()=>sessionStorage.getItem(KEY+'_in')==='1',
  login:async pw=>{if(pw!=='5678')throw Error('密碼不對');sessionStorage.setItem(KEY+'_in','1')},
  logout(){sessionStorage.removeItem(KEY+'_in')},
  data:async()=>{const d=makeFake(today());let cfg=null;try{cfg=JSON.parse(localStorage.getItem(KEY))}catch(e){}return Object.assign(d,{cfg})},
  saveCfg:async c=>{localStorage.setItem(KEY,JSON.stringify(c))}};
