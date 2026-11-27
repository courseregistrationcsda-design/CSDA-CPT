/* Apple-inspired adaptive interface layer. Preserves CSDA semantic colors and approved card/editor motion constraints. */
(function(){
  if(document.getElementById('appleInterfaceStyles'))return;
  var s=document.createElement('style');s.id='appleInterfaceStyles';s.textContent=`
:root{
 --ios-space-1:4px;--ios-space-2:8px;--ios-space-3:12px;--ios-space-4:16px;--ios-space-5:20px;--ios-space-6:24px;--ios-space-8:32px;
 --ios-radius-control:10px;--ios-radius-card:16px;--ios-radius-sheet:24px;--ios-radius-pill:999px;
 --ios-control-h:44px;--ios-large-title:clamp(28px,4vw,34px);--ios-title:22px;--ios-headline:17px;--ios-body:15px;--ios-caption:12px;
 --ios-spring:cubic-bezier(.2,.85,.25,1);--ios-fast:140ms;--ios-standard:260ms;--ios-slow:420ms;
 --material-thin:color-mix(in srgb,var(--card) 78%,transparent);--material-regular:color-mix(in srgb,var(--card) 88%,transparent);--material-thick:color-mix(in srgb,var(--card) 96%,transparent);
 --ios-separator:color-mix(in srgb,var(--txt) 14%,transparent);--ios-elevation:0 1px 2px rgba(15,23,42,.06),0 14px 38px rgba(15,23,42,.12);
}
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;font-variant-numeric:tabular-nums}
button,.btn,input,select,textarea{-webkit-user-select:none;touch-action:manipulation}
.btn,.adminside button,.tabs button,.atabs button,.enav button,.ck,.pclearn,.pbx,.mx{min-height:var(--ios-control-h);min-width:44px}
.finp{min-height:var(--ios-control-h);border-radius:var(--ios-radius-control);font-size:var(--ios-body);background:var(--material-thick);border-color:var(--ios-separator)}
textarea.finp{min-height:88px;resize:vertical}.flab{font-size:var(--ios-caption);letter-spacing:.01em;line-height:1.35}.sc{line-height:1.45}
.btn{border-radius:var(--ios-radius-control);padding:10px 16px;font-weight:700;transition:transform var(--ios-fast) var(--ios-spring),filter var(--ios-fast) linear,background-color var(--ios-standard) ease,box-shadow var(--ios-standard) ease}
.btn:not(:disabled):hover{filter:brightness(1.025)}
.btn.ios-pressed,.adminside button.ios-pressed,.tabs button.ios-pressed,.atabs button.ios-pressed,.ck.ios-pressed{transform:scale(.975);filter:brightness(.96);transition-duration:55ms}
.modal,.lifedetailback{backdrop-filter:saturate(145%) blur(18px);-webkit-backdrop-filter:saturate(145%) blur(18px)}
.modalbox,.lifedetail,.launch-card{border-radius:var(--ios-radius-sheet);background:var(--material-thick);border:1px solid var(--ios-separator);box-shadow:0 24px 80px rgba(15,23,42,.24)}
.mh,.lifedetailh{background:var(--material-regular);backdrop-filter:saturate(150%) blur(22px);-webkit-backdrop-filter:saturate(150%) blur(22px);border-bottom:1px solid var(--ios-separator)}
.ms,.analytics-panel,.workcard,.reccard,.note,.alert,.okbox{border-radius:var(--ios-radius-card);border-color:var(--ios-separator)}
.tabs,.atabs{padding:3px;gap:3px;border-radius:12px;background:color-mix(in srgb,var(--bg3) 84%,transparent);border:1px solid var(--ios-separator)}
.tabs button,.atabs button{border-radius:9px;transition:background-color var(--ios-standard) ease,color var(--ios-standard) ease,box-shadow var(--ios-standard) ease}
.tabs button.on,.atabs button.on{box-shadow:0 1px 3px rgba(15,23,42,.14)}
.msh{font-size:11px;letter-spacing:.11em;line-height:1.4}.premium-hero h2,.mh .mt{letter-spacing:-.025em}.premium-hero h2{font-size:var(--ios-large-title)}
.adminside{background:var(--material-thin);backdrop-filter:saturate(140%) blur(18px);-webkit-backdrop-filter:saturate(140%) blur(18px);border-radius:var(--ios-radius-card);padding:8px}
.adminside button{transition:background-color var(--ios-fast) ease,color var(--ios-fast) ease,transform var(--ios-fast) var(--ios-spring)}
.ios-sheet-handle{display:none;width:36px;height:5px;margin:8px auto;border-radius:var(--ios-radius-pill);background:color-mix(in srgb,var(--txt) 24%,transparent)}
.premium-loading,.lifeempty,.premium-empty{min-height:132px;border-radius:var(--ios-radius-card)}
.alert[role="alert"],.toast.err{border-color:color-mix(in srgb,var(--rd) 40%,transparent)}
:focus-visible{outline:3px solid color-mix(in srgb,var(--primary-brand) 76%,white);outline-offset:3px}
@media(max-width:720px){.modalbox,.lifedetail{border-radius:var(--ios-radius-sheet) var(--ios-radius-sheet) 0 0}.modal.on{align-items:end}.ios-sheet-handle{display:block}.mh{padding-top:4px}.adminside{border-radius:14px}.btn,.finp,.tabs button,.atabs button{min-height:44px}}
@media(prefers-reduced-transparency:reduce){.modal,.lifedetailback,.mh,.lifedetailh,.adminside{backdrop-filter:none;-webkit-backdrop-filter:none}.modalbox,.lifedetail,.mh,.lifedetailh,.adminside{background:var(--card)}}
@media(prefers-reduced-motion:reduce){.btn,.adminside button,.tabs button,.atabs button,.ck{transition:none!important}.ios-pressed{transform:none!important}}
/* Course cards and Course Editor intentionally retain their approved non-spring geometry and opacity-only entry. */
.pc,.pc *,.courseeditorback,.courseeditorback *{--ios-spring:linear}
`;
  document.head.appendChild(s);
  function pressTarget(node){return node&&node.closest&&node.closest('.btn,.adminside button,.tabs button,.atabs button,.enav button,.ck');}
  document.addEventListener('pointerdown',function(e){var t=pressTarget(e.target);if(!t||t.closest('.pc,.courseeditorback'))return;t.classList.add('ios-pressed');},{passive:true});
  function release(e){var t=pressTarget(e.target);if(t)t.classList.remove('ios-pressed');document.querySelectorAll('.ios-pressed').forEach(function(n){n.classList.remove('ios-pressed');});}
  document.addEventListener('pointerup',release,{passive:true});document.addEventListener('pointercancel',release,{passive:true});
  document.querySelectorAll('.modalbox,.lifedetail').forEach(function(n){if(!n.querySelector(':scope > .ios-sheet-handle'))n.insertAdjacentHTML('afterbegin','<div class="ios-sheet-handle" aria-hidden="true"></div>');});
}());
