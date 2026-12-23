// Apna-Tube by Zuni v8 — EXTREME: only Apna College on YouTube, everything else blocked.
(() => {
  if(window.__apnaTubeLoaded) return; window.__apnaTubeLoaded=true;
  const CHANNEL_URL="https://www.youtube.com/@ApnaCollegeOfficial";
  const HANDLE="@apnacollegeofficial", CHANNEL_ID="ucbwmmxybnva6p_5vmxjzwqa";
  const DEFAULTS={enabled:true,openChannel:true,feed:true,closeSidepanel:true,hideAds:true,hideShorts:true,hideComments:true,focusWatch:true,verticalExtend:false,bitrateScaler:false,autoReport:true,quality:"default"};
  let S={...DEFAULTS}, observer=null, timer=null, sidepanelDoneFor="", verifiedFor="";
  const path=()=>location.pathname.toLowerCase();
  const onApnaChannel=()=>path().startsWith("/@apnacollegeofficial")||path().includes("/channel/"+CHANNEL_ID);
  const isApnaHref=h=>{h=(h||"").toLowerCase();return h.includes(HANDLE)||h.includes(CHANNEL_ID);};
  const isApnaText=t=>(t||"").toLowerCase().includes("apna college");
  function hide(el){if(el.dataset.apnaTubeHidden!=="1"){el.dataset.apnaTubeHidden="1";el.style.setProperty("display","none","important");}}
  function show(el){if(el.dataset.apnaTubeHidden==="1"){delete el.dataset.apnaTubeHidden;el.style.removeProperty("display");}}
  function blockPage(){
    document.querySelectorAll("video").forEach(v=>{try{v.pause();v.muted=true;v.removeAttribute("src");}catch(e){}});
    if(!document.getElementById("apna-tube-block")){
      const d=document.createElement("div");d.id="apna-tube-block";
      d.textContent="Blocked by Apna-Tube — only Apna College is allowed.";
      d.style.cssText="position:fixed;inset:0;z-index:2147483647;background:#0f0f0f;color:#fff;display:flex;align-items:center;justify-content:center;font:600 20px system-ui;text-align:center;padding:24px";
      (document.body||document.documentElement).appendChild(d);
    }
  }
  function unblock(){document.getElementById("apna-tube-block")?.remove();}
  function goApna(){ if(!onApnaChannel()) location.replace(CHANNEL_URL); }
  // Owner detection for watch/shorts/playlist: meta, owner renderer, channel links in primary info
  function ownerState(){
    const meta=document.querySelector('meta[itemprop="channelId"]')?.content||"";
    if(meta) return meta.toLowerCase()===CHANNEL_ID?"apna":"other";
    const scopes=document.querySelectorAll("ytd-video-owner-renderer,#owner,ytd-reel-player-overlay-renderer[is-active],ytd-playlist-header-renderer");
    for(const sc of scopes){
      for(const a of sc.querySelectorAll('a[href*="/@"],a[href*="/channel/"]')){
        if(isApnaHref(a.getAttribute("href"))||isApnaText(a.textContent)) return "apna";
        return "other";
      }
      if(isApnaText(sc.textContent)) return "apna";
    }
    return "unknown";
  }
  function enforceRoute(){
    if(!S.enabled) return true;
    const p=path();
    if(onApnaChannel()){unblock();verifiedFor=location.href;return true;}
    if(p==="/"||p===""){blockPage();goApna();return false;}
    if(p==="/results"){unblock();return true;} // results filtered Apna-only below
    if(p==="/watch"||p.startsWith("/shorts/")||p==="/playlist"||p==="/live"||p.startsWith("/clip/")){
      const st=ownerState();
      if(st==="apna"){unblock();verifiedFor=location.href;return true;}
      blockPage(); // paused + covered until verified Apna; known-other redirected
      if(st==="other") goApna();
      return false;
    }
    // subscriptions, trending, history, library, other channels, gaming, music, community, etc.
    blockPage(); goApna(); return false;
  }
  const ITEMS="ytd-rich-item-renderer,ytd-video-renderer,ytd-compact-video-renderer,ytd-grid-video-renderer,ytd-playlist-video-renderer,ytd-channel-renderer,ytd-radio-renderer,ytd-playlist-renderer,yt-lockup-view-model,ytd-reel-item-renderer,ytd-rich-grid-media,ytd-rich-grid-slim-media,ytd-notification-renderer";
  function itemIsApna(el){
    for(const a of el.querySelectorAll('a[href*="/@"],a[href*="/channel/"],a[href*="/c/"],a[href*="/user/"]'))
      if(isApnaHref(a.getAttribute("href"))||isApnaText(a.textContent)) return true;
    for(const n of el.querySelectorAll('#channel-name,ytd-channel-name,.ytd-channel-name'))
      if(isApnaText(n.textContent)) return true;
    return false;
  }
  function strictStyle(){
    if(document.getElementById("apna-tube-strict"))return;
    const st=document.createElement("style");st.id="apna-tube-strict";
    st.textContent="ytd-continuation-item-renderer,tp-yt-paper-spinner,ytd-ghost-grid-renderer,ytd-reel-shelf-renderer,grid-shelf-view-model,ytm-shorts-lockup-view-model,.shortsLockupViewModelHost,ytd-rich-grid-slim-media,ytd-video-renderer,ytd-rich-item-renderer,ytd-compact-video-renderer,ytd-grid-video-renderer,yt-lockup-view-model,ytd-reel-item-renderer,ytd-channel-renderer,ytd-playlist-renderer,ytd-radio-renderer{display:none!important}[data-apna-allowed='1']{display:block!important}";
    document.documentElement.appendChild(st);
  }
  function filterItems(){
    strictStyle();
    if(onApnaChannel()){document.querySelectorAll(ITEMS).forEach(el=>el.dataset.apnaAllowed="1");document.querySelectorAll("[data-apna-tube-hidden]").forEach(show);
      document.querySelectorAll("ytd-comments,#comments,ytd-mini-guide-renderer,tp-yt-app-drawer#guide,#guide,ytd-notification-topbar-button-renderer,.ytp-ce-element,.ytp-endscreen-content").forEach(hide);return;}
    document.querySelectorAll("ytd-ad-slot-renderer,ytd-promoted-sparkles-web-renderer,ytd-display-ad-renderer,ytd-in-feed-ad-layout-renderer,.ytp-endscreen-content,.ytp-ce-element,ytm-promoted-sparkles-web-renderer").forEach(hide);
    document.querySelectorAll(ITEMS).forEach(el=>{
      if(el.tagName==="YT-LOCKUP-VIEW-MODEL"&&el.closest("ytd-rich-item-renderer,ytd-video-renderer,ytd-compact-video-renderer"))return;
      if(itemIsApna(el)){el.dataset.apnaAllowed="1";show(el);}else{delete el.dataset.apnaAllowed;hide(el);} // unknown = hidden, no leak
    });
    // End page when videos end: no infinite scroll, no blank scrolling
    document.querySelectorAll("ytd-continuation-item-renderer,tp-yt-paper-spinner").forEach(el=>el.remove());
    document.querySelectorAll("ytd-item-section-renderer").forEach(sec=>{
      const items=[...sec.querySelectorAll(ITEMS)];
      if(items.length&&items.every(i=>i.dataset.apnaAllowed!=="1")) hide(sec);
    });
    // Shorts removed completely, cannot filter reliably
    document.querySelectorAll("ytd-reel-shelf-renderer,grid-shelf-view-model,ytm-shorts-lockup-view-model").forEach(hide);
    document.querySelectorAll("ytd-rich-shelf-renderer,ytd-shelf-renderer,ytd-reel-shelf-renderer").forEach(shelf=>{
      const items=[...shelf.querySelectorAll(ITEMS)];
      items.some(i=>i.dataset.apnaTubeHidden!=="1")?show(shelf):hide(shelf);
    });
    document.querySelectorAll("ytd-guide-entry-renderer,yt-chip-cloud-chip-renderer").forEach(el=>{
      const a=el.querySelector("a[href]"),href=a?a.getAttribute("href"):"";
      if(el.tagName==="YT-CHIP-CLOUD-CHIP-RENDERER"){hide(el);return;}
      (isApnaHref(href)||isApnaText(el.textContent))?show(el):hide(el);
    });
    // Search bar only, no dropdown ever
    if(!document.getElementById("apna-tube-no-dropdown")){
      const st=document.createElement("style");st.id="apna-tube-no-dropdown";
      st.textContent=".ytSearchboxComponentSuggestionsContainer,ytd-searchbox .sbsb_a,.sbdd_b{display:none!important}";
      document.documentElement.appendChild(st);
    }
    document.querySelectorAll(".ytSearchboxComponentSuggestionsContainer").forEach(hide);
    document.querySelectorAll("ytd-comments,#comments,ytd-mini-guide-renderer,tp-yt-app-drawer#guide,#guide,ytd-notification-topbar-button-renderer,ytd-topbar-menu-button-renderer,.ytp-ce-element,.ytp-endscreen-content,ytd-merch-shelf-renderer,ytd-ticket-shelf-renderer").forEach(hide);
    if(path()==="/watch")document.querySelectorAll("#secondary,#related").forEach(hide);
  }
  // Click interception: no sneaking out through description/comment/end-screen links
  document.addEventListener("click",e=>{
    if(!S.enabled) return;
    const a=e.target.closest?.("a[href]"); if(!a) return;
    let u; try{u=new URL(a.href,location.href);}catch(err){return;}
    if(!/(^|\.)youtube\.com$/.test(u.hostname)&&u.hostname!=="youtu.be") return;
    const p=u.pathname.toLowerCase();
    if(p.startsWith("/@apnacollegeofficial")||p.includes("/channel/"+CHANNEL_ID)) return;
    if(p==="/watch"||p.startsWith("/shorts/")) return; // verified on arrival, blocked if not Apna
    e.preventDefault();e.stopPropagation();goApna();
  },true);
  function closeSidepanel(){
    if(!S.enabled||!S.closeSidepanel||sidepanelDoneFor===location.pathname) return;
    const drawer=document.querySelector("tp-yt-app-drawer#guide,#guide");
    const btn=document.querySelector("#guide-button button,yt-icon-button#guide-button,#guide-button");
    if(btn&&drawer&&(drawer.hasAttribute("opened")||drawer.offsetWidth>100)){btn.click();sidepanelDoneFor=location.pathname;}
  }
  function vertical(){
    const on=S.enabled&&S.verticalExtend;let st=document.getElementById("apna-tube-vertical");
    if(on&&!st){st=document.createElement("style");st.id="apna-tube-vertical";st.textContent="#movie_player,.html5-video-player{width:100vw!important;height:calc(100vh - 56px)!important;background:#000!important}.html5-main-video{width:100%!important;height:100%!important;object-fit:contain!important}";document.documentElement.appendChild(st);}
    else if(!on&&st)st.remove();
  }
  function apply(){
    if(!S.enabled){unblock();document.querySelectorAll("[data-apna-tube-hidden]").forEach(show);}
    else if(enforceRoute()&&S.feed) filterItems();
    closeSidepanel();vertical();
    window.postMessage({type:"APNA_TUBE_SETTINGS",settings:S},"*");
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(apply,80);}
  async function init(){
    try{const stored=await chrome.storage.local.get({enabled:true});S={...DEFAULTS,enabled:stored.enabled!==false};}catch(e){}
    if(!observer){observer=new MutationObserver(schedule);observer.observe(document.body||document.documentElement,{childList:true,subtree:true});}
    apply();
    document.addEventListener("yt-navigate-finish",()=>{sidepanelDoneFor="";verifiedFor="";schedule();});
    window.addEventListener("resize",schedule);
    setInterval(apply,500); // watchdog: SPA, tamper, late-loaded owner
  }
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local")return;let turnedOn=false;
    if(changes.enabled){if(changes.enabled.newValue===true&&changes.enabled.oldValue!==true)turnedOn=true;S.enabled=changes.enabled.newValue;}
    if(turnedOn&&S.enabled){location.href=CHANNEL_URL;return;}
    apply();
  });
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
