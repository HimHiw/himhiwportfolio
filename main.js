/* HimHiw. Pictures, the bell string, the terminal. The 3D work lives in scene.js. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!still)document.documentElement.classList.add('js');
const MONO='ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(c,r)=>{const s=Math.sin(c*127.1+r*311.7)*43758.5453;return s-Math.floor(s)};


/* ---------- pictures ----------
   A scan line prints each picture in characters, then block by block the photo itself takes over. */
const RAMP=" .'-:~+=icvoxwhmHM@".split('');
const arts=[];
class Art{
  constructor(cv,draw,opt={}){Object.assign(this,{cv,draw,opt,p:still?1:0,near:false,done:false});this.g=cv.getContext('2d');arts.push(this);
    new IntersectionObserver(([e])=>{this.near=e.isIntersecting;if(this.near){this.F||this.make();loop()}},{rootMargin:'120px'}).observe(cv);
    new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();this.t0=performance.now();loop()}},{threshold:.3}).observe(cv);
    let w=0,h=0,t;new ResizeObserver(()=>{const a=cv.clientWidth,b=cv.clientHeight;if(a===w&&b===h)return;w=a;h=b;clearTimeout(t);t=setTimeout(()=>{this.F=null;if(this.near){this.make();loop()}},80)}).observe(cv)}
  make(){const W=this.cv.clientWidth,H=this.cv.clientHeight;if(!W||!H)return;
    const d=this.d=Math.min(devicePixelRatio||1,2),cw=this.opt.cell||(W<460&&this.cv.dataset.art==='portrait'?2.3:+(this.cv.dataset.cell||0)||(W<460?3.4:4)),C=this.C=Math.ceil(W/cw),R=this.R=Math.ceil(H/(cw*1.75)),w=this.w=Math.max(2,Math.round(cw*d)),h=this.h=Math.round(cw*1.75*d);
    this.cv.width=C*w;this.cv.height=R*h;
    const sheet=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';this.draw(q,a,b,W/H);return[c,q]};
    const px=sheet(C,R)[1].getImageData(0,0,C,R).data;this.P=this.opt.tick?null:sheet(C*w,R*h)[0];this.lum=new Float32Array(C*R);
    const c=this.F=document.createElement('canvas');c.width=C*w;c.height=R*h;const g=c.getContext('2d');g.font='700 '+w*1.75+'px '+MONO;g.textAlign='center';g.textBaseline='middle';
    for(let r=0;r<R;r++)for(let x=0;x<C;x++){const i=(r*C+x)*4;if(px[i+3]<120){this.lum[r*C+x]=-1;continue}const A=px[i],G=px[i+1],B=px[i+2],L=(A*.3+G*.59+B*.11)/255;this.lum[r*C+x]=L;
      g.fillStyle=`rgb(${A*.6|0},${G*.6|0},${B*.62|0})`;g.fillRect(x*w,r*h,w,h);
      g.fillStyle=`rgb(${Math.min(255,A*1.16+8)|0},${Math.min(255,G*1.16+8)|0},${Math.min(255,B*1.16+8)|0})`;g.fillText(RAMP[Math.max(1,Math.min(18,1+L*17.5|0))],(x+.5)*w,(r+.5)*h)}
    if(this.p>=1)this.g.drawImage(this.done||still&&this.P?this.P:this.F,0,0)}
  frame(t){if(!this.F||!this.near||this.done)return false;const{g,cv,d}=this,W=cv.width,H=cv.height;
    if(this.p<1){if(!this.t0)return false;const p=this.p=Math.min(1,(t-this.t0)/900),y=(1-(1-p)**2)*H;g.clearRect(0,0,W,H);if(y>=1)g.drawImage(this.F,0,0,W,y,0,0,W,y);
      if(p<1){g.fillStyle='#e5d7c4';g.fillRect(0,y,W,1.5*d)}return true}
    if(this.opt.tick)return this.opt.tick(this,t);
    if(still)return false;
    const q=(t-this.t0-1250)/1300,bw=this.w*5,bh=this.h*3;if(q<=0)return true;
    g.drawImage(this.P,0,0);if(q>=1){this.done=true;return false}
    for(let y=0,j=0;y<H;y+=bh,j++)for(let x=0,i=0;x<W;x+=bw,i++){if(.55*y/H+.45*rnd(i,j)<q)continue;const w=Math.min(bw,W-x),h=Math.min(bh,H-y);g.drawImage(this.F,x,y,w,h,x,y,w,h)}
    return true}
}
let raf=0;const loop=()=>{if(raf)return;const f=t=>{raf=0;let go=false;for(const a of arts)go=a.frame(t)||go;if(go&&!document.hidden)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};

document.addEventListener('visibilitychange',loop);

/* photos: crop to fill the frame, keeping the focus point in view */
for(const cv of $$('.art')){const im=new Image;im.onload=()=>{new Art(cv,(q,C,R,asp)=>{const ia=im.width/im.height,fx=+(cv.dataset.fx||.5);let w=im.width,h=im.height;if(ia>asp)w=h*asp;else h=w/asp;q.drawImage(im,(im.width-w)*fx,(im.height-h)*.4,w,h,0,0,C,R)});loop()};im.src=ART[cv.dataset.art]}
$('#me').src=ART.portrait;

/* Be-Rozgar: a cursor deletes "Be-", the word slides over, then it is typed again */
document.fonts.load('600 80px Outfit','Be-Rozgar').finally(()=>{const cv=$('#word');let xs=[];
  new Art(cv,(q,C,R,asp)=>{q.save();const H=C/asp;q.scale(1,R/H);q.font='600 100px Outfit';const s=100*C*.84/q.measureText('Be-Rozgar').width;q.font=`600 ${s}px Outfit`;q.textBaseline='middle';const x=C*.08;xs=['','B','Be','Be-'].map(u=>x+q.measureText(u).width);
      q.fillStyle='#ee9544';q.fillText('Be-',x,H*.51);q.fillStyle='#e5d7c4';q.fillText('Rozgar',xs[3],H*.51);q.restore()},
    {cell:innerWidth<700?3.4:4.8,tick(a,t){if(still)return false;const T=(t-(a.t1??=t))%9500/1000,{g,w}=a,W=a.cv.width,H=a.cv.height;
      const n=T<2?3:T<3.2?Math.max(0,3-Math.ceil((T-2)/.4)):T<7?0:Math.min(3,Math.floor((T-7)/.4)),e=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
      const sl=(e((T-3.2)/.9)-e((T-6.2)/.8))*(xs[3]-xs[0])/2*w,cx=Math.round(xs[3]*w),k=Math.round(xs[n]*w);
      g.clearRect(0,0,W,H);if(k>0)g.drawImage(a.F,0,0,k,H,0,0,k,H);g.drawImage(a.F,cx,0,W-cx,H,cx-sl,0,W-cx,H);
      if((T>1.2&&T<3.4||T>6.8&&T<8.8)&&T%.5<.36){g.fillStyle='#f6b26b';g.fillRect(k+a.w,H*.36,Math.max(3,a.w*.9),H*.29)}
      return true}});loop()});

/* ---------- typed code card ---------- */
{const src=`const himhiw = {
  learning: ["Modern App Dev II", "ML Practice"],
  finished: ["PDSA", "Business Data", "Java"],
  graduates: 2028,
  lookingFor: "Internships & cool collabs",
  motto: "Stay humble, stay curious, keep dancing"
};`;
  const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const toks=[];src.replace(/("[^"]*")|(\b\d+\b)|(\bconst\b)|(\w+)(?=:)|([\s\S])/g,(m,s,n,k,key)=>{toks.push([m,s?'s':n?'n':k?'w':key?'k':''])});
  const el=$('#code'),show=n=>{let o='',c=0;for(const[m,k]of toks){if(c>=n)break;const part=m.slice(0,n-c);c+=part.length;o+=k?`<span class="${k}">${esc(part)}</span>`:esc(part)}el.innerHTML=o+'<span class="caret"></span>'+(n<src.length?`<span style="visibility:hidden">${esc(src.slice(n))}</span>`:'')};
  if(still)show(1e4);else{show(0);new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();let n=0;const id=setInterval(()=>{n+=4;show(n);if(n>=src.length)clearInterval(id)},16)},{threshold:.3}).observe(el)}}

