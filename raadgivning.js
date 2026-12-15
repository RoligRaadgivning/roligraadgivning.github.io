'use strict';
const key='rolig-live-v1';
function track(name){
 try{
 const counts=JSON.parse(localStorage.getItem(key)||'{}');
 if(!sessionStorage.getItem(key+name)){
 counts[name]=(counts[name]||0)+1;
 localStorage.setItem(key,JSON.stringify(counts));
 sessionStorage.setItem(key+name,'1');
 }
 }catch{}
}
const report=document.querySelector('#report');
if(report){
 try{
 const c=JSON.parse(localStorage.getItem(key)||'{}');
 for(const [id,title,target] of [['visit','Besøg i denne browser'],['service','Åbnet ydelse',15],['case','Åbnet case',10],['start','Startet potentialetjek',10],['done','Gennemført blandt startede',65],['book','Klik på kalender',5],['form','Besked sendt']]){
 let base=c[id==='done'?'start':'visit'];
 let row=report.insertRow();
 for(let v of [title,c[id]||0,base?Math.round((c[id]||0)*100/base)+' %':'–',target?target+' %':'–'])row.insertCell().textContent=v;
 }
 }catch{report.innerText='Lokale målinger er ikke tilgængelige.'}
}else{
 track('visit');
 document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a)return;
 if(a.dataset.event)track(a.dataset.event);
 });
 const record=()=>{if(location.pathname.endsWith('sparring.html')&&location.hash)track('service');
 if(location.pathname.endsWith('eksempler.html')&&location.hash)track('case')};
 record();window.addEventListener('hashchange',record);
 document.querySelectorAll('.service').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)track('service')}));
 const aside=document.querySelector('aside');
 const first=document.querySelector('main section');
 const end=document.querySelector('#kontakt,#booking');
 function sticky(){aside.hidden=Array.from(document.querySelectorAll("main .btn")).some(el=>{const r=el.getBoundingClientRect();return r.height>0&&r.top<innerHeight&&r.bottom>0})||first.getBoundingClientRect().bottom>0||end.getBoundingClientRect().top<innerHeight||document.querySelector('.quiz')?.getBoundingClientRect().top<innerHeight&&document.querySelector('.quiz').getBoundingClientRect().bottom>0}
 document.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",sticky)); sticky();window.addEventListener('scroll',sticky,{passive:true});window.addEventListener('resize',sticky);
}
const start=document.querySelector('#start');
if(start){
 const box=document.querySelector('#test');
 const questions=[
 ['Er I enige om, hvilke kunder I vil prioritere først?','Vælg fem kunder, I gerne vil have flere af. Find én fælles egenskab, og brug den til at udpege de næste tre, I vil kontakte.','marked'],
 ['Ved I, hvor i salget de gode dialoger går i stå?','Gennemgå ti tabte salg. Markér, hvor dialogen stoppede, og afprøv en ny opfølgning på de næste fem muligheder.','salg'],
 ['Ved I, hvor kunderne har brug for ekstra hjælp?','Følg en kunde fra første henvendelse til levering. Notér, hvor kunden skal gentage sig, og fjern én gentagelse.','processer'],
 ['Har jeres vigtigste initiativer en ansvarlig og en deadline?','Vælg én idé på næste møde. Aftal, hvem der tager første skridt, og hvornår resten af holdet hører, hvad der skete.','synlighed'],
 ['Følger I op på, om jeres ændringer virker?','Vælg et tal, fx svartid. Notér niveauet i dag, test én ændring, og sammenlign igen om to uger.','processer']
 ];
 let answers=[];
 function show(){
 const n=answers.length;
 let html;
 if(n<5){
 html='<div class="k">Spørgsmål '+(n+1)+' af 5</div><h3 tabindex="-1">'+questions[n][0]+'</h3><div class="actions">'+['Ja','Delvist','Nej'].map((a,i)=>'<button data-value="'+i+'">'+a+'</button>').join('')+'</div>'+(n?'<button class="back">Tilbage</button>':'');
 }else{
 track('done');
 const top=[0,1,2,3,4].sort((a,b)=>answers[b]-answers[a]).slice(0,3);
 html='<h3 tabindex="-1">'+(answers.every(x=>x===0)?'I har styr på grundlaget. Prøv tre små eksperimenter.':'Her ville jeg starte')+'</h3><ol>'+top.map(i=>'<li>'+questions[i][1]+'</li>').join('')+'</ol><a class="more" href="sparring.html#'+questions[top[0]][2]+'">Se, hvordan jeg kan hjælpe →</a><div class="actions">'+document.querySelector('template').innerHTML+'</div><button class="back">Ret sidste svar</button><button class="back" data-reset>Start forfra</button>';
 }
 box.innerHTML=html;box.querySelector('h3').focus({preventScroll:true});box.scrollIntoView({block:'nearest'});stickyQuiz();
 }
 function stickyQuiz(){document.querySelector('aside').hidden=true}
 start.onclick=()=>{track('start');start.hidden=true;show()};
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-reset'))answers=[];
 else if(b.hasAttribute('data-value'))answers.push(Number(b.dataset.value));
 else answers.pop();show()};
}
const form=document.querySelector('form');
if(form){

    const submit = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');

    if (form.getAttribute('method') === 'post') form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submit.disabled) return;

      const fields = new FormData(form);
      const endpoint = new URL(form.action);
      endpoint.pathname = '/ajax' + endpoint.pathname;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

      submit.disabled = true;
      status.textContent = 'Sender din forespørgsel …';

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: fields,
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || (result.success !== true && result.success !== 'true')) {
          throw new Error('Form submission failed');
        }

        track('form');form.reset();
        status.textContent = 'Tusinde tak for din besked - det sætter jeg stor pris på. Jeg vender tilbage hurtigst muligt';
      } catch {
        status.textContent = 'Jeg kunne ikke bekræfte afsendelsen. Du kan prøve igen eller skrive til roliggaard@gmail.com.';
      } finally {
        clearTimeout(timeout);
        submit.disabled = false;
      }
    });
  }

  