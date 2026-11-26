import fs from 'node:fs/promises';
const records=JSON.parse(await fs.readFile('helmet-research/records.json','utf8'));
const photos=JSON.parse(await fs.readFile('helmet-research/photo-candidates.json','utf8'));
const extras=JSON.parse(await fs.readFile('helmet-research/extra-photos.json','utf8'));
const official=await fs.readFile('official-reference.html','utf8');
const urls=[...new Set([...official.matchAll(/https[^"<> ]+\.(?:webp|png)/g)].map(m=>m[0]))];
const findOfficial=end=>{const u=urls.find(u=>u.endsWith(end));if(!u)throw Error(end);return u};
const descriptions={
'2020-abu-dhabi':['VAZARELY','Абу-Даби','Финальный дизайн сезона: разноцветные брызги краски, созданные вместе с Vazarely. Шлем превращён в яркое живописное полотно.'],
'2020-bahrain':['TEAM QUADRANT','Бахрейн','Чёрный шлем с хромированными деталями появился к запуску Quadrant. Ландо разрабатывал идею во время стрима, соревнуясь в дизайне с участниками своего проекта.'],
'2020-british':['EVA’S DESIGN','Великобритания','Эскиз шестилетней Евы Маттрам победил в конкурсе болельщиков. Белая основа, рисунки в стиле цветных карандашей и нарисованный McLaren сделали домашний шлем похожим на детскую мечту.'],
'2020-eifel':['HAND PAINTED / MIND','Айфель','Ландо сам расписал шлем для проекта с благотворительной организацией Mind. Гоночную реплику использовали к Всемирному дню психического здоровья.'],
'2020-emilia-romagna':['TRICOLORE','Эмилия-Романья','Итальянский триколор продолжил тему шлема для Муджелло. Для гонки в Имоле расположение цветов было изменено.'],
'2020-italian':['PIZZA','Италия / Монца','Посвящение итальянской кухне: оформление в виде пиццы, итальянский флаг и фламандский лев наверху. Один из самых буквальных и ироничных дизайнов Норриса.'],
'2020-sakhir':['RED REFLECTION','Сахир','Красный вариант с отражающими панелями для ночной гонки. По архивному описанию, шлем готовили для Турции, но задержка на таможне перенесла дебют.'],
'2020-season-design':['SEASON 2020','Основной шлем сезона','Жёлто-синий дизайн с влиянием любимого гонщика Ландо — Валентино Росси. В 2020 году он стал ещё ярче и получил матовую поверхность.'],
'2020-tuscan':['MUGELLO','Тоскана / Муджелло','На итальянском спецдизайне размещены название трассы Муджелло и названия её пятнадцати поворотов.'],
'2021-abu-dhabi':['GLOW IN THE DARK','Абу-Даби','Зигзаги, переливы и светящийся эффект были задуманы в сочетании со специальным оформлением McLaren на финале сезона.'],
'2021-british':['THANK YOU','Великобритания','Домашний шлем собрал сообщения благодарности ключевым работникам во время пандемии. После гонки его разыграли в поддержку Our Frontline.'],
'2021-mexico-city':['MEXICAN FLOWERS','Мехико','Привычная схема Ландо дополнена мексиканскими цветочными мотивами и сомбреро. Дизайн привязан к месту проведения Гран-при.'],
'2021-monaco':['GULF RETRO','Монако','Голубой и оранжевый Gulf, нарисованные очки и винтажные детали поддерживали специальную ливрею McLaren. Дизайнер — Майлз Мёрфи.'],
'2021-season-design':['SEASON 2021','Основной шлем сезона','Основной дизайн чемпионата 2021 года. Фотография позволяет сравнить раннюю жёлто-синюю идентичность с более поздним рисунком из чёрных линий.'],
'2021-turkish':['QUADRANT WHITE','Турция','Матовая бело-чёрная версия привычного рисунка. Монохромный вариант резко отличался от обычного флуоресцентного шлема.'],
'2021-united-states':['EASY RIDER','США / Остин','Звёзды и полосы американского флага отсылают к фильму Easy Rider 1969 года. Спецдизайн подготовлен к американскому этапу.'],
'2022-abu-dhabi':['THANK YOU, SEB','Абу-Даби','Переливающийся зелёный шлем с синими и фиолетовыми оттенками. На нём также размещено благодарственное послание Себастьяну Феттелю, завершавшему карьеру в F1.'],
'2022-miami':['BASKETBALL','Майами','Не только цвет, но и фактура имитируют баскетбольный мяч. Идея — превратить знакомый предмет в гоночный шлем; сам Ландо называл его любимым дизайном сезона.'],
'2022-monaco':['OLD & NEW','Монако','Две половины соединяют прошлое и настоящее McLaren: белая сторона со Speedy Kiwi и историческим логотипом, яркая — с современными красками и блеском.'],
'2022-season-design':['SEASON 2022','Основной шлем сезона','Базовый шлем сезона 2022. От него особенно заметно отличаются баскетбольный Майами, зелёный Halo и двухцветный дизайн для Монако.'],
'2022-singapore':['MASTER CHIEF','Сингапур','Посвящение герою Halo — Master Chief. Проект связан с партнёрством Quadrant и Halo; зелёная броня персонажа стала основой оформления.'],
'2023-british':['CHROME','Великобритания','Хромированный домашний шлем поддерживал серебристую спецливрею McLaren. Команда возвращалась к визуальным мотивам своей хромированной эпохи в год 60-летия.'],
'2023-las-vegas':['VEGAS SNAKES','Лас-Вегас','Специальный дизайн с переплетёнными змеями и оформлением Jack Daniel’s для первой современной гонки на улицах Лас-Вегаса.'],
'2023-miami':['BEACHBALL','Майами','После баскетбольного мяча — пляжный. Цветные секции, клапан и визуальные складки делают шлем похожим на надувной мяч с пляжей Майами.'],
'2023-monaco':['TRIPLE CROWN','Монако','Часть празднования Triple Crown McLaren. Дизайн связан с первой победой команды в Монако, которую Ален Прост одержал в 1984 году.'],
'2023-season-design':['SEASON 2023','Основной шлем сезона','Флуоресцентный жёлтый сохранён, а синие детали предыдущих версий сменились чёрным цветом и открытым карбоном.'],
'2023-united-states':['100 RACES','США / Остин','Шлем выглядит как коллекция наклеек, накопленных по ходу карьеры. Идея спецдизайна — отметить сотый Гран-при Ландо.'],
'2024-british':['GIF / ANDROID','Великобритания','Домашний спецдизайн создан в сотрудничестве с Android: зелёные, розовые и белые элементы, цифровая фактура и графика LN4.'],
'2024-hungarian':['HEREND PORCELAIN','Венгрия','Сотрудничество с фарфоровой мануфактурой Herend — изготовителем венгерских трофеев. Ручная роспись отсылает к фарфору и к истории разбитого Ландо кубка на подиуме 2023 года.'],
'2024-japanese':['SUZUKA DRIFT','Япония / Судзука','Яркий розовый, неоновая эмблема LN и мотивы японского дрифта. Специальный шлем для Гран-при Японии.'],
'2024-las-vegas':['DARK MODE','Лас-Вегас','Узнаваемые чёрный и флуоресцентный жёлтый меняются местами. Инверсия привычного рисунка рассчитана на ночное освещение трассы.'],
'2024-monaco':['SENNA TRIBUTE','Монако','Зеркальная основа и жёлто-зелёно-синие цвета — посвящение Айртону Сенне. Шлем дополнял специальную ливрею McLaren в Монако.'],
'2024-season-design':['SEASON 2024','Основной шлем сезона','Неоновая основа с плавными чёрными линиями стала центральной частью личного визуального стиля LN4.'],
'2024-singapore':['QUADRANT','Сингапур','Специальный вариант, посвящённый Quadrant — игровому и lifestyle-проекту Норриса.'],
'2025-british':['UNION JACK','Великобритания','На флуоресцентной основе с чёрными абстрактными линиями размещены британские флаги. Домашний этап, который Ландо впервые выиграл в 2025 году.'],
'2025-japanese':['LIBERTY WALK × QUADRANT','Япония','Коллаборация с Liberty Walk: аниме-изображение Ландо, уличные автомобили и японская графика. Связь гоночной и автомобильной уличной культуры.'],
'2025-las-vegas':['ART IN MOTION','Лас-Вегас','Художник Вернер Бронкхорст превратил карьеру Ландо в миниатюрные сцены на шлеме: Австрия-2020, Майами-2024 и домашняя победа 2025 года. Проект отмечал 150-й Гран-при.'],
'2025-miami':['DISCOBALL','Майами','Зеркальный шар — празднование годовщины первой победы в F1. Выставочный вариант получил зеркальные элементы, а гоночная версия воспроизводила эффект обёрткой.'],
'2025-season-design':['SEASON 2025','Основной шлем сезона','Продолжение дизайна 2024 года: яркая основа и чёрные волнообразные линии. Именно этот визуальный язык сопровождает чемпионскую главу.'],
'2025-united-states':['FOOTBALL JERSEY','США / Остин','Шлем стилизован под спортивную форму для американского этапа. Геометрия и надписи переносят графику игрового джерси на гоночную экипировку.'],
'2026-canadian':['RACE AGAINST DEMENTIA','Канада','Благотворительный проект Джеки Стюарта: две половины изображают здоровый мозг и потерю синаптических связей. Разработан при участии исследовательницы Мауры Мальпетти.'],
'2026-monaco':['LEGO / McLAREN 1000','Монако','Совместный проект с LEGO к тысячному Гран-при McLaren. Фирменные линии Норриса и номер 1 соединены с элементами юбилейной ливреи команды.'],
'2026-season-design':['SEASON 2026','Основной шлем сезона','Неоновая основа и чёрный рисунок дополнены золотой чемпионской звездой. На верхней части появился номер 1 вместо исторической четвёрки.'],
'2026-singapore':['SINGAPORE 2026','Сингапур','Специальный дизайн для сингапурского этапа 2026 года. В доступной архивной записи нет отдельного объяснения автора; фотография и исходная публикация приведены в карточке.'],
'2026-spanish':['MADRID POP ART','Испания / Мадрид','Яркий поп-арт создан вместе с местной художницей как посвящение Мадриду и первой гонке на новой трассе Madring.'],
'2026-united-states':['IRIDESCENT BLOBS','США / Остин','Переливающееся серебро, тональные линии, золотая единица и звезда Gemini. Дизайн создавали Кэйлум Робинсон и Эшли Бибби; ручную роспись выполнили Jens Munser Designs.']
};
const officialMap={
'2023-british':'In-helm-2023-Chrome-base.webp','2023-las-vegas':'In-helm-2023-Las%20Vegas-base.webp','2023-united-states':'In-helm-2023-Race%20100-base.webp','2024-british':'In-helm-2024-GIF%20Helmet-base.webp','2024-las-vegas':'In-helm-2024-DarkMode-base.webp'};
const mclarenSource='https://www.mclaren.com/racing/team/lando-norris/lando-limited-editions/';
const mclarenImage=file=>extras.mclaren22.find(p=>p.url.includes(file));
const photoOverrides={
'2022-monaco':mclarenImage('3R8A9595'),
'2022-singapore':mclarenImage('Fd04Gpx'),
'2022-abu-dhabi':mclarenImage('QAS000-2714'),
'2025-british':{...extras.britain25.find(p=>p.url.includes('Mini-1-1024')),replica:true}
};
await fs.mkdir('dist/assets/helmets',{recursive:true});
const catalog=[];let cursor=0;
await Promise.all(Array.from({length:5},async()=>{while(cursor<records.length){const record=records[cursor++],w=record.schemas[0],parts=record.path.split('/').filter(Boolean),year=Number(parts[1]),race=parts[2].replace('lando-norris-',''),id=year+'-'+race;
const [name,event,text]=descriptions[id];let photo,credit,photoSource,replica=false;
if(officialMap[id]){photo=findOfficial(officialMap[id]);credit='LandoNorris.com';photoSource='https://landonorris.com/on-track';}
else if(photoOverrides[id]){const p=photoOverrides[id];photo=p.url;credit=p.replica?'Bell Collectibles — официальная реплика':'McLaren Racing';photoSource=p.source;replica=!!p.replica;}
else if(Array.isArray(w.image)&&typeof w.image[0]==='object'){const p=w.image[0];photo=p.contentUrl;credit=p.creditText||'Helmet Archive';photoSource=p.acquireLicensePage||w.url;}
else {const candidates=photos.find(p=>p.path===record.path)?.candidates||[];const p=candidates.find(p=>/norris|lando/i.test(p.alt)&&!/(2026|leclerc|replica)/i.test(p.alt+' '+p.url))||candidates.find(p=>p.url.includes('racefans.net')&&/norris|lando/i.test(p.alt));if(!p)throw Error('No real photo for '+id);photo=p.url.replace(/-\d+x\d+(?=\.\w+$)/,'');credit='Фото из публикации '+new URL(p.source).hostname;photoSource=p.source;}
if(photo.includes('images.ctfassets.net'))photo=photo.replace('w=3840','w=1200');
const response=await fetch(photo);if(!response.ok)throw Error(id+' photo '+response.status);const ext=response.headers.get('content-type')?.includes('webp')?'webp':response.headers.get('content-type')?.includes('png')?'png':'jpg';const path='/assets/helmets/'+id+'.'+ext;await fs.writeFile('dist'+path,Buffer.from(await response.arrayBuffer()));
catalog.push({id,name,year,event,text,type:race==='season-design'?'season':'special',image:path,source:w.url,sources:[...(w.citation||[])],credit,photoSource,replica,designer:w.creator?.name||null});console.log(id);}}));
const additional=[
{id:'2019-season-design',name:'SEASON 2019',year:2019,event:'Дебютный сезон в F1',text:'Основной шлем первого сезона Ландо в Формуле-1. Яркий жёлтый и синий продолжают визуальную линию, которую он развивал с MDM Designs ещё в младших сериях.',type:'season',url:findOfficial('In-helm-2019-base.webp'),source:'https://landonorris.com/on-track',credit:'LandoNorris.com'},
{id:'2019-italian',name:'VALENTINO ROSSI',year:2019,event:'Италия / Монца',text:'Посвящение кумиру Ландо — Валентино Росси. Жёлто-синий шлем с мотивами солнца и луны появился к Гран-при Италии 2019 года.',type:'special',url:extras.rossi19.find(p=>p.alt==='Lando Rossi').url,source:extras.rossi19.find(p=>p.alt==='Lando Rossi').source,credit:'Formula 1 / XPB'},
{id:'2022-british',name:'NEON CONTOURS',year:2022,event:'Великобритания',text:'Для домашнего этапа Ландо выбрал свой любимый флуоресцентный жёлтый. Особенность шлема — контурный рисунок с объёмным визуальным эффектом.',type:'special',url:mclarenImage('3R8A6731').url.replace('w=3840','w=1200'),source:mclarenSource,credit:'McLaren Racing'},
{id:'2025-dark-glitter',name:'DARK GLITTER',year:2025,event:'Специальный дизайн / официальный архив',text:'Тёмная сверкающая версия из официальной коллекции Ландо за 2025 год. Привязка к конкретному этапу в галерее не указана.',type:'special',url:findOfficial('In-helm-2025-DarkGlitter-base.webp'),source:'https://landonorris.com/on-track',credit:'LandoNorris.com'}
];
for(const a of additional){let url=a.url;if(url.includes('media.formula1.com'))url=url.replace('w_3200,h_1800','w_1200,h_800');const r=await fetch(url);if(!r.ok)throw Error(a.id);const ext=r.headers.get('content-type')?.includes('webp')?'webp':'jpg';const image='/assets/helmets/'+a.id+'.'+ext;await fs.writeFile('dist'+image,Buffer.from(await r.arrayBuffer()));const {url:_,...data}=a;catalog.push({...data,image,photoSource:a.source,sources:[],replica:false});}
catalog.sort((a,b)=>b.year-a.year||a.name.localeCompare(b.name));
await fs.writeFile('dist/helmet-catalog.js','export const helmetCatalog='+JSON.stringify(catalog,null,2)+';\n');
await fs.writeFile('HELMET-SOURCES.md','# Helmet catalogue sources\n\n'+catalog.map(h=>`## ${h.name} / ${h.year}\n${h.event}\n\nStory: ${h.source}\nPhoto: ${h.photoSource}\nCredit: ${h.credit}\n${h.replica?'The photograph shows an official replica, labelled in the UI.':''}\n`).join('\n'));
console.log('CATALOG',catalog.length,'special',catalog.filter(h=>h.type==='special').length);