/* ---------- Gita verse of the day (the same list and rule as my GitHub profile) ---------- */
const SHLOKAS=[{"ref": "2.47", "sa": "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥", "en": "Your right is to the work alone, never to its fruits. Don't work for the reward, and don't fall into doing nothing."}, {"ref": "4.7", "sa": "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥", "en": "Whenever righteousness declines and wrongdoing rises, I manifest Myself."}, {"ref": "4.8", "sa": "परित्राणाय साधूनां विनाशाय च दुष्कृताम्।\nधर्मसंस्थापनार्थाय सम्भवामि युगे युगे॥", "en": "To protect the good, end the wicked and re-establish dharma, I appear age after age."}, {"ref": "18.66", "sa": "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥", "en": "Let go of everything else and take refuge in Me alone. I will free you from all sins; do not grieve."}, {"ref": "9.22", "sa": "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥", "en": "For those who worship Me with undivided devotion, I bring what they lack and protect what they have."}, {"ref": "9.26", "sa": "पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥", "en": "A leaf, a flower, a fruit or a little water, offered with love, I gladly accept."}, {"ref": "9.34", "sa": "मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु।\nमामेवैष्यसि युक्त्वैवमात्मानं मत्परायणः॥", "en": "Fix your mind on Me, be devoted to Me, worship Me and bow to Me; absorbed in Me, you will surely come to Me."}, {"ref": "18.65", "sa": "मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु।\nमामेवैष्यसि सत्यं ते प्रतिजाने प्रियोऽसि मे॥", "en": "Think of Me, be devoted to Me, offer to Me, bow to Me. You will come to Me; I promise, for you are dear to Me."}, {"ref": "2.20", "sa": "न जायते म्रियते वा कदाचि-\nन्नायं भूत्वा भविता वा न भूयः।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे॥", "en": "The soul is never born and never dies. Unborn, eternal and ancient, it is not destroyed when the body is."}, {"ref": "2.22", "sa": "वासांसि जीर्णानि यथा विहाय\nनवानि गृह्णाति नरोऽपराणि।\nतथा शरीराणि विहाय जीर्णा-\nन्यन्यानि संयाति नवानि देही॥", "en": "Just as we discard worn-out clothes for new ones, the soul leaves worn-out bodies for new ones."}, {"ref": "2.23", "sa": "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः।\nन चैनं क्लेदयन्त्यापो न शोषयति मारुतः॥", "en": "Weapons cannot cut the soul, fire cannot burn it, water cannot wet it, and wind cannot dry it."}, {"ref": "2.14", "sa": "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत॥", "en": "Heat and cold, joy and sorrow come and go like the seasons. They are temporary; learn to bear them calmly."}, {"ref": "2.48", "sa": "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥", "en": "Do your work steady in yoga, free of attachment, equal in success and failure. That evenness is yoga."}, {"ref": "2.50", "sa": "बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते।\nतस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम्॥", "en": "Commit yourself to yoga, for yoga is skill in action."}, {"ref": "3.21", "sa": "यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते॥", "en": "Whatever a great person does, others follow. The standard they set, the world takes up."}, {"ref": "3.35", "sa": "श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात्।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः॥", "en": "Better your own path done imperfectly than someone else's path done perfectly."}, {"ref": "4.38", "sa": "न हि ज्ञानेन सदृशं पवित्रमिह विद्यते।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति॥", "en": "Nothing in this world purifies like knowledge. One perfected in yoga finds it within, in time."}, {"ref": "4.39", "sa": "श्रद्धावाँल्लभते ज्ञानं तत्परः संयतेन्द्रियः।\nज्ञानं लब्ध्वा परां शान्तिमचिरेणाधिगच्छति॥", "en": "One with faith, dedication and self-control gains knowledge, and with it soon finds supreme peace."}, {"ref": "6.5", "sa": "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥", "en": "Lift yourself up by your own effort and never put yourself down. You are your own best friend, or your own enemy."}, {"ref": "6.17", "sa": "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु।\nयुक्तस्वप्नावबोधस्य योगो भवति दुःखहा॥", "en": "Balance in eating, rest, work, sleep and waking makes yoga a remover of sorrow."}, {"ref": "6.35", "sa": "असंशयं महाबाहो मनो दुर्निग्रहं चलम्।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥", "en": "The mind is restless and hard to control, no doubt, but practice and detachment can tame it."}, {"ref": "7.7", "sa": "मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥", "en": "There is nothing higher than Me. Everything rests on Me, like pearls strung on a thread."}, {"ref": "8.7", "sa": "तस्मात्सर्वेषु कालेषु मामनुस्मर युध्य च।\nमय्यर्पितमनोबुद्धिर्मामेवैष्यस्यसंशयम्॥", "en": "So remember Me at all times and do your duty. With mind and intellect offered to Me, you will surely reach Me."}, {"ref": "10.8", "sa": "अहं सर्वस्य प्रभवो मत्तः सर्वं प्रवर्तते।\nइति मत्वा भजन्ते मां बुधा भावसमन्विताः॥", "en": "I am the source of all; everything flows from Me. The wise who know this worship Me with love."}, {"ref": "10.10", "sa": "तेषां सततयुक्तानां भजतां प्रीतिपूर्वकम्।\nददामि बुद्धियोगं तं येन मामुपयान्ति ते॥", "en": "To those always devoted and worshipping Me with love, I give the understanding by which they come to Me."}, {"ref": "10.20", "sa": "अहमात्मा गुडाकेश सर्वभूताशयस्थितः।\nअहमादिश्च मध्यं च भूतानामन्त एव च॥", "en": "I am the Self seated in the heart of every being; I am their beginning, middle and end."}, {"ref": "12.13", "sa": "अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥", "en": "Dear to Me is one who hates no one, is friendly and kind, free of ego, steady in joy and sorrow, and forgiving."}, {"ref": "15.7", "sa": "ममैवांशो जीवलोके जीवभूतः सनातनः।\nमनःषष्ठानीन्द्रियाणि प्रकृतिस्थानि कर्षति॥", "en": "Every living soul in this world is an eternal part of Me."}, {"ref": "18.78", "sa": "यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम॥", "en": "Wherever Krishna and Arjuna are together, there will surely be fortune, victory, prosperity and righteousness."}];
{const now=new Date(),doy=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(now.getFullYear(),0,0))/864e5);let i=doy%SHLOKAS.length;
  $('#vday').textContent=now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const put=()=>{const v=SHLOKAS[i],sa=$('#vsa');sa.classList.remove('on');sa.replaceChildren(...v.sa.split('\n').map((l,k)=>{const s=document.createElement('span');s.textContent=l;s.style.transitionDelay=k*.25+'s';return s}));$('#ven').textContent=v.en;$('#vref').textContent='Bhagavad Gita '+v.ref;requestAnimationFrame(()=>requestAnimationFrame(()=>sa.classList.add('on')))};
  put();$('#vnext').addEventListener('click',()=>{i=(i+1)%SHLOKAS.length;put()});
  window.todayVerse=()=>SHLOKAS[i];}

