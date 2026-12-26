const magneticArt=`<svg viewBox="0 0 540 310" aria-hidden="true" fill="#fffdf7" stroke="#28221f" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
<path d="M25 266q52-5 121-1m235 0q68-5 134 0" stroke-width="1.5" opacity=".45"/>
<g stroke="none"><rect x="184" y="146" width="305" height="32" fill="#e1d9c9"/><rect x="184" y="149" width="305" height="30" fill="#f2ede3"/>
<path fill="#fff" d="M0 146H189V179H0Z"/><path d="M54 162H12l11-8m-11 8 11 8" stroke="#a62029"/></g>
<g class="girl">
<path fill="none" d="M77 213l-4 49 12-1m9-47 20 46 12-4"/>
<path d="M74 129L48 223Q85 237 122 210L83 130Z"/>
<path fill="none" d="M82 141Q105 156 138 130M80 149Q117 188 144 166"/>
<path d="M54 74Q23 50 22 96Q22 122 10 101Q16 145 52 109" fill="#302822"/>
<path d="M111 93C111 149 42 150 40 95C37 45 108 42 111 93Z"/>
<path d="M43 109Q36 46 93 60Q89 79 55 83L52 114Z" fill="#302822"/>
<path d="M74 99q5-7 11 0m9-3q4-6 8 0m-21 17q8 6 14-4" fill="none"/>
<path stroke="#e8736d" d="M67 107l-3 6m10-6-3 6"/>
<path stroke="#a91f32" stroke-width="8" d="M39 76l7-9"/>
<g fill="none" stroke-width="26" stroke-linecap="butt"><path d="M219 119H170Q128 119 128 161" stroke="#d62c37"/><path d="M128 161Q128 202 170 202H219" stroke="#192e56"/><path d="M210 119h16m-16 83h16" stroke="#928f87"/></g>
<path d="M145 125q18-17 53-12" stroke="#ff8881" fill="none" stroke-width="3"/>
</g>
<g class="spark" fill="none" stroke="#cc2537"><path d="M240 114l16-10m-13 25 21 3m-24 67 21 8m-17-23 13-6"/></g>
<g class="traveller">
<g class="boots" fill="none" stroke-width="5"><path d="M428 201l-3 55 15 1m16-52 17 45 13-6"/></g>
<path d="M397 118Q352 68 390 30Q374 72 424 91Z M461 88Q503 74 494 35Q529 74 478 115Z"/>
<path d="M384 87l14-11m-2 29 17-17m56 2 17 11m-2-26 16 11" stroke="#c82936" stroke-width="8"/>
<path d="M393 109L384 88L413 96L426 74L438 91L460 75L463 96L487 92L482 120L501 141L487 143L504 186L489 181L499 217L471 211L462 229L441 214L422 231L408 214L379 220L386 193L368 194L386 161L373 156Z"/>
<path d="M409 95L472 104L463 162L426 181L392 141Z" fill="#ffeac8"/>
<circle cx="414" cy="121" r="18"/><circle cx="452" cy="124" r="14"/>
<g fill="#28221f"><circle cx="405" cy="119" r="6"/><circle cx="446" cy="121" r="5"/><ellipse cx="433" cy="158" rx="6" ry="8"/></g>
<path d="M430 126L413 145L439 141Z" fill="#d42e32"/>
<path d="M388 190q44 12 99-2" stroke="#29211f" stroke-width="9"/>
<g class="bells" fill="#e4ab45"><path d="M399 193l-6 15h21l-4-14Zm31 4-6 17h23l-5-17Zm32-3-3 15h21l-7-17Z"/></g>
<path fill="none" d="M400 173Q379 186 367 160M478 163Q509 178 527 142l-7-6m7 6 5-9"/>
<path class="love" stroke="#fffcf5" stroke-width="4" fill="#d51c37" d="M364 183C301 135 354 121 364 148C385 117 421 151 364 183Z"/>
</g>
<g class="hearts" fill="#ce2039" stroke="none"><path d="M211 83Q167 43 199 43Q208 43 211 54C229 24 253 54 211 83"/><path d="M272 57Q248 31 270 38Q287 25 272 57M180 31Q155 13 178 16Q198 3 180 31"/></g></svg>`;
let magnetX=null;
function setupMagnet(){
 $('cover').innerHTML=magneticArt;
 $('stage').onpointerdown=e=>{if(id!==12||opened)return;magnetX=e.clientX;$('stage').setPointerCapture(e.pointerId)};
 $('stage').onpointermove=e=>{if(id!==12||magnetX===null||opened)return;const x=Math.min(1,Math.abs(magnetX-e.clientX)/($('stage').clientWidth*.35));$('paper').style.setProperty('--shift',(-127*x)+'px')};
 $('stage').onpointerup=()=>{if(id===12&&magnetX!==null){magnetX=null;reveal()}};
 $('stage').onpointercancel=()=>{magnetX=null;$('paper').style.removeProperty('--shift')};
}
