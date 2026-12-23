const api=globalThis.chrome;
const panel=document.getElementById("panel");
const FEATURES=[["enabled","Main Extension"]];
const DEFAULTS={enabled:true,openChannel:true,feed:true,closeSidepanel:true,hideAds:true,hideShorts:false,hideComments:false,focusWatch:false,verticalExtend:false,bitrateScaler:false,autoReport:true,quality:"default",errorLog:[]};
async function render(){
  const d=await api.storage.local.get(DEFAULTS);
  panel.innerHTML="";
  for(const [key,label] of FEATURES){
    }
  document.getElementById("ver").textContent="Apna-Tube v"+api.runtime.getManifest().version+" · errors: "+(d.errorLog||[]).length;
  document.getElementById("update").disabled=!d.enabled;
  document.getElementById("report").disabled=!d.enabled;
}
document.getElementById("update").onclick=async(e)=>{
  e.target.textContent="Checking...";
  try{
    const r=await fetch("https://raw.githubusercontent.com/Zuni-Ali/Apna-Tube/main/version.json?t="+Date.now(),{cache:"no-store"});
    const d=await r.json();
    if(d.version!==api.runtime.getManifest().version){e.target.textContent="Update "+d.version+" — Download";e.target.onclick=()=>api.tabs.create({url:d.download});}
    else e.target.textContent="Up to date ✓ v"+d.version;
  }catch(err){e.target.textContent="Update check failed (private repo)";}
};
document.getElementById("report").onclick=async()=>{
  const d=await api.storage.local.get({errorLog:[],lastDebug:null});
  const blob=new Blob([JSON.stringify({app:"Apna-Tube",by:"Zuni",version:api.runtime.getManifest().version,generated:new Date().toISOString(),lastDebug:d.lastDebug,errors:d.errorLog},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="apna-tube-error-report.json";a.click();
};
render();

// auto-check on open
document.getElementById("update").click();
