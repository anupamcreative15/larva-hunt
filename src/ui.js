import {sections,scheme,key,combo,movement,looking} from './bindings.js'
import {tools,stations,stages} from './missions.js'
const shapes={
keys:'<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M5 12h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1m3.5 0h.1M8 15h8"/>',
access:'<circle cx="12" cy="4" r="2"/><path d="M3 8l9 1 9-1M12 9v5M7 22l5-8 5 8"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17v.1"/>',
plus:'<path d="M4 12h16M12 4v16"/>',

play:'<path fill="currentColor" d="M6 3L21 12L6 21Z"/>',
demo:'<path d="M6 3H18V9Q18 16 12 16Q6 16 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V21M8 21H16"/>',
how:'<path d="M2 5Q8 2 12 6Q16 2 22 5V20Q16 17 12 21Q8 17 2 20ZM12 6V21"/>',
settings:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 12 12)" stroke-width="3.6" d="M12 2V4"/>').join(''),
credits:'<circle cx="12" cy="12" r="10"/><path d="M12 11V17M12 7V7.5"/>',
volume:'<path d="M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q27 12 19 20"/>',
mute:'<path d="M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15"/>',
full:'<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',
shield:'<path d="M12 2L21 6Q21 18 12 22Q3 18 3 6ZM8 11L11 14L16 9"/>',
energy:'<path fill="currentColor" d="M14 2L4 14H11L10 22L20 9H13Z"/>',
risk:'<path d="M12 2L23 21H1ZM12 9V13M12 17V17.1"/>',
1:'<path d="M5 13L3 9L13 4L17 13L13 15L15 21L10 22L8 16L5 17ZM18 3L20 1M19 7H23M6 9L9 15"/>',
2:'<circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M6 10Q6 6 10 6"/>',
3:'<path d="M8 9H18V21H8ZM11 9V5H15V9M10 4H16M5 3L3 2M5 6L2 7M8 13H18"/>',
4:'<path d="M9 2H15V6L18 10V20Q18 22 16 22H8Q6 22 6 20V10L9 6ZM9 6H15M6 12H18M6 18H18"/>',
6:'<ellipse cx="14" cy="9" rx="7" ry="8"/><path d="M10 15L4 22M11 3V15M14 1V17M17 3V15M8 6H20M7 9H21M8 12H20"/>',
5:'<rect x="6" y="7" width="12" height="15" rx="2"/><path d="M8 7V1M11 11H15M10 15H14M10 18H14M14 4H16"/>',
arrow:'<path stroke-width="3" d="M8 5L15 12L8 19"/>'
}
export const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+shapes[name]+'</svg>'
export const btn=(id,text,kind='')=>'<button type="button" class="'+kind+'" data-act="'+id+'">'+text+'</button>'
export const imagePath=name=>globalThis.LH_ART?.[name]||'art/'+name+'.webp'
export const cap=t=>'<kbd>'+t+'</kbd>'
const link=(id,symbol,text,kind='')=>btn(id,icon(symbol)+'<span>'+text+'</span>'+icon('arrow'),'row '+kind)
const picture=name=>'<img class="feature" src="'+imagePath(name)+'" alt="">'
export const footerBack=()=>btn('back','Back','back')
export function menu(s,save,local){
 const top=save?link('continue','play','Continue <small>'+save.sites.filter(t=>t.done).length+' / 8 safe</small>','primary'):''
 return '<div class="landscape"></div><div class="glints">'+Array.from({length:21},(_,i)=>'<i style="left:'+i*37%99+'%;top:'+i*83%100+'%;animation-delay:-'+i*.81+'s"></i>').join('')+'</div>'+
 '<section class="title"><header><h1 aria-label="Larva Hunt"><span>LARVA</span><b>HUNT</b></h1><div class="tag">Small hero. Big mission.</div></header>'+
 '<nav aria-label="Main menu">'+top+link('new',save?'plus':'play','New game',save?'':'primary')+
 link('demo','demo','Jury demo <small>2–3 min</small>')+
 link('help','how','Help &amp; support')+
 '<div class="pair">'+btn('controls',icon('keys')+'Controls')+btn('access',icon('access')+'Accessibility')+'</div>'+
 '<div class="pair">'+btn('settings',icon('settings')+'Settings')+btn('credits',icon('credits')+'Credits')+'</div></nav></section>'+
 '<div class="corner"><button data-act="sound" title="Toggle sound" aria-label="'+(s.mute?'Unmute sound':'Mute sound')+'">'+icon(s.mute?'mute':'volume')+'</button>'+(document.fullscreenEnabled?'<button data-act="full" title="Toggle full screen" aria-label="Toggle full screen">'+icon('full')+'</button>':'')+'</div>'+
 '<div class="navhelp">'+(local?'<span>'+cap('↑')+cap('↓')+' Navigate</span><span>'+cap('Enter')+' Select</span>':'Local storage unavailable · Progress lasts until you close the page')+'</div>'
}
export function panel(title,body,buttons=footerBack(),kind=''){
 return '<div class="shade"><section aria-labelledby="heading" class="panel '+kind+'"><h2 id="heading">'+title+'</h2><div class="copy">'+body+'</div>'+(buttons?'<footer>'+buttons+'</footer>':'')+'</section></div>'
}
export function setup(existing){
 return panel('Choose your start',picture('ready6')+
 '<p>Secure eight sites before dusk. You have 8 minutes on Normal or 12 on Easy. At the tank and drain, stay back and radio an adult.</p>'+
 (existing?'<p class="warning">Starting either route replaces your saved campaign. Go back to continue it.</p>':'')+
 '<div class="options">'+link('guided','how','Guided start <em>Watch or skip the story, then learn at the bucket.</em>','primary')+
 link('quick','play','Explore on my own <em>Jump straight into the neighbourhood.</em>')+'</div>',footerBack()+btn('controls',icon('keys')+'Controls'),'setup')
}
export function pausePanel(g){
 return panel('Mission paused','<p class="lead">'+(g.demo?'Jury demo':'Campaign')+' · '+g.done+' / '+g.sites.length+' safe · '+(g.site?.name||g.goal?.name||'Neighbourhood')+'</p>'+
 '<div class="pausebuttons">'+btn('resume',icon('play')+'Resume','primary wide')+
 btn('map','Map & objectives')+btn('inventory','Utility belt')+btn('help','Help & support')+btn('controls','Controls')+btn('access','Accessibility')+btn('settings','Settings')+
 btn('unstuck','Return to courtyard')+btn('restart','Restart mission')+btn('diagnostics','AI diagnostics')+
 btn('quit',g.demo?'Quit to title':'Save & quit')+'</div>', '', 'pausePanel')
}
export function help(s,live){
 return panel('Help & support','<p>On a phone, drag the joystick to walk and swipe with your other thumb to look. Tap Stick right or Stick left to swap sides. Select a tool on the bottom toolbar, then tap its action. Release to stop. On desktop, hold Walk and slide sideways to steer or drag the scene to look. Inspect standing water, tap larvae and finish the cleanup. Click outside the circle or select Leave to exit inspection. Tap a tool to equip it, then tap the scene to use it. Tap attacking mosquitoes to zap them before they bite. Walking and swinging drain energy. Rest or drink to recover. Below 20 energy you slow down. Repellent protects for 40 seconds. A bite starts a 60-second countdown. Use Water or Repellent to cancel it. This is a game rule only. Neither treats a real bite. Securing every site wins the mission.</p>'+
 '<div class="options">'+link('lesson0','how','How to play <em>A five-step introduction to the mission</em>','primary')+
 link('controls','keys','Controls <em>'+scheme(s.keys)+' · View and remap keys</em>')+
 '<div class="pair">'+btn('inventory','Tool guide')+btn('access','Accessibility')+'</div>'+
 link('trouble','help','Stuck or need help?')+'</div>',footerBack()+(live?'':btn('replay','Replay story')))
}
export function lesson(p,i){
 const k=a=>cap(key(p.keys,a))
 const pages=[
 ['Find the water','ready6','Follow the gold marker to the orange bucket. Move with '+cap(combo(p.keys,movement))+' and look with '+cap(combo(p.keys,looking))+' or the mouse.','Open the map with '+k('KeyM')+' or ask for a hint with '+k('KeyH')+'.'],
 ['Inspect a container','ready1','Walk close enough for the Inspect prompt, then press '+k('KeyE')+'. Each moving wriggler is a larva. Press '+k('KeyQ')+' to leave.','Select the scanner with '+k('Digit2')+' and press '+k('use')+' to mark nearby water.'],
 ['Aim and fire','ready3','Equip Pulse with '+k('Digit1')+'. Aim at one larva or press '+k('track')+' to track it. Press '+k('use')+' or click to fire.','A miss costs one charge. Keep aiming at the remaining larvae. Press '+k('KeyR')+' in the lens to recharge.'],
 ['Finish prevention','win2','After your last hit, water is still there. Press '+k('KeyE')+' to finish the cleanup with an adult. Only then does the site count.','At a tank or drain, survey with '+k('KeyE')+', equip the radio with '+k('Digit5')+' and call an adult with '+k('use')+'.'],
 ['Protect the gali','win6','Secure every site before time or hearts run out. Use repellent, rest in shade and refill supplies at a blue station with '+k('KeyR')+'.','Press '+k('KeyP')+' to pause or restart. After either ending, review the map or try again.']
 ]
 const [title,img,a,b]=pages[i]
 return panel(title,'<p class="eyebrow">How to play · '+(i+1)+' of 5</p>'+picture(img)+'<p>'+a+'</p><p>'+b+'</p>',
 footerBack()+(i?btn('lesson'+(i-1),'Previous'):'')+(i<4?btn('lesson'+(i+1),'Next '+icon('arrow'),'primary'):btn('back','Finish guide','primary')),'lesson')
}
export function trouble(s){
 const k=a=>cap(key(s.keys,a))
 return panel('Quick fixes',
 '<h3>Can’t look around?</h3><p>Use '+cap(combo(s.keys,looking))+' or drag on the scene. If the cursor is free in the lens, point directly at a larva.</p>'+
 '<h3>Having trouble aiming?</h3><p>Press '+k('track')+' to follow a larva and '+k('use')+' to fire. Choose Easy or automatic tracking in Accessibility.</p>'+
 '<h3>Lost or stuck?</h3><p>Use '+k('KeyH')+' for a hint or '+k('KeyM')+' for the map. From Pause, choose Return to courtyard to keep your progress.</p>'+
 '<h3>Missing your save?</h3><p>Open the same file and browser profile. Private browsing, moving the file or clearing local data can remove access to a save. Jury runs are separate.</p>'+
 '<h3>Slow or silent?</h3><p>Select Low graphics in Settings. Check mute, master volume and browser sound. Narration needs a local English voice. Captions are always on.</p>')
}
export function settings(s,access=false){
 const range=(k,label,min=0,max=100)=>'<label>'+label+'<input type="range" min="'+min+'" max="'+max+'" value="'+s[k]+'" name="'+k+'"><output>'+s[k]+'</output></label>'
 const select=(k,label,list)=>'<label>'+label+'<select name="'+k+'">'+list.map(a=>'<option '+(s[k]===a?'selected':'')+'>'+a+'</option>').join('')+'</select></label>'
 const check=(k,label)=>'<label>'+label+'<input type="checkbox" name="'+k+'" '+(s[k]?'checked':'')+'></label>'
 const body=access?
  '<h3>Reading & display</h3>'+select('textSize','Text size',['Small','Medium','Large','Extra large'])+range('scale','Interface scale (%)',85,125)+select('theme','Colour theme',['Sunrise','Lagoon','Orchid'])+check('contrast','High contrast')+check('focus','Strong focus outline')+check('reduced','Reduce motion')+
  '<h3>Playing</h3>'+select('difficulty','Difficulty',['Normal','Easy'])+check('hints','More location markers')+check('showKeys','Show active keys')+check('trackAssist','Auto-track with the Pulse')+check('zoomToggle','Toggle zoom instead of holding')+check('sprintToggle','Toggle sprint instead of holding')+
  '<p>Easy slows larvae and reduces exposure. Tracking follows a target. You choose when to fire.</p>':
  '<h3>Camera & graphics</h3>'+select('quality','Graphics',['Low','Medium','High'])+range('sens','Mouse sensitivity',15,220)+range('fov','Field of view',52,94)+
  '<h3>Sound & story</h3>'+check('mute','Mute all sound')+range('master','Master volume')+range('music','Music')+range('fx','Sound effects')+
  check('auto','Auto-advance story')+check('narrate','Read captions aloud')+'<p>Captions stay on. Narration uses a local English voice when available.</p>'
 return panel(access?'Accessibility':'Settings',body,btn('back','Done','primary')+btn(access?'controls':'access',access?'Controls':'Accessibility'),'form')
}
export function controls(p,msg=''){
 const b=p.keys
 let html='<div class="scheme"><div>Layout <b>'+scheme(b)+'</b></div>'+btn('wasd','WASD')+btn('arrows','Arrows')+'</div>'+
 '<p>Select an action and press its new key. In menus, use arrows or Tab to move, Enter or Space to select, and Esc to go back.</p>'+
 '<p class="feedback" role="status">'+msg+'</p>'
 for(let [title,actions] of sections){
  html+='<h3>'+title+'</h3><div class="bindgrid">'+Object.entries(actions).map(([a,name])=>btn('bind-'+a,name+cap(key(b,a)),'binding')).join('')+'</div>'
 }
 html+='<p>Drag to look. Tab selects the belt, then use arrows to equip and Enter to use. Left click uses the tool, right click zooms. Esc always pauses. Tab and Esc stay available for navigation.</p>'
 return panel('Controls',html,btn('back','Done','primary')+btn('reset','Reset keys'),'controls')
}
export function inventory(p){
 const k=a=>cap(key(p.keys,a))
 const guide=['',
  'Aim and fire with '+k('use')+'. Use '+k('track')+' to track a larva and '+k('zoom')+' for a closer look. Recharge with '+k('KeyR')+'.',
  'Press '+k('use')+' to mark nearby water for 12 seconds. Inspect with '+k('KeyE')+'.',
  'With adult guidance, press '+k('use')+' for 40 seconds of protection. Refill at a blue station.',
  'Use '+k('use')+' to restore energy. Press '+k('KeyR')+' at a blue station to refill.',
  'Survey a hazard with '+k('KeyE')+'. Select the radio, then press '+k('use')+' to call an adult.',
  'A swing kills nearby mosquitoes and costs 8 energy. Tap a flying attacker for an instant swing.'
 ]
 return tools.slice(1).map((t,i)=>'<p class="toolrow">'+icon(i+1)+'<span><b>'+k('Digit'+(i+1))+' '+t+'</b><br>'+guide[i+1]+'</span></p>').join('')
}
export function map(g){
 const mark=(x,z,label,cls)=>'<b class="'+cls+'" style="left:'+((x+16)/32*100)+'%;top:'+((z+19)/38*100)+'%">'+label+'</b>'
 return '<div class="mapwrap"><div class="map"><div class="park"></div><div class="roof"></div><div class="steps"></div><div class="homeL"></div><div class="homeR"></div>'+
 g.sites.map((s,i)=>mark(s.x,s.z,s.done?'✓':i+1,s.done?'cleared':'')).join('')+stations.map(p=>mark(...p,'+','supply')).join('')+
 mark(g.p.x,g.p.z,'<span style="transform:rotate('+-g.p.yaw+'rad)">▲</span>','you')+'</div><div>'+
 g.sites.map((s,i)=>'<div class="task '+(s.done?'done':'')+'"><b>'+(s.done?'✓':i+1)+' · '+s.name+'</b><br>'+s.zone+' · '+(s.done?'Safe':s.inspected?'Surveyed':'Open')+'</div>').join('')+
 '<p>▲ You &nbsp; + Supplies<br>Striped path to terrace</p></div></div>'
}
export function results(g){
 let info='<div class="stats">'+g.done+' / '+g.sites.length+' secured · '+g.hits+' larvae killed · '+g.kills+' mosquitoes killed · '+Math.round(100*g.hits/(g.shots||1))+'% accuracy · '+Math.floor(g.time/60)+'m '+Math.floor(g.time%60)+'s</div>'
 return panel(g.won?'Gali secured!':'Try again, Avi',info+'<p>'+(g.won?'Small actions can protect an entire community.':g.reason+'. Getting ill is never your fault. Try using protection and asking for help early.')+'</p>'+
 '<p>Infected mosquitoes can spread dengue through bites. Larvae cannot infect you directly. The Pulse and meters are fictional.</p><p>Ask an adult to check, empty and scrub containers weekly and cover stored water. Leave hazards to adults. Anyone feeling ill should seek medical care. Prevention cannot cure dengue.</p>',
 btn('retry',g.won?'Play again':'Retry mission','primary')+btn('review',g.won?'Review sites':'Review missed objectives')+btn('menu','Main menu'))
}
export function storyMarkup(slides,n,label,auto,replay){
 const [image,title,caption]=slides[n],last=n===slides.length-1
 return '<div class="film"><img alt="" src="'+(globalThis.LH_ART?.[image]||'art/'+image+'.webp')+'"><div class="filmTop"><b>'+label+' &nbsp; • &nbsp; '+(n+1)+' / '+slides.length+'</b>'+btn('skip',replay?'Close story':label==='The promise'?'Skip story':'Skip story')+'</div>'+
 '<div class="caption"><h2>'+title+'</h2><p>'+caption+'</p><div class="track"><i style="width:'+100*(n+1)/slides.length+'%"></i></div><footer>'+(n?btn('prev','‹ Previous'):'')+btn('auto',auto?'Auto on':'Auto off')+
 btn('next',last?replay?'Back to title':(label==='The promise'?'Start mission':'Prevention tips'):'Next ›','primary')+'</footer></div></div>'
}
export function status(g){
 const s=g.site||g.near||g.sites.find(a=>!a.done)
 return ['RULE-BASED AI   /   '+g.key('F3'),g.state+'  '+Math.floor(g.time)+'s',g.decision+'   speed ×'+g.pace.toFixed(2)+'   pressure ×'+g.pressure.toFixed(2),
 'Accuracy '+Math.round(100*g.hits/(g.shots||1))+'%  ·  misses '+g.misses,'Stuck '+Math.floor(g.time-g.progress)+'s  ·  errors '+g.errors,
 'Open '+(g.sites.length-g.done)+'   stamina '+Math.ceil(g.energy)+'   guard '+Math.ceil(g.guard),s?.name,
 s?.done?'Secured':stages[s?.stage]+' → '+Math.ceil(s?.left)+'s (compressed)',
 'Adult  '+s?.adult.state,'Larvae  '+(s?.larvae.map(l=>l.state).join(' ')||'—'),g.decision==='Assist'?'Slower targets + guidance':g.key('KeyH')+'  Contextual hint'].join('\n')
}
export function prevention(){
 const cards=[
  ['loss1','Check water weekly','With an adult, empty and scrub buckets and plant trays once a week. Turn unused containers upside down.'],
  ['ready4','Cover up','Wear a loose, long-sleeved shirt and long trousers to help prevent mosquito bites.'],
  ['intro6','Use repellent safely','Ask an adult to help you apply mosquito repellent before going outdoors. Follow the instructions on the label.']
 ]
 return '<section class="prevention"><header><small>LARVA HUNT</small><h2>How to prevent mosquito bites</h2></header><div class="tips">'+cards.map(([pic,title,copy])=>'<article><img alt="" src="'+imagePath(pic)+'"><h3>'+title+'</h3><p>'+copy+'</p></article>').join('')+'</div><footer><p>These steps help prevent dengue and other mosquito-borne diseases. If you feel ill, tell an adult and seek medical care.</p>'+btn('scores','See results','primary')+'</footer></section>'
}