/* ---------- terminal ---------- */
{const T=$('#term'),O=$('#tout'),I=$('#tin'),hist=[];let hp=0;
  const line=(t,c)=>{const d=document.createElement('div');if(c)d.className=c;d.textContent=t;O.append(d);O.scrollTop=O.scrollHeight;return d};
  const link=(label,href)=>{const d=document.createElement('div'),a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';a.textContent=label;d.append(a);O.append(d)};
  const go=id=>{close();document.getElementById(id).scrollIntoView({behavior:still?'auto':'smooth'})};
  const C={
    help:()=>line(`whoami       who I am
study        what I'm studying
projects     things I've built
skills       tools I work with
interests    life away from the keyboard
verse        today's Gita verse
contact      ways to reach me
goto <name>  jump to about, work, tools, interests, verse or contact
dance        see for yourself
clear        clear the screen
exit         close the terminal`,'h'),
    whoami:()=>line('Himanshi Hiwarekar, known as HimHiw.\nThe Him in HimHiw is Hari.\nData science undergraduate at IIT Madras, diploma level, graduating in 2028.'),
    study:()=>line('Pursuing data science at IIT Madras\n  foundation  done\n  diploma     in progress\n  now         Modern App Development II, Machine Learning Practice\n  finished    PDSA, Business Data Management, Java'),
    projects:()=>{line('Urban Bricks      real estate site, live');link('  urbanbricks.in','https://urbanbricks.in');line('Sparsh Interior   3D interior design site, live');link('  himhiw.github.io/sparshinterior','https://himhiw.github.io/sparshinterior/');line('Be-Rozgar         placement portal, IIT Madras 2nd year')},
    skills:()=>line('code   Python, Java, JavaScript, HTML, CSS\nweb    Flask, Vue, SQLite, Redis, Bootstrap\ndata   NumPy, pandas, scikit-learn, Matplotlib, Seaborn, Jupyter'),
    interests:()=>line('dance (free style, semi-classical), singing, hosting, journaling, and learning as a beginner devotee'),
    verse:()=>{const v=todayVerse();line(v.sa,'h');line(v.en+'\n  Bhagavad Gita '+v.ref)},
    contact:()=>{link('instagram  himhiw_haridasi  (reels live here)','https://www.instagram.com/himhiw_haridasi');link('linkedin   himanshihiwarekar  (connect with me)','https://www.linkedin.com/in/himanshihiwarekar');link('github     HimHiw','https://github.com/HimHiw');line('email      himharihiw@gmail.com')},
    goto:a=>{const m={about:'about',work:'project',projects:'project',skills:'skills',tools:'skills',interests:'interests',verse:'verse',contact:'contact'}[a];m?go(m):line('goto where? try: about, work, tools, interests, verse, contact','e')},
    dance:()=>{const F=[' o \n/|\\\n/ \\','\\o/\n | \n/ \\',' o/\n/| \n/ \\','\\o \n |\\\n/ \\',' o \n<|>\n/ \\','_o_\n | \n/ \\'],d=line(F[0],'h');let k=0;const id=setInterval(()=>{d.textContent=F[++k%F.length];if(k>17)clearInterval(id)},still?1e6:220)},
    clear:()=>O.replaceChildren(),exit:()=>close(),sudo:()=>line('Nice try. HimHiw is the only admin here.','e'),
    hello:()=>line('Hello! Type help to look around.'),hi:()=>C.hello(),ls:()=>line('about  work  skills  interests  verse  contact')};
  const run=raw=>{const v=raw.trim();line('$ '+v,'u');if(!v)return;hist.push(v);hp=hist.length;const[c,...a]=v.split(/\s+/);const f=C[c.toLowerCase()];f?f(a.join(' ').toLowerCase()):line(`command not found: ${c}. Type help to see what I know.`,'e')};
  const open=()=>{T.hidden=false;$('#tbtn').setAttribute('aria-expanded','true');if(!O.childElementCount){line('HimHiw terminal. Type help and press Enter.','h')}I.focus()};
  const close=()=>{const back=T.contains(document.activeElement);T.hidden=true;if(back)$('#tbtn').focus({preventScroll:true});$('#tbtn').setAttribute('aria-expanded','false')};
  $$('.open-term').forEach(b=>b.addEventListener('click',()=>T.hidden?open():close()));$('#tx').addEventListener('click',close);
  $('#tform').addEventListener('submit',e=>{e.preventDefault();run(I.value);I.value=''});
  I.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hp>0){I.value=hist[--hp];e.preventDefault()}else if(e.key==='ArrowDown'){hp=Math.min(hist.length,hp+1);I.value=hist[hp]||''}else if(e.key==='Escape')close()});
  addEventListener('keydown',e=>{if(e.key==='`'&&document.activeElement!==I&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();T.hidden?open():close()}});}

