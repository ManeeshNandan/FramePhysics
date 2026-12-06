import {lessons,challenges,challengeStart,gradeChallenge,normalizeProgress,recordQuiz,recordChallenge,achievements,academyMetrics} from './academy.js';
const storageKey='framephysics.academy.v1';
export function mountAcademy(root,{read,apply,sensor,goTo}){
 const el=(tag,props={},label)=>{const n=document.createElement(tag);Object.assign(n,props);if(label!==undefined)n.textContent=label;return n};
 let progress=normalizeProgress(null),persistent=true;
 try{progress=normalizeProgress(JSON.parse(localStorage.getItem(storageKey)||'null'))}catch{persistent=false}
 const status=el('p',{className:'hint',role:'status'}),progressBar=el('progress',{max:100,value:0}),awardList=el('p',{className:'hint'}),storageStatus=el('p',{className:'hint'});
 progressBar.setAttribute('aria-label','Academy completion percentage');
 const filter=el('select');for(const v of ['All levels','Beginner','Intermediate','Advanced'])filter.add(new Option(v,v));
 const filterLabel=el('label',{className:'equipmentField'},'Difficulty');filterLabel.append(filter);
 const lessonTitle=el('h3',{},'Lessons and quizzes'),lessonList=el('div',{className:'academyGrid'});
 const challengeTitle=el('h3',{},'Practical challenges'),challengeList=el('div',{className:'academyGrid'});
 const activePanel=el('section',{className:'academyCard',hidden:true}),activeTitle=el('h3'),activeTask=el('p'),activeHint=el('p',{className:'hint'}),activeFeedback=el('div',{role:'status'}),actions=el('div',{className:'actions'});
 const grade=el('button',{type:'button'},'Check current settings'),reset=el('button',{type:'button'},'Reset challenge'),view=el('button',{type:'button'},'Go to camera controls'),clear=el('button',{type:'button'},'Exit challenge');
 actions.append(grade,reset,view,clear);activePanel.append(activeTitle,activeTask,activeHint,actions,activeFeedback);
 const resetProgress=el('button',{type:'button'},'Reset learning progress');
 root.append(status,progressBar,awardList,storageStatus,filterLabel,lessonTitle,lessonList,challengeTitle,challengeList,activePanel,resetProgress);
 let active=null;
 function save(){try{localStorage.setItem(storageKey,JSON.stringify(progress));persistent=true}catch{persistent=false}updateSummary()}
 function updateSummary(){
  const p=achievements(progress);progressBar.value=p.percent;
  status.textContent=p.quiz+' / '+lessons.length+' lessons passed · '+p.passed+' / '+challenges.length+' challenges passed · '+p.percent+'% complete';
  awardList.textContent=p.awards.length?'Achievements: '+p.awards.join(' · '):'Complete a lesson or challenge to earn achievements.';
  storageStatus.textContent=persistent?'Progress is stored only in this browser.':'Local storage unavailable; progress is temporary for this session.';
 }
 function showActive(c){
  active=c;activePanel.hidden=false;activeTitle.textContent=c.title;activeTask.textContent=c.task;activeHint.textContent='Hint: '+c.hint;activeFeedback.textContent='Adjust aperture, focus distance, shutter speed and ISO. Keep the exercise scene fixed.';
  apply(challengeStart(c));goTo('academyActive');
 }
 activePanel.id='academyActive';
 function renderCards(){
  lessonList.replaceChildren();challengeList.replaceChildren();
  const accept=item=>filter.value==='All levels'||item.level===filter.value;
  for(const l of lessons.filter(accept)){
   const card=el('article',{className:'academyCard'}),tag=el('p',{className:'hint'},l.level+(progress.quizzes[l.id]?' · Passed':'')),heading=el('h4',{},l.title),body=el('p',{},l.body);
   const demo=el('button',{type:'button'},l.demo?'Try in simulator':'Open related lab');
   demo.addEventListener('click',()=>{if(l.demo){apply(l.demo);goTo('cameraControls')}else goTo(l.target)});
   const form=el('fieldset'),legend=el('legend',{},l.question);form.append(legend);
   for(const [i,option] of l.options.entries()){
    const lab=el('label',{className:'quizOption'}),radio=el('input',{type:'radio',name:'quiz-'+l.id,value:String(i)});lab.append(radio,document.createTextNode(option));form.append(lab);
   }
   const submit=el('button',{type:'button'},'Check answer'),feedback=el('p',{role:'status',className:'hint'});
   submit.addEventListener('click',()=>{const choice=form.querySelector('input:checked');if(!choice){feedback.textContent='Select an answer first.';return}
    const result=recordQuiz(progress,l.id,Number(choice.value));progress=result.progress;save();tag.textContent=l.level+(progress.quizzes[l.id]?' · Passed':'');feedback.textContent=(result.correct?'Correct. ': 'Try again. ')+result.explanation;
   });
   card.append(tag,heading,body,demo,form,submit,feedback);lessonList.append(card);
  }
  for(const c of challenges.filter(accept)){
   const card=el('article',{className:'academyCard'}),start=el('button',{type:'button'},'Start challenge');
   card.append(el('p',{className:'hint'},c.level+' · Best '+(progress.scores[c.id]??0)+'%'),el('h4',{},c.title),el('p',{},c.task),start);
   start.addEventListener('click',()=>showActive(c));challengeList.append(card);
  }
 }
 const fmt=(v,unit)=>typeof v==='boolean'?(v?'Yes':'No'):v===Infinity?'∞':Number.isFinite(v)?Number(v.toFixed(3))+(unit?' '+unit:''):'Unavailable';
 grade.addEventListener('click',()=>{
  if(!active)return;
  try{
   const s=read(),result=gradeChallenge(active,s,academyMetrics(s,sensor(s)));
   if(!result.changes.length){progress=recordChallenge(progress,active.id,result.score);save();renderCards()}
   activeFeedback.replaceChildren(el('p',{},result.changes.length?'Scene changed: '+result.changes.join(', ')+'. Reset the exercise before scoring.':(result.passed?'Passed — ':'Score — ')+result.score+'%'));
   const rows=el('ul',{className:'academyGoals'});
   for(const r of result.rows)rows.append(el('li',{},(r.pass?'Met: ':'Not met: ')+r.label+' — '+fmt(r.value,r.unit)+' / '+(r.op==='min'?'at least ':r.op==='max'?'at most ':'')+fmt(r.target,r.unit)));
   activeFeedback.append(rows);
  }catch(e){activeFeedback.textContent='Cannot score current settings: '+e.message}
 });
 reset.addEventListener('click',()=>{if(active)showActive(active)});
 view.addEventListener('click',()=>goTo('cameraControls'));
 clear.addEventListener('click',()=>{active=null;activePanel.hidden=true});
 filter.addEventListener('change',renderCards);
 resetProgress.addEventListener('click',()=>{if(window.confirm('Reset all locally stored lesson and challenge progress?')){progress=normalizeProgress(null);save();renderCards()}});
 updateSummary();renderCards();
}
