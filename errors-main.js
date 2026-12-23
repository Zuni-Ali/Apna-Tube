window.addEventListener("error",e=>{try{window.postMessage({__zuniError:{kind:"error",msg:e.message,stack:e.error?.stack||""}},"*");}catch(err){}});
window.addEventListener("unhandledrejection",e=>{try{window.postMessage({__zuniError:{kind:"rejection",msg:e.reason?.message||String(e.reason),stack:e.reason?.stack||""}},"*");}catch(err){}});