/* ---------- "Hare Krishna" in four languages, each letter settling out of random symbols ---------- */
{const cv=$('#hello'),g=cv.getContext('2d'),W0=[['Hare Krishna','English'],['हरे कृष्ण','Hindi'],['हरे कृष्णा','Marathi'],['ஹரே கிருஷ்ணா','Tamil']];
  const FAM='Outfit,"Noto Sans Devanagari","Noto Sans Tamil","Noto Sans Telugu","Noto Sans Bengali",sans-serif',NOISE=[...'01{}[]<>/=+λΣ∂∇#%'],FILL=[...'HMW@#%&8'];
  let C,R,cw,ch,d,cur=[],tgt=[],del=[],t0=0,wi=0,near=false,lastSwap=0,last=0;
  let K=0,BASE=0;const fit=()=>{const x=document.createElement('canvas').getContext('2d'),H=C/(cv.clientWidth/cv.clientHeight);x.font=`600 100px ${FAM}`;let a=0,dd=0,wmax=0;for(const[w]of W0){const m=x.measureText(w);wmax=Math.max(wmax,m.width);a=Math.max(a,m.actualBoundingBoxAscent);dd=Math.max(dd,m.actualBoundingBoxDescent)}K=Math.min(C*.97/wmax,H*.96/(a+dd))*100;BASE=(H+(a-dd)*K/100)/2};
  const mask=w=>{const q=document.createElement('canvas');q.width=C;q.height=R;const x=q.getContext('2d',{willReadFrequently:true}),asp=cv.clientWidth/cv.clientHeight,H=C/asp;x.scale(1,R/H);x.font=`600 100px ${FAM}`;const m=x.measureText(w),a=m.actualBoundingBoxAscent,dd=m.actualBoundingBoxDescent,k=Math.min(C*(cv.clientWidth<600?.98:.8)/m.width,H*.94/(a+dd))*100;x.font=`600 ${k}px ${FAM}`;x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillText(w,0,H*.03+a*k/100+(H*.94-(a+dd)*k/100)/2);
    const p=x.getImageData(0,0,C,R).data,o=[];for(let n=0;n<C*R;n++)o.push(p[n*4+3]>110?FILL[(n*7+n%13)%FILL.length]:null);return o};
  const swap=t=>{wi=(wi+1)%W0.length;tgt=mask(W0[wi][0]);del=tgt.map((_,n)=>(n%C)/C*500+Math.random()*450);t0=t;$('#hword').textContent=W0[wi][0];$('#hname').textContent=W0[wi][1]};
  const size=()=>{const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;d=Math.min(devicePixelRatio||1,2);cw=W<600?3.4:7;C=Math.ceil(W/cw);R=Math.ceil(H/(cw*1.7));ch=cw*1.7;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);g.font=`700 ${cw*1.6}px ${MONO}`;g.textAlign='center';g.textBaseline='middle';
    fit();tgt=mask(W0[wi][0]);cur=tgt.slice();del=tgt.map(()=>0);t0=-1e9;draw(0)};
  const draw=t=>{g.clearRect(0,0,C*cw,R*ch);for(let n=0;n<C*R;n++){const T=tgt[n],k=t-t0-del[n];let c;if(k>=320||still)c=T,cur[n]=T;else if(k<0)c=cur[n];else c=(T||cur[n])?(k>260&&!T?null:NOISE[Math.random()*NOISE.length|0]):null;if(!c)continue;
      const x=n%C,y=n/C|0,f=x/C,noisy=c!==T;g.fillStyle=noisy?'#f6b26b':`rgb(${229-f*39|0},${215-f*30|0},${196-f*40|0})`;g.fillText(c,(x+.5)*cw,(y+.5)*ch)}};
  const step=t=>{if(!near||document.hidden){this_run=false;return}if(t-lastSwap>3300){lastSwap=t;swap(t)}if(t-last>45){last=t;draw(t)}requestAnimationFrame(step)};let this_run=false;
  const run=()=>{if(still||this_run||!near)return;this_run=true;requestAnimationFrame(step)};
  Promise.all(['हरे कृष्ण','हरे कृष्णा','ஹரே கிருஷ்ணா','Hare Krishna'].map(w=>document.fonts.load(`600 60px ${FAM}`,w).catch(()=>{}))).finally(()=>{size();new ResizeObserver(size).observe(cv);new IntersectionObserver(([e])=>{near=e.isIntersecting;run()}).observe(cv);document.addEventListener('visibilitychange',run)})}

