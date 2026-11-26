// Every new visit starts with the portrait. Section links still work after load.
(() => {
 if(innerWidth<=900||matchMedia('(pointer:coarse)').matches)document.documentElement.classList.add('compact-device');
 history.scrollRestoration = 'manual';
 if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
 const reset = () => window.scrollTo({top: 0, left: 0, behavior: 'instant'});
 reset();
 document.addEventListener('DOMContentLoaded', reset, {once: true});
 // Returning from the browser's back/forward cache resumes this visit in place.
})();
