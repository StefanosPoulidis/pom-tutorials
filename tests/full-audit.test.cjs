const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(process.env.POM_JSDOM_PATH||'jsdom');
const root=path.join(__dirname,'..'),c={};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/content.js'),'utf8')+';globalThis.sessions=SESSIONS;',c);
const sessions=c.sessions;
const text=x=>new JSDOM(x).window.document.body.textContent;
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
const Wq=(lambdaPerHour,tauMinutes,s,cv=1)=>(tauMinutes/s)*(lambdaPerHour*tauMinutes/60/s)**(Math.sqrt(2*(s+1))-1)/(1-lambdaPerHour*tauMinutes/60/s)*cv;
// Independent Simpson integration, without calling the platform's Normal helper.
function integral(f,a,b){const n=16000,h=(b-a)/n;let y=f(a)+f(b);for(let i=1;i<n;i++)y+=(i%2?4:2)*f(a+i*h);return y*h/3;}
const density=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const cdf=z=>z<=-10?0:z>=10?1:integral(density,-10,z);
const loss=z=>integral(x=>(x-z)*density(x),z,10);

test('ceramics counts finished rework and checks every resource before and after training',()=>{
 const capacity=(a,b,d)=>Math.min(60/5,60/(a*6),60/(a*b*4),60/((1-a)*15+a*(1-b)*10+a*b*(1-d)*5));
 const before=capacity(.8,.9,.9),after=capacity(.9,.95,.95);
 near(before,12);near(after,100/9);near(before*.8*.9*.9,7.776);near(after*.9*.95*.95,9.025);
 near(100*(1-after/before),7.4074074074);
 const slides=sessions[0].teachingSlides;
 assert.match(text(slides[21].content),/Total finished-output capacity = 12/);
 assert.match(text(slides[24].content),/Total finished-output capacity ≈ 11.11/);
 assert.match(text(slides[25].content),/capacity falls 7.4%/);
 for(const i of [21,24])assert.match(slides[i].hints[1].content,/Rework/);
 for(const i of [22,23,24,25])assert.doesNotMatch(slides[i].hints[0].content,/>20%<\/text>/);
});
test('refinery cost comparisons retain precision and distinguish exact from approximate models',()=>{
 const secondW=(1/24)*(3/2)*(1/3)**(Math.sqrt(6)-1)+1/12;
 near(secondW,.09604778550853074,1e-12);
 near((.25-secondW)*30000*8-6000,30948.531478,1e-6);
 near((.25-1/7)*240000-4000,21714.2857142857);
 near((.25-1/6)*240000-4000,16000);
 for(const value of ['30,948.53','21,714.29','16,000']){
  assert.ok(sessions[1].problems[0].parts[2].solution.includes(value));
  assert.ok(sessions[1].teachingSlides[23].content.includes(value));
 }
 assert.match(sessions[1].problems[0].parts[1].solution,/exact M\/M\/2/);
 assert.match(sessions[1].teachingSlides[25].hints[1].content,/0.2 forms\/week/);
});
test('Phoenix uses its specified approximation consistently; mixture variance avoids premature rounding',()=>{
 near(Wq(6,8,3),.3244090535);near(Wq(9,16,3),17.73273957);near(Wq(12,8,2),14.47304545);near(Wq(12,8,4),.45964438);
 near(59/3-(13/3)**2,8/9);near(Math.sqrt(8/9),.94280904158);
 assert.match(sessions[4].teachingSlides[19].content,/14.47 min/);
 assert.match(sessions[4].problems[10].parts[2].solution,/14.47 min/);
 assert.match(sessions[4].problems[4].parts[1].solution,/59\/3 − \(13\/3\)² = 8\/9/);
 assert.doesNotMatch(JSON.stringify(sessions),/wait let's use|Let me recompute|31,560|22,400|16,160|1,034,837|1,053,038/);
});
test('EduJoy includes procurement once, assembly on sold kits and local rescue revenue',()=>{
 const baseline=33*18608-21.6*2742,reactive=33*20000-22*1945-21.6*2045;
 near(baseline,554836.8);near(reactive,573038);near(reactive-baseline,18201.2);
 const bShort=5000*loss(.27),bSales=20000-bShort,bLeft=21350-bSales;
 near(57*bSales-24*21350+2.4*bLeft,554837.8846,.001);
 const local=5000*loss(.02),left=20100-20000+local;
 near(33*20000-22*local-21.6*left,573033.1896,.001);
 const p=sessions[4].problems[11];assert.match(p.context,/\$1 per box/);assert.match(p.context,/\$4 per tool set/);
 assert.match(p.parts[2].solution,/554,836.80/);assert.match(p.parts[5].solution,/Total expected sales: 20,000/);
 assert.match(text(p.parts[6].solution),/24 − 20 = \$4/);
 assert.match(sessions[4].teachingSlides[21].content,/3.28%/);
});
test('combined vaccine sales and disease allocation reconcile to profit',()=>{
 const total=8-Math.sqrt(5)*loss(-1/Math.sqrt(5)),x=5-2*loss(1),y=total-x;
 near(loss(-.45),.663667113,1e-8);near(total,6.520189294,1e-8);
 near(x,4.833369059,1e-8);near(y,1.686820235,1e-8);near(30*x+25*y-71,116.171577635,1e-8);
 assert.match(sessions[4].problems[5].parts[5].solution,/116.17158/);
 assert.match(sessions[4].teachingSlides[13].content,/116.17M/);
});
test('discrete coverage, contract bands, model scope and all Energy questions are explicit',()=>{
 const hint=text(sessions[2].teachingSlides[19].hints[0].content);
 assert.match(hint,/F\(200\)=0.50/);assert.match(hint,/Actual coverage = 90%/);
 assert.match(sessions[4].problems[7].parts[1].solution,/1,875/);near(1500*1.25,1875);
 assert.match(sessions[4].problems[2].parts[2].solution,/assuming Normal/);
 const energy=sessions[3].problems[1];assert.equal(energy.parts.length,7);
 for(const [i,letter] of [...'abcdefg'].entries())assert.match(energy.parts[i].question,new RegExp('Part \\('+letter+'\\)'));
 assert.match(energy.parts[1].solution,/60.11%/);assert.match(energy.parts[4].solution,/91.43%/);
 assert.match(energy.context,/Daily capital cost/);assert.match(energy.context,/15.87%/);
 assert.match(sessions[2].problems[2].parts[1].solution,/76.43 units/);
});

test('all authored MBA math compiles and local content links resolve',()=>{
 const katex=require('../vendor/katex/katex.min.js');let math=0,links=0;
 function walk(v){if(typeof v==='string'){
  for(const m of v.matchAll(/\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g)){katex.renderToString(m[1]||m[2],{throwOnError:true,strict:'error'});math++;}
  const urls=[...v.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map(m=>m[1]);
  if(/^assets\//.test(v))urls.push(v);
  for(const href of urls){if(/^(?:https?:|mailto:|data:|#)/.test(href))continue;const f=decodeURIComponent(href.split(/[?#]/)[0]);if(!f)continue;assert.ok(fs.existsSync(path.resolve(root,f)),href);links++;}
 }else if(v&&typeof v==='object')Object.values(v).forEach(walk);}
 walk(sessions);assert.ok(math>100);assert.ok(links>20);
});

async function game({blocked=false}={}){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,'newsvendor-game.html'),'utf8'),{url:'https://example.test/newsvendor-game.html',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;await new Promise(r=>w.addEventListener('load',r,{once:true}));
 w.HTMLElement.prototype.scrollIntoView=function(){};w.requestAnimationFrame=fn=>fn();w.Math.random=()=>.4;
 if(blocked)Object.defineProperty(w,'sessionStorage',{get(){throw Error('blocked');}});
 const ctx=dom.getInternalVMContext();for(const script of w.document.querySelectorAll('script[src]')){const src=script.getAttribute('src').split('?')[0];if(src.endsWith('config.js'))continue;vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),ctx);}
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 return {w,d:w.document,errors,run:s=>vm.runInContext(s,ctx),close:()=>w.close()};
}
test('all 48 game scenarios use optimal feasible integer quantities for the actual rounded demand',async()=>{
 const p=await game(),profiles=p.run('NEWSVENDOR_PROFILES');let n=0;
 for(const profile of profiles){p.w.profile=profile;const rows=p.run('buildNewsvendorScenarios(profile)');let baseline;
  for(let i=0;i<rows.length;i++){const s=rows[i];p.w.scenario=s;const q=p.run('calculateOptimalNewsvendorOrder(scenario)'),cr=(s.sellingPrice-s.unitCost)/(s.sellingPrice-s.salvageValue);
   // D = max(0, round(Normal)). The optimum is where this discrete CDF crosses CR.
   assert.ok(cdf((q+.5-s.meanDemand)/s.demandSd)>=cr-1e-8);
   if(q>0)assert.ok(cdf((q-.5-s.meanDemand)/s.demandSd)<=cr+1e-8);
   assert.ok(q>=0&&q<=250);if(i===0)baseline=q;
   const delta=q-(i===0?s.meanDemand:baseline),tol=i===0?0:2;
   assert.equal(s.correctPrediction,Math.abs(delta)<=tol?'same':delta<0?'lower':'higher');n++;
  }
 }
 assert.equal(n,48);assert.deepEqual(p.errors,[]);p.close();
});
test('game guards inputs and duplicate submissions, completes eight rounds and resets without storage',async()=>{
 const p=await game({blocked:true});p.d.getElementById('start-game').click();
 p.d.getElementById('submit-order').click();assert.match(p.d.getElementById('prediction-error').textContent,/Predict/);
 p.d.querySelector('[name="prediction"][value="higher"]').click();const input=p.d.getElementById('order-input');
 for(const bad of ['', '-1','2.5','251']){input.value=bad;p.d.getElementById('submit-order').click();assert.equal(p.run('newsvendorState.results.length'),0);assert.equal(input.getAttribute('aria-invalid'),'true');}
 for(let i=1;i<=8;i++){
  const correct=p.run('getCurrentNewsvendorScenario().correctPrediction');p.d.querySelector(`[name="prediction"][value="${correct}"]`).click();
  input.value=p.run('calculateOptimalNewsvendorOrder(getCurrentNewsvendorScenario())');p.d.getElementById('submit-order').click();p.d.getElementById('submit-order').click();
  assert.equal(p.run('newsvendorState.results.length'),i);
  const result=p.run('newsvendorState.results.at(-1)');assert.equal(result.predictionCorrect,true);
  p.d.getElementById('next-round').click();if(i<8)assert.match(p.d.getElementById('prediction-question').textContent,/within 2 units/);
 }
 assert.equal(p.d.getElementById('game-debrief').hidden,false);assert.equal(p.run("sumNewsvendorProfit('player')"),p.run("sumNewsvendorProfit('optimal')"));
 p.d.getElementById('play-again').click();assert.equal(p.run('newsvendorState.results.length'),0);assert.equal(p.d.getElementById('game-debrief').hidden,true);
 assert.deepEqual(p.errors,[]);p.close();
});
test('game profit reconciles revenue, cost, sales, shortage and leftovers at both boundaries',async()=>{
 const p=await game();for(const q of [0,1,100,250])for(const d of [0,1,100,300]){
  const o=p.run(`calculateNewsvendorOutcome(${q},${d},NEWSVENDOR_PROFILES[0].baseline)`);
  assert.equal(o.sales+o.leftover,q);assert.equal(o.sales+o.lostSales,d);assert.equal(o.profit,10*o.sales+o.leftover-4*q);
 }p.close();
});