/* ---------- reels: letters on one side, the film on the other, and the edge drifts ---------- */
{const RMP=" .'-:~+=icvoxwhmHM@".split(''),seed0=0;let seed1=seed0;
  for(const cv of $$('canvas.vid')){const seed=seed1+=2;const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto'});v.setAttribute('playsinline','');v.setAttribute('muted','');
    const g=cv.getContext('2d'),sm=document.createElement('canvas'),sq=sm.getContext('2d',{willReadFrequently:true}),gl=document.createElement('canvas'),gg=gl.getContext('2d'),col=document.createElement('canvas'),cg=col.getContext('2d'),glyph=document.createElement('canvas'),ga=glyph.getContext('2d');
    let C,R,w,h,d,near=false,last=0,ready=false,lum;
    const size=()=>{const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;d=Math.min(devicePixelRatio||1,2);const cw=W<230?3.3:3.8;C=Math.ceil(W/cw);R=Math.ceil(H/(cw*1.75));w=Math.max(2,Math.round(cw*d));h=Math.round(cw*1.75*d);
      for(const c of[cv,gl,col])c.width=C*w,c.height=R*h;sm.width=C;sm.height=R;lum=new Float32Array(C*R);
      glyph.width=w*RMP.length;glyph.height=h;ga.fillStyle='#fff';ga.font='700 '+w*1.75+'px '+MONO;ga.textAlign='center';ga.textBaseline='middle';RMP.forEach((c,i)=>ga.fillText(c,(i+.5)*w,h/2));if(ready)draw()};
    const crop=()=>{const vw=v.videoWidth,vh=v.videoHeight,a=C*w/(R*h);let sw=vw,sh=vh;if(vw/vh>a)sw=vh*a;else sh=vw/a;return[(vw-sw)/2,(vh-sh)/2,sw,sh]};
    const draw=()=>{if(!C||!v.videoWidth)return;const[sx,sy,sw,sh]=crop(),W=C*w,H=R*h;sq.drawImage(v,sx,sy,sw,sh,0,0,C,R);let px;try{px=sq.getImageData(0,0,C,R).data}catch{g.drawImage(v,sx,sy,sw,sh,0,0,W,H);return}
      // glyph mask, tinted by the frame, over a darkened copy of the frame
      gg.clearRect(0,0,W,H);for(let r=0,n=0;r<R;r++)for(let c=0;c<C;c++,n++){const i=n*4,L=(px[i]*.3+px[i+1]*.59+px[i+2]*.11)/255;lum[n]=L;if(L<.03)continue;const j=Math.max(1,Math.min(18,1+L*17.5|0));gg.drawImage(glyph,j*w,0,w,h,c*w,r*h,w,h)}
      cg.imageSmoothingEnabled=false;cg.globalCompositeOperation='copy';cg.drawImage(sm,0,0,W,H);cg.globalCompositeOperation='destination-in';cg.drawImage(gl,0,0);
      g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.globalAlpha=.55;g.filter='brightness(.75) saturate(.75)';g.drawImage(sm,0,0,W,H);g.filter='brightness(1.22) saturate(.85)';g.globalAlpha=1;g.drawImage(col,0,0);g.filter='none';
      const e=W*(.5+(still?0:.3*Math.sin(performance.now()/2600+seed))),q=sw/W;if(W-e>1){g.drawImage(v,sx+e*q,sy,(W-e)*q,sh,e,0,W-e,H);g.fillStyle='#e5d7c4';g.fillRect(e,0,1.5*d,H)}};
    const loopf=t=>{if(!near||document.hidden){v.pause();return}if(t-last>62){last=t;draw()}requestAnimationFrame(loopf)};
    const start=()=>{if(!near)return;if(still){draw();return}v.play().catch(()=>{});requestAnimationFrame(loopf)};
    v.addEventListener('loadeddata',()=>{ready=true;if(still){v.currentTime=Math.min(3,v.duration/3)}draw();start()});v.addEventListener('seeked',()=>{if(still)draw()});
    size();new ResizeObserver(size).observe(cv);new IntersectionObserver(([e])=>{near=e.isIntersecting;if(near&&!v.src)v.src=cv.dataset.src;near?start():v.pause()},{rootMargin:'600px'}).observe(cv);document.addEventListener('visibilitychange',start)}}

