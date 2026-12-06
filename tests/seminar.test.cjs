const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const base=path.join(__dirname,'..'),M=require('../phd-newsvendor/model.js');
const near=(a,b,t=1e-4)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`);
function course(){const c=vm.createContext({});for(const f of ['model.js','source.js','originals.js','cases.js','theory.js','readings.js','slides.js','learning.js'])vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor',f),'utf8'),c);return vm.runInContext('({slides:PHD_SLIDES,extra:PHD_EXTENSIONS,full:seminarSlides(true),chapters:PHD_CHAPTERS,source:PHD_SOURCE,originals:PHD_ORIGINALS,solutions:PHD_SOLUTIONS})',c);}
test('the scoped platform source snapshot preserves Sessions 3 and 4',()=>{
 execFileSync(process.execPath,[path.join(base,'scripts/build-phd-source.cjs'),'--check']);
 const c=course();assert.equal(c.source.cases.length,5);
 assert.deepEqual(Array.from(c.source.cases,x=>x.questions.length),[3,2,2,4,7]);
});
test('both selected original cases are complete in the main sequence',()=>{
 const c=course(),ids=c.slides.map(s=>s.id);
 for(const id of ['matt-setup','matt-inputs','matt-profit-question','matt-payoff','matt-profit','matt-costs','matt-cdf','matt-normal','matt-moments','matt-quantile','matt-performance','banking-setup','banking-financing','banking-costs','banking-order','banking-performance','banking-pooling-question','risk-pooling','banking-pooling','banking-service'])assert.ok(ids.includes(id),`missing core case step ${id}`);
 assert.equal(c.originals.matt.questions.length,3);assert.equal(c.originals.banking.questions.length,4);
 assert.match(c.originals.matt.context,/During a recent trip to Hong Kong/);
 assert.match(c.originals.matt.questions[2],/same mean and standard deviation/);
 assert.match(c.originals.banking.questions[2],/no more than 100 words/);
 assert.match(c.originals.banking.questions[3],/95% probability/);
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
test('Matt Herron payoff enumeration and optimum agree across all integer orders',()=>{
 const expected=[5000,9300,10800,9500];[100,200,300,400].forEach((q,i)=>near(M.discrete(q,M.mattDemand,M.mattProb,110,60,40).profit,expected[i]));
 for(let q=0;q<=500;q++){
  const independent=[100,200,300,400].reduce((a,d,i)=>a+[.1,.4,.4,.1][i]*(d>=q?50*q:70*d-20*q),0);
  near(M.discrete(q,M.mattDemand,M.mattProb,110,60,40).profit,independent);
  assert.ok(independent<=10800+1e-8);
 }
 near(M.discrete(300,M.mattDemand,M.mattProb,110,60,40).service,.9);
});
test('normal quantities match independently calculated Python NormalDist reference values',()=>{
 near(M.quantile(.95),1.6448536269514722,2e-6);
 const a=M.optimalNormal(250,Math.sqrt(6500),5/7,110,60,40);
 near(a.q,295.6282527476866,.0001);near(a.shortage,14.367415881355345,.0001);near(a.profit,10581.715833351394,.002);
 assert.ok(M.normal(296,250,Math.sqrt(6500),110,60,40).profit>M.normal(295,250,Math.sqrt(6500),110,60,40).profit);
 near(M.loss(-.32),.5791955932641641,1e-7);
 assert.throws(()=>M.quantile(0),RangeError);
});
test('normal payoff agrees with independent numerical quadrature',()=>{
 let total=0;const step=.005,q=296,sd=Math.sqrt(6500);
 for(let d=-400;d<900;d+=step){const x=d+step/2;const density=Math.exp(-.5*((x-250)/sd)**2)/(sd*Math.sqrt(2*Math.PI));total+=M.profit(q,x,110,60,40)*density*step;}
 near(M.normal(q,250,sd,110,60,40).profit,total,.003);
});
test('banking optimum, pooling benefit and service target match independent values',()=>{
 const a=M.banking(),b=M.banking(600,100*Math.SQRT2);
 near(a.q,268.1360636035625,.0001);near(a.cost,90.16780969228383,.0001);
 near(b.cost,171.45052217832188,.0001);near(2*a.cost-b.cost,8.88509720624578,.0002);
 near(300+100*M.quantile(.95),464.48536269514716,.0001);
 // Independent local grid search of expected financing cost.
 for(let q=250;q<=285;q+=.05){const cost=.25*q+.4*M.normal(q,300,100).shortage;assert.ok(cost>=a.cost-1e-6);}
});
test('optional case values use the original inputs with unrounded quantiles',()=>{
 const e=M.discrete(300,M.eloiseDemand,M.eloiseProb,4,1.8,1);near(e.profit,487.5);near(e.mean,252.5);
 const a=M.optimalNormal(252.5,73.3,2.2/3,4,1.8,1);near(a.q,298.16045551129946,.0001);near(a.profit,483.2439445427443,.001);
 assert.ok(M.normal(298,252.5,73.3,4,1.8,1).profit>M.normal(299,252.5,73.3,4,1.8,1).profit);
 near(M.optimalNormal(600,200,1/3,9000,6000,0).profit,1145520.4055844275,.25);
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
 near(M.discrete(400,M.mattDemand,M.mattProb,110,60,40).profit-M.discrete(300,M.mattDemand,M.mattProb,110,60,40).profit,-1300);
 for(const q of [200,225,250,275,300])near(M.discrete(q,M.mattDemand,M.mattProb,100,60,20).profit,7200);
});
test('public pages preserve MBA auth and load only the scoped exercise snapshot',()=>{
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
 const ctx=vm.createContext({});for(const f of ['model.js','source.js','originals.js','cases.js','theory.js','readings.js','slides.js'])vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor',f),'utf8'),ctx);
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
