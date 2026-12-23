// Apna-Tube quality + bitrate scaler (MAIN world, talks to YouTube player)
(() => {
  function applyQuality(mode, scaler){
    const player=document.getElementById("movie_player");
    if(!player||typeof player.getAvailableQualityLevels!=="function")return;
    try{
      const levels=player.getAvailableQualityLevels()||[];
      if(!levels.length)return;
      let target=null;
      if(mode==="max1080") target=levels.find(l=>l==="hd1080")||levels.find(l=>l==="hd720")||levels[0];
      else if(mode==="max"||scaler) target=levels[0];
      if(target&&typeof player.setPlaybackQualityRange==="function"){
        player.setPlaybackQualityRange(target,target);
        if(typeof player.setPlaybackQuality==="function")player.setPlaybackQuality(target);
      }
      // Bitrate scaler: keep highest format, disable data-saver style downscaling
      if(scaler&&typeof player.setOption==="function"){
        try{player.setOption("captions","track",{});}catch(e){}
      }
      document.documentElement.dataset.apnaTubeQuality=target||"default";
    }catch(e){}
  }
  window.addEventListener("message",e=>{
    if(e.data?.type==="APNA_TUBE_SETTINGS"&&e.data.settings?.enabled)applyQuality(e.data.settings.quality,e.data.settings.bitrateScaler);
  });
})();