/* ---------- navigation: a string of ghungroo ----------
   Every bell is a small pendulum. Scrolling drags the string, so the bells lag behind and settle.
   Pressing one rings it: Sa Re Ga Pa Dha, one note each. */
{const nav=$('#nav'),box=$('.string'),cord=$('#cord'),paths=[...cord.children],B=$$('#bells li').map((li,i)=>({li,a:li.firstElementChild,sw:li.querySelector('.sw'),th:0,om:0,i}));
  let W=0,tops=[],last=scrollY,lt=0,going=false,pull=0;
  const max=()=>document.documentElement.scrollHeight-innerHeight||1;
  const place=()=>{W=box.clientWidth;const sag=innerWidth<821?9:20,y0=innerWidth<821?5:3,Y=t=>y0+sag*4*t*(1-t);
    const D=`M0 ${y0}Q${W/2} ${y0+sag*2} ${W} ${y0}`;for(const p of paths){p.setAttribute('d',D);p.setAttribute('pathLength',1)}paths[1].removeAttribute('pathLength');
    B.forEach((b,i)=>{const t=innerWidth<821?(i+.5)/B.length:.26+i*.165;b.li.style.left=t*100+'%';b.li.style.top=Y(t)+'px'});
    tops=B.map(b=>$(b.a.hash).getBoundingClientRect().top+scrollY);mark()};
  const mark=()=>{let n=-1;tops.forEach((t,i)=>{if(scrollY>=t-innerHeight*.45)n=i});B.forEach((b,i)=>{b.li.classList.toggle('here',i===n);i===n?b.a.setAttribute('aria-current','true'):b.a.removeAttribute('aria-current')});paths[2].style.strokeDasharray=Math.min(1,scrollY/max())+' 2'};
  const step=t=>{const dt=Math.min(.032,(t-lt)/1000||.016);lt=t;let live=0;const v=scrollY-last;last=scrollY;pull+=(Math.max(-60,Math.min(60,v))-pull)*.35;
    for(const b of B){b.om+=(-62*b.th-2.1*b.om+pull*(1.05+.16*Math.sin(b.i*2.3)))*dt;b.th=Math.max(-.85,Math.min(.85,b.th+b.om*dt));live+=Math.abs(b.th)+Math.abs(b.om)*.1;b.sw.style.transform=`rotate(${b.th.toFixed(4)}rad)`}
    if(live>.008||Math.abs(pull)>.05)requestAnimationFrame(step);else going=false};
  const wake=()=>{if(still||going)return;going=true;lt=performance.now();requestAnimationFrame(step)};
  let ac;const ring=i=>{try{ac??=new AudioContext;ac.resume();const f=[1046.5,1177.3,1308.1,1569.7,1744.2][i],t=ac.currentTime,out=ac.createGain();out.gain.value=.07;out.connect(ac.destination);
      for(const at of[0,.07,.16])for(const[r,a,l]of[[1,1,1.3],[2.76,.5,.6],[5.4,.28,.3],[8.9,.14,.14]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*r*(1+at*.02);g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(a*(1-at*3),t+at+.003);g.gain.exponentialRampToValueAtTime(.0001,t+at+l);o.connect(g).connect(out);o.start(t+at);o.stop(t+at+l+.05)}}catch{}};
  B.forEach(b=>b.a.addEventListener('click',()=>{ring(b.i);b.om+=7;for(const n of[b.i-1,b.i+1])if(B[n])B[n].om+=(n-b.i)*2.2;wake()}));
  addEventListener('scroll',()=>{mark();wake()},{passive:true});addEventListener('resize',place);new ResizeObserver(place).observe(document.body);document.fonts.ready.then(place);place();
  addEventListener('lift',()=>{B.forEach(b=>b.om=5-b.i*.7);wake()})}

/* ---------- small things ---------- */
const tick=()=>$('#clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'})+' in India';tick();setInterval(tick,1000);
$('#copy').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('himharihiw@gmail.com');b.textContent='copied'}catch{b.textContent='press and hold to copy'}setTimeout(()=>b.textContent='copy',2200)});
new IntersectionObserver(([e])=>$('#tbtn').classList.toggle('away',e.isIntersecting)).observe($('footer'));

