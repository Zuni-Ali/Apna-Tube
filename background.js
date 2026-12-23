// Zuni Focus background — only YouTube tabs touched, no redirects.
const api = globalThis.chrome;
async function scanYouTubeTabs(){
  try{
    const {enabled=true}=await api.storage.local.get({enabled:true});
    try{await api.action.setBadgeText({text:enabled?"ON":""});await api.action.setBadgeBackgroundColor({color:"#7c3aed"});}catch(e){}
    if(!enabled)return;
    const tabs=await api.tabs.query({url:["*://*.youtube.com/*","*://youtu.be/*"]});
    for(const t of tabs){try{await api.tabs.sendMessage(t.id,{type:"applyFocus"});}catch(e){}}
  }catch(e){}
}

async function injectOpenYouTubeTabs(){
  try{
    const {enabled=true}=await api.storage.local.get({enabled:true});
    if(!enabled||!api.scripting) return;
    const tabs=await api.tabs.query({url:["*://*.youtube.com/*"]});
    for(const tab of tabs){
      try{await api.scripting.executeScript({target:{tabId:tab.id},files:["content.js"]});}catch(e){}
    }
  }catch(e){}
}

const APNA_URL="https://www.youtube.com/@ApnaCollegeOfficial";
async function guardTab(tabId,url){
  try{
    if(!url) return;
    const {enabled=true}=await api.storage.local.get({enabled:true});
    if(!enabled) return;
    const u=new URL(url);
    if(u.hostname==="music.youtube.com"){await api.tabs.update(tabId,{url:APNA_URL});return;}
    if(!/(^|\.)youtube\.com$/.test(u.hostname)&&u.hostname!=="youtu.be") return;
    const p=u.pathname.toLowerCase();
    const allowed=p.startsWith("/@apnacollegeofficial")||p.includes("/channel/ucbwmmxybnva6p_5vmxjzwqa")||p==="/results"||p==="/watch"||p.startsWith("/shorts/")||p==="/playlist"||u.hostname==="youtu.be";
    if(!allowed) await api.tabs.update(tabId,{url:APNA_URL});
  }catch(e){}
}
api.tabs.onUpdated.addListener((tabId,info,tab)=>{if(info.url)guardTab(tabId,info.url);});
async function checkUpdate(){
  try{
    const r=await fetch("https://raw.githubusercontent.com/Zuni-Ali/Apna-Tube/main/version.json?t="+Date.now(),{cache:"no-store"});
    const d=await r.json();
    if(d.version&&d.version!==api.runtime.getManifest().version){
      const prev=await api.storage.local.get({autoDownloaded:""});
      await api.storage.local.set({updateAvailable:d.version,updateDownload:d.download});
      try{await api.action.setBadgeText({text:"NEW"});}catch(e){}
      // Auto-download full update once per version
      if(d.download&&prev.autoDownloaded!==d.version&&api.downloads){
        try{await api.downloads.download({url:d.download,filename:"Apna-Tube-v"+d.version+".zip"});await api.storage.local.set({autoDownloaded:d.version});}catch(e){}
      }
    }
  }catch(e){}
}
api.runtime.onInstalled.addListener(async(details)=>{if(details.reason==="install")await api.storage.local.set({enabled:true});try{await api.alarms.create("zuni-update",{periodInMinutes:1440});}catch(e){}scanYouTubeTabs();injectOpenYouTubeTabs();checkUpdate();});
api.runtime.onStartup?.addListener(()=>{scanYouTubeTabs();injectOpenYouTubeTabs();checkUpdate();});
api.storage.onChanged.addListener((c,a)=>{scanYouTubeTabs();if(c.enabled?.newValue===true)injectOpenYouTubeTabs();});
try{api.alarms.onAlarm.addListener(a=>{if(a.name==="zuni-update")checkUpdate();});}catch(e){}
api.runtime.onMessage.addListener(m=>{if(m.type==="openChannel")api.tabs.create({url:"https://www.youtube.com/@ApnaCollegeOfficial"});if(m.type==="checkUpdate")checkUpdate();});
// Daily debug: summarize collected errors, badge if any.
async function dailyDebug(){
  try{
    const d=await api.storage.local.get({autoReport:true,errorLog:[]});
    const log=d.errorLog||[];
    const today=log.filter(e=>Date.now()-new Date(e.at)<86400000);
    await api.storage.local.set({lastDebug:{at:new Date().toISOString(),total:log.length,last24h:today.length,
      kinds:today.reduce((a,e)=>(a[e.kind]=(a[e.kind]||0)+1,a),{})}});
    if(d.autoReport&&today.length){try{await api.action.setBadgeText({text:String(today.length)});}catch(e){}}
  }catch(e){}
}
try{api.alarms.create("zuni-daily-debug",{periodInMinutes:1440});}catch(e){}
try{api.alarms.onAlarm.addListener(a=>{if(a.name==="zuni-daily-debug")dailyDebug();});}catch(e){}
self.addEventListener?.("error",e=>{try{api.storage.local.get({errorLog:[]}).then(d=>{const l=d.errorLog||[];l.push({at:new Date().toISOString(),kind:"background",msg:String(e.message||"").slice(0,500)});api.storage.local.set({errorLog:l.slice(-200)});});}catch(err){}});

api.tabs.onUpdated.addListener((tabId,info,tab)=>{if(info.status==="complete")injectOpenYouTubeTabs();});
try{api.alarms.create("apna-reinject",{periodInMinutes:1});}catch(e){}
api.alarms.onAlarm.addListener(a=>{if(a.name==="apna-reinject")injectOpenYouTubeTabs();});
