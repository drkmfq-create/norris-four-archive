const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>n*n*(3-2*n);
const topOf=el=>{let top=0;for(let node=el;node;node=node.offsetParent)top+=node.offsetTop;return top};

// Runs inside the experience's existing scroll frame, with no second scroll loop.
export function createCinematicTransitions(reduced){
 const root=document.documentElement,hero=document.querySelector('.hero'),story=document.querySelector('#story'),profile=document.querySelector('#profile');
 const facts=[...profile.querySelectorAll('.fact-sheet>div')];
 let layout={},lastHero=-1,lastNavScroll=scrollY,navDistance=0;
 const enabled=()=>!reduced.matches;
 function measure(){
  root.classList.toggle('cinema-enabled',enabled());
  layout={height:innerHeight,story:topOf(story),profile:topOf(profile),heroEnd:Math.max(1,document.querySelector('.hero-track').offsetHeight-innerHeight)};
  lastHero=-1;
  if(!enabled()){
   root.classList.remove('nav-ready','nav-descending');
   [hero,story,profile,...facts].forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('filter');el.style.removeProperty('opacity');el.style.removeProperty('border-radius');el.style.removeProperty('will-change');el.style.removeProperty('translate')});
  }
 }
 function update(scroll,rawScroll=scroll){
  if(!enabled())return;
  const delta=rawScroll-lastNavScroll;lastNavScroll=rawScroll;
  navDistance=Math.sign(delta)===Math.sign(navDistance)?navDistance+delta:delta;
  root.classList.toggle('nav-ready',rawScroll>layout.story+layout.height*.35);
  if(navDistance>45)root.classList.add('nav-descending');
  else if(navDistance< -25)root.classList.remove('nav-descending');
  const departure=smooth(clamp((scroll-24)/(layout.heroEnd*.96)));
  if(departure!==lastHero){
   hero.style.transform=`perspective(1600px) translate3d(0,${-departure*24}px,0) scale(${1-departure*.20}) rotateX(${departure*3}deg)`;
   hero.style.borderRadius=departure*32+'px';
   hero.style.willChange=departure>0&&departure<1?'transform':'auto';lastHero=departure;
  }
  // Text stays in document coordinates. Its opacity entrance has one observer;
  // scaling or blurring the entire section causes glyph rasterization jumps.
 }
 measure();return{measure,update};
}