/* ---------- interests: scrolling down walks sideways ---------- */
{const sec=$('#interests'),pin=$('.pin'),track=$('.tiles');let dist=0,q=0;
  const paint=()=>{q=0;if(dist)track.style.transform=`translate3d(${-Math.max(0,Math.min(1,-sec.getBoundingClientRect().top/dist))*dist}px,0,0)`};
  const measure=()=>{track.style.transform='';dist=!still&&getComputedStyle(pin).position==='sticky'?Math.max(0,track.scrollWidth-innerWidth):0;sec.style.height=dist?dist+innerHeight+'px':'';paint()};
  addEventListener('scroll',()=>{q||=requestAnimationFrame(paint)},{passive:true});addEventListener('resize',measure);document.fonts.ready.then(measure);measure()}


(async()=>{const L=$('#load'),b=L.firstElementChild;let again=false;try{again=sessionStorage.seen;sessionStorage.seen=1}catch{}if(still||again){L.remove();return}
  document.fonts.load('500 12px "JetBrains Mono"');
  await Promise.race([Promise.all(['हिमहिव','HimHiw'].map(w=>document.fonts.load('80px "Rozha One"',w).catch(()=>{}))),wait(1200)]);
  for(const s of['हिमहिव','హిమ్‌హివ్','ஹிம்ஹிவ்','হিমহিভ','HimHiw']){b.textContent=s;await wait(s==='HimHiw'?420:230)}
  if(!window.filmLive)await Promise.race([new Promise(r=>addEventListener('film',r,{once:true})),wait(2600)]);
  L.classList.add('up');dispatchEvent(new Event('lift'));await wait(1500);L.remove();})();
}
