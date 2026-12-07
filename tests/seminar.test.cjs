const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'..'),M=require('../phd-newsvendor/model.js');
const near=(a,b,t=1e-4)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`);
function course(){const c=vm.createContext({});for(const f of ['model.js','source.js','extra-cases.js','cases.js','theory.js','readings.js','slides.js','learning.js'])vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor',f),'utf8'),c);return vm.runInContext('({slides:PHD_SLIDES,extra:PHD_EXTENSIONS,full:seminarSlides(true),chapters:PHD_CHAPTERS,cases:seminarCases,solutions:PHD_SOLUTIONS})',c);}
test('the public seminar has five self-contained cases and a solution for every part',()=>{
 const c=course();
 const expected={matt:['Relay Studio',3],banking:['HarborFresh',4],eloise:['Tidepool Florals',2],electricity:['Meridian Archive',2],energy:['Cedar Labs',7]};
 assert.deepEqual(Object.keys(c.cases).sort(),Object.keys(expected).sort());
 for(const [id,[name,count]] of Object.entries(expected)){
  assert.ok(c.cases[id].title.startsWith(name));
  assert.ok(c.cases[id].context.length>100);
  assert.equal(c.cases[id].questions.length,count);
  assert.equal(c.solutions[id].length,count);
 }
 const studentText=[...c.full.flatMap(s=>[s.title,s.section,s.content,...s.hints.map(h=>h.label+' '+h.content)]),
   ...Object.values(c.solutions).flat(),...Object.values(c.cases).flatMap(c=>[c.title,c.context,...c.questions])].join(' ');
 assert.doesNotMatch(studentText,/Matt Herron|Investment Clothiers|overcoats?|Banking Crisis|TARP|Eloise|redemptions|pipeline capacity|LNG capacity/i);
});
test('both core case walkthroughs retain their saved locations and learning sequence',()=>{
 const c=course(),ids=c.slides.map(s=>s.id);
 for(const id of ['matt-setup','matt-inputs','matt-profit-question','matt-payoff','matt-profit','matt-costs','matt-cdf','matt-normal','matt-moments','matt-quantile','matt-performance','banking-setup','banking-financing','banking-costs','banking-order','banking-performance','banking-pooling-question','risk-pooling','banking-pooling','banking-service'])assert.ok(ids.includes(id),`missing core case step ${id}`);
 assert.match(c.cases.matt.questions[2],/same mean and standard deviation/);
 assert.match(c.cases.banking.questions[2],/independent demand/);
 assert.match(c.cases.banking.questions[3],/97\.5%/);
 const averages=c.slides.find(s=>s.id==='averages').content;
 assert.match(averages,/<td>6<\/td><td>21<\/td><td>15<\/td>/);
 assert.ok(ids.includes('service-probability'));
});
test('the two supplied QR forms remain on the final slide in both modes',()=>{
 const c=course();assert.equal(c.slides.at(-1).id,'closing');assert.equal(c.full.at(-1).id,'closing');
 assert.equal(c.full.length,c.slides.length+c.extra.length);
 const html=c.slides.at(-1).content;
 assert.match(html,/Teaching feedback/);assert.match(html,/Seminar attendance/);
 const urls=[...html.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]);assert.equal(urls.length,2);assert.notEqual(urls[0],urls[1]);
 for(const m of html.matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(path.join(base,'phd-newsvendor',m[1])));
});
test('jersey payoff table and discrete optimizer agree with independent scenario enumeration',()=>{
 const {demand,probabilities,retail,purchase,salvage}=M.jerseys;
 const exact=q=>[80,120,160,200].reduce((sum,d,i)=>sum+[.15,.35,.35,.15][i]*(d>=q?36*q:60*d-24*q),0);
 [2880,3960,4200,3600].forEach((v,i)=>near(exact(demand[i]),v));
 for(let q=0;q<=350;q++){
  near(M.discrete(q,demand,probabilities,retail,purchase,salvage).profit,exact(q));
  assert.ok(exact(q)<=4200+1e-8);
 }
 near(M.discrete(160,demand,probabilities,retail,purchase,salvage).service,.85);
 near(exact(160)-exact(149),66);
});
test('matched normal order and performance agree with independent NormalDist reference values',()=>{
 const sd=Math.sqrt(1360),a=M.optimalNormal(140,sd,.60,90,54,30);
 near(a.q,149.342979522);near(a.shortage,10.510416844);near(a.profit,4185.143481,.001);
 assert.ok(M.normal(149,140,sd,90,54,30).profit>M.normal(150,140,sd,90,54,30).profit);
 near(M.loss(-.32),.5791955932641641,1e-7);
 assert.throws(()=>M.quantile(0),RangeError);
});
test('jersey normal payoff agrees with independent numerical quadrature',()=>{
 let total=0;const step=.005,q=149,sd=Math.sqrt(1360);
 for(let d=-200;d<500;d+=step){
  const x=d+step/2,density=Math.exp(-.5*((x-140)/sd)**2)/(sd*Math.sqrt(2*Math.PI));
  total+=M.profit(q,x,90,54,30)*density*step;
 }
 near(M.normal(q,140,sd,90,54,30).profit,total,.003);
});
test('storage reservations, pooling and service target agree with independent reference values',()=>{
 const a=M.reservation(),b=M.reservation(1600,120*Math.SQRT2);
 near(a.q,769.598347624);near(a.cost,15790.83312059,.001);near(b.q,1557.00557089);
 near(b.cost,30766.935062,.001);near(2*a.cost-b.cost,814.731179,.002);
 const cost=q=>18*q+30*M.normal(q,800,120).shortage;
 for(let q=700;q<=850;q++)assert.ok(cost(770)<=cost(q));
 near(800+120*M.quantile(.975),1035.195678,.001);
 assert.ok(M.cdf((1035-800)/120)<.975 && M.cdf((1036-800)/120)>.975);
});
test('the optional solutions report the implemented quantities, costs and contract threshold',()=>{
 const s=course().solutions;
 for(const [id,parts] of Object.entries({
  eloise:[['48 bouquets','$320.00'],['45 bouquets','$318.20','$1.80']],
  electricity:[['6,400 automated','3,600 slots'],['1,080 pages','5,920 pages','$2,552','$1,164','$3,716']],
  energy:[['1,225 daily slots'],['93.06%'],['$21,439.96'],['1,211 daily slots'],['97.05%'],['$21,793.78'],['Choose the referral network','$353.81']]
 })){
  parts.forEach((values,i)=>values.forEach(value=>assert.ok(s[id][i].includes(value),id+' '+value)));
 }
});
test('student session preserves the core sequence and keeps optional material separate',()=>{
 const c=course();assert.equal(c.slides.length,48);
 for(const chapter of c.chapters)assert.ok(c.slides.some(s=>s.id===chapter.start));
 const ids=[...c.slides,...c.extra].map(s=>s.id);assert.equal(new Set(ids).size,ids.length);
 assert.ok(c.extra.every(s=>!c.slides.some(core=>core.id===s.id)));
 for(const s of [...c.slides,...c.extra]){assert.ok(!('notes' in s));assert.ok(!('minutes' in s));}
});
test('beginner prerequisites precede their use in exercises and research',()=>{
 const c=course(),at=id=>{const i=[...c.slides,...c.extra].findIndex(s=>s.id===id);assert.ok(i>=0,`missing ${id}`);return i;};
 for(const [before,after] of [['newsvendor-problem','notation'],['notation','profit-objective'],['sales-leftover-shortage','profit-objective'],['demand-cdf','critical-ratio'],['underage-overage','critical-ratio'],['critical-ratio','discrete-rule'],['normal-distribution','normal-quantile'],['normal-quantile','normal-table'],['expected-performance','normal-loss'],['normal-loss','matt-performance'],['discrete-rule','matt-cdf'],['reactive-capacity','banking-costs'],['risk-pooling','banking-pooling'],['banking-performance','exercises-to-research'],['exercises-to-research','behavior'],['behavior','action-attention'],['action-attention','research-question'],['research-question','research-frontier']])assert.ok(at(before)<at(after),`${before} must precede ${after}`);
 for(const id of ['newsvendor-problem','notation','unit-economics','sales-leftover-shortage','profit-objective','demand-cdf','underage-overage','critical-ratio','discrete-rule','normal-distribution','normal-quantile','normal-table','expected-performance','normal-loss','averages'])assert.ok(c.slides.some(s=>s.id===id),`${id} remains in the beginner core`);
 for(const id of ['proof-loss','proof-optimum','double-marginalization','supply-chain-contracts'])assert.ok(c.extra.some(s=>s.id===id));
 for(const page of ['index.html','present.html']){
  const html=fs.readFileSync(path.join(base,'phd-newsvendor',page),'utf8');
  assert.ok(html.indexOf('theory.js')<html.indexOf('slides.js'));
  assert.ok(html.indexOf('readings.js')<html.indexOf('slides.js'));
 }
});
test('all authored formulas render with KaTeX',()=>{
 const katex=require('../vendor/katex/katex.min.js'),c=course();
 const html=[...c.slides,...c.extra].flatMap(s=>[s.content,...s.hints.map(h=>h.content)]).concat(Object.values(c.solutions).flat()).join('\n');
 let count=0;for(const m of html.matchAll(/\\\(([\s\S]*?)\\\)/g)){katex.renderToString(m[1],{throwOnError:true});count++;}assert.ok(count>30);
});
test('student pages offer contextual support without presenter-only controls',()=>{
 const c=course(),all=[...c.slides,...c.extra];
 for(const id of ['newsvendor-problem','underage-overage','critical-ratio','discrete-rule','normal-loss','matt-profit-question','banking-financing','banking-performance','risk-pooling','behavior'])assert.ok(all.find(s=>s.id===id).hints.length>0,`missing student support for ${id}`);
 const page=fs.readFileSync(path.join(base,'phd-newsvendor/present.html'),'utf8');
 assert.doesNotMatch(page,/id="(?:help-btn|notes-btn|teaching-notes|pacing)"/);
 assert.doesNotMatch(all.map(s=>s.content).join('\n'),/Adapted from|Teaching notes|Timings are planning/);
 for(const file of ['index.html','present.html'])assert.match(fs.readFileSync(path.join(base,'phd-newsvendor',file),'utf8'),/learning\.js/);
 const workbook=fs.readFileSync(path.join(base,'phd-newsvendor/workbook.js'),'utf8');assert.match(workbook,/learningDetails/);assert.doesNotMatch(workbook,/c\.minutes|session-timing/);
});
test('new worked illustrations distinguish coverage, fill rate and marginal profit',()=>{
 const s=M.discrete(100,[100,200],[.5,.5],1,0,0);near(s.sales,100);near(s.mean,150);near(s.service,.5);near(s.sales/s.mean,2/3);
 const shirt=q=>M.discrete(q,M.jerseys.demand,M.jerseys.probabilities,90,54,18).profit;
 for(let q=120;q<=160;q++)near(shirt(q),shirt(120));
 assert.ok(shirt(119)<shirt(120) && shirt(161)<shirt(160));
});
test('public pages preserve MBA auth and load only the standalone seminar cases',()=>{
 for(const file of ['index.html','present.html']){const html=fs.readFileSync(path.join(base,'phd-newsvendor',file),'utf8');assert.doesNotMatch(html,/js\/(config|content|app)\.js|type="password"/);assert.match(html,/source\.js/);}
 const adapter=fs.readFileSync(path.join(base,'phd-newsvendor/seminar.js'),'utf8');assert.doesNotMatch(adapter,/sessionStorage\.|localStorage\.|fetch\(|XMLHttpRequest|sendBeacon/);
 assert.match(fs.readFileSync(path.join(base,'index.html'),'utf8'),/href="phd-newsvendor\/index\.html"/);
 assert.match(fs.readFileSync(path.join(base,'js/app.js'),'utf8'),/sessionCards \+ phdCard \+ gameCard/);
});
test('local assets and document links in both public pages resolve',()=>{
 for(const name of ['index.html','present.html']){const file=path.join(base,'phd-newsvendor',name),html=fs.readFileSync(file,'utf8');for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){if(/^(https?:|#|mailto:)/.test(m[1]))continue;const rel=decodeURI(m[1].split(/[?#]/)[0]);assert.ok(fs.existsSync(path.resolve(path.dirname(file),rel)),m[1]);}}
});
test('polished content keeps max notation and preserves meaningful punctuation',()=>{
 const c=course(),html=[...c.full].flatMap(s=>[s.content,...s.hints.map(h=>h.content)]).concat(Object.values(c.solutions).flat()).join('\n');
 assert.doesNotMatch(html,/\)\^\+|⁺|x\^\+/);assert.match(html,/\\max\(0,D-Q\)/);
 assert.doesNotMatch(html,/\\\([^]*?<C_[^]*?\\\)/);
 const opening=c.slides[0].content;assert.match(opening,/assets\/insead-logo\.png/);assert.doesNotMatch(opening,/Foundations|Original cases|POM Tutorials|PhD Session/);
 const ctx=vm.createContext({});for(const f of ['model.js','source.js','extra-cases.js','cases.js','theory.js','readings.js','slides.js'])vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor',f),'utf8'),ctx);
 assert.equal(vm.runInContext(`cleanSlideCopy('<p>CR = 0.7143. Compare costs.</p><li><strong>Next.</strong></li>')`,ctx),'<p>CR = 0.7143. Compare costs</p><li><strong>Next</strong></li>');
});
test('full normal reference grid agrees with independent normal approximation and symmetry',()=>{
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor/normal-tables-data.js'),'utf8'),ctx);
 const rows=vm.runInContext('NORMAL_TABLE_VALUES',ctx);assert.equal(rows.length,599);
 for(let i=0;i<599;i++){const z=(i-299)/100;near(rows[i][0],M.cdf(z),5.1e-6);near(rows[i][1],M.loss(z),5.3e-6);near(rows[i][0]+rows[598-i][0],1,1e-10);near(rows[598-i][1]-rows[i][1],z,1.1e-5);}
 near(rows[256][0],.33360,1e-9);near(rows[256][1],.65027,1e-9);near(rows[299][1],.39894,1e-9);
});
test('logo matches the supplied deck and original table pages remain available',()=>{
 const crypto=require('node:crypto');const logo=fs.readFileSync(path.join(base,'phd-newsvendor/assets/insead-logo.png'));
 assert.equal(crypto.createHash('sha256').update(logo).digest('hex'),'7f445915e3a5731c4326e261ad7a7e1322f82697b82c0c28734104ddf769624f');
 for(const n of [1,2])assert.ok(fs.readFileSync(path.join(base,`phd-newsvendor/assets/normal-table-${n}.pdf`)).subarray(0,5).equals(Buffer.from('%PDF-')));
});

test('Normal notation is introduced before the percentile-versus-mean comparison',()=>{
 const ids=course().slides.map(s=>s.id);
 assert.ok(ids.indexOf('normal-distribution')<ids.indexOf('normal-table'));
 assert.ok(ids.indexOf('normal-table')<ids.indexOf('critical-ratio-meaning'));
 assert.ok(ids.indexOf('critical-ratio-meaning')<ids.indexOf('matt-setup'));
});
