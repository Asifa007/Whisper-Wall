// frontend/src/wsClient.js
let ws, handlers={}, retryDelay=2000;
export function connectWS(h) { handlers=h; _connect(); }
function _connect() {
  const proto = location.protocol==='https:'?'wss:':'ws:';
  try { ws=new WebSocket(`${proto}//${location.host}`); } catch { return _retry(); }
  ws.onopen  = () => { retryDelay=2000; _dot(true); };
  ws.onclose = () => { _dot(false); _retry(); };
  ws.onerror = () => {};
  ws.onmessage = e => {
    try {
      const m=JSON.parse(e.data);
      if      (m.type==='NEW_NOTE')      handlers.onNote?.(m.data);
      else if (m.type==='REACTION')      handlers.onReact?.(m.data);
      else if (m.type==='SHOOTING_STAR') handlers.onShoot?.(m.data);
      else if (m.type==='EXPIRED_PURGE') handlers.onPurge?.(m.count);
    } catch {}
  };
}
function _retry() { setTimeout(()=>{ retryDelay=Math.min(retryDelay*1.5,30000); _connect(); }, retryDelay); }
function _dot(on) {
  const d=document.getElementById('ws-dot');
  if(d){ d.classList.toggle('on',on); d.title=on?'Live':'Reconnecting…'; }
}
