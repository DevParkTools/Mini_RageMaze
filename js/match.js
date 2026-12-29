const Match = (() => {
const proto = Storage.prototype;
const baseSet = proto.setItem, baseRemove = proto.removeItem;
let locked = false, frozen = false, box = null, multi = null;
proto.setItem = function (k, v) { if (!locked) baseSet.call(this, k, v); };
proto.removeItem = function (k) { if (!locked) baseRemove.call(this, k); };
const closeAsk = () => { if (box) box.remove(); box = null; };
const waiting = () => {
  const host = document.getElementById('dp-multi');
  return !!(host && host.shadowRoot.querySelector('.wrap'));
};
const button = (text, main, fn) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.className = main ? 'mx-b mx-main' : 'mx-b';
  b.onclick = fn;
  return b;
};
const askQuit = () => {
  if (!multi || !multi.match || document.hidden || !document.hasFocus()) return;
  if (box) return closeAsk();
  box = document.createElement('div');
  box.className = 'mx-ask';
  const text = document.createElement('p');
  text.textContent = '대전은 멈추지 않습니다. 나가면 집니다.';
  box.append(text, button('계속하기', true, closeAsk), button('대전 나가기', false, () => { closeAsk(); multi.leave(); }));
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) box.addEventListener(type, e => e.stopPropagation());
  document.body.appendChild(box);
};
const setup = (options, play) => {
  multi = DPMulti.setup(Object.assign({}, options, {
    onPrepare: m => { closeAsk(); locked = true; frozen = true; play.prepare(m); },
    onStart: m => { frozen = false; if (play.start) play.start(m); },
    getScore: m => play.score(m),
    onAttack: (n, kind, m) => { if (play.attacked) play.attacked(n, m); },
    onData: (d, m) => { if (play.data) play.data(d, m); },
    onEnd: (r, m) => { closeAsk(); frozen = true; if (play.end) play.end(r, m); },
    onExit: () => setTimeout(() => { if (!waiting()) location.reload(); }, 0),
    onClose: () => { if (locked) location.reload(); }
  }));
  if (options.hudLand) {
    const land = document.createElement('style');
    land.textContent = '@media (orientation:landscape){.hud{' + options.hudLand.replace(/;|$/g, '!important;') + '}}';
    document.getElementById('dp-multi').shadowRoot.appendChild(land);
  }
  return multi;
};
const style = document.createElement('style');
style.textContent = '.mx-ask{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147482000;width:min(300px,86vw);padding:18px;border-radius:18px;background:#1b1b24;color:#fff;border:2px solid #fff;display:flex;flex-direction:column;gap:10px;text-align:center;font-weight:700;word-break:keep-all;pointer-events:auto}.mx-ask p{margin:0;font-size:15px;line-height:1.5}.mx-b{min-height:46px;border-radius:12px;border:2px solid #fff;background:transparent;color:#fff;font:inherit;font-size:16px;font-weight:800;touch-action:manipulation}.mx-main{background:#ffd23f;color:#111;border-color:#ffd23f}';
document.head.appendChild(style);
addEventListener('keydown', e => {
  if (!multi || !waiting() || e.composedPath()[0] instanceof HTMLInputElement) return;
  if (e.target.id !== 'dp-multi') e.stopImmediatePropagation();
}, true);
return {
  setup, askQuit, closeAsk,
  open: () => setTimeout(() => multi.open(), 0),
  get frozen() { return frozen; },
  get playing() { return !!(multi && multi.match); },
  get live() { return !!(multi && multi.match && multi.match.live); }
};
})();
