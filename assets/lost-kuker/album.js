(() => {
  'use strict';
  const root = document.documentElement;
  const switcher = document.getElementById('studioLang');
  function choose(lang) {
    root.lang = lang === 'bg' ? 'bg' : 'en';
    try { localStorage.setItem('ivosart-lang',root.lang); } catch {}
    document.querySelectorAll('.order').forEach((a,i)=>{
      const url=new URL(a.href);
      const body=root.lang==='bg'?'Искам да поръчам принт № '+(i+1)+' без рамка, 20 × 30 см · 30 €. Моля за цена на доставката до: ':'I would like to order print '+(i+1)+' unframed, 20 × 30 cm · €30. Please quote delivery to: ';
      url.search='?subject='+encodeURIComponent('Lost Kuker '+String(i+1).padStart(2,'0'))+'&body='+encodeURIComponent(body);
      a.href=url.href;
    });
    document.querySelectorAll('.album nav a, .prints a:not(.order), [data-afterimage], [data-passage]').forEach(a => {
      const url = new URL(a.href);
      url.searchParams.set('lang', root.lang);
      a.href = url.href;
    });
  }
  const query = new URL(location.href);
  let saved;
  try { saved = localStorage.getItem('ivosart-lang'); } catch {}
  choose(query.searchParams.get('lang') || saved || 'en');
  switcher.onclick = () => {
    choose(root.lang === 'bg' ? 'en' : 'bg');
    try { localStorage.setItem('ivosart-lang', root.lang); } catch {}
    const here = new URL(location.href);
    if (here.searchParams.has('lang')) {
      here.searchParams.set('lang', root.lang);
      history.replaceState(null, '', here);
    }
  };

  const screen = document.getElementById('screen');
  const film = document.getElementById('film');
  if (!screen.showModal) return;
  document.getElementById('watch').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    screen.showModal();
    film.play().catch(() => { /* Keep the native Play control available. */ });
  });
  document.getElementById('close-film').onclick = () => screen.close();
  screen.addEventListener('close', () => { film.pause(); film.currentTime = 0; });
  screen.addEventListener('click', event => {
    if (event.target !== screen) return;
    const r = screen.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) screen.close();
  });
})();