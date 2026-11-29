/* Selected cases checked against the original POM Tutorial 3/4 PowerPoints.
   Question text is transcribed in originals.js; calculations retain full precision. */
'use strict';
function mattSlides(){return [
 slide('matt-setup','Problem 1: Matt Herron',1,'Matt Herron',
 '<p>Matt Herron is the chief buyer at Investment Clothiers, a retail store known for excellence in apparel. It is time to order merchandise for the Christmas season.</p><p>During a recent trip to Hong Kong, Matt spotted a particular men’s overcoat that he expects will sell very well.</p>',
 {source:'matt',notes:'Original Session 3, slide 13. Introduce the original story before showing its inputs. Matt must commit before Christmas demand is observed.'}),
 slide('matt-inputs','Matt Herron: demand and prices',.5,'Matt Herron',
 '<p>Demand ranges from 100 to 400 overcoats.</p>'+table(['Demand D','100','200','300','400'],[['Probability','0.10','0.40','0.40','0.10']])+
 table(['Cost c','Selling price r','Salvage s'],[['$60','$110','$40']])+prompt('How many coats would you order?'),
 {source:'matt',notes:'Original Session 3, slides 13–14. Any coat left after Christmas is sold for $40. Ask for a private initial choice, then keep it in mind for the behavioral discussion.'}),
 slide('matt-profit-question','Matt Herron (a): compare four orders',.5,'Matt Herron',
 prompt(caseById('matt').questions[0])+math(String.raw`\(\text{Profit}=\text{sales revenue}+\text{salvage revenue}-\text{purchase cost}\)`),
 {source:'matt',notes:'Original question, Session 3 slide 15. Work one order together, then compare all four. No new exercise has replaced the original.'}),
 slide('matt-payoff','Matt Herron (a): work through Q = 200',1.5,'Matt Herron',
 '<p>Purchase cost: 200 × $60 = <strong>$12,000</strong>.</p>'+table(['Demand outcome','Probability','Revenue'],[['D = 100','0.10','100 × $110 + 100 × $40'],['D ≥ 200','0.90','200 × $110']])+
 reveal('Calculate expected profit',math(String.raw`\(\mathbb E[\text{revenue}]=0.10(15{,}000)+0.90(22{,}000)=21{,}300\)`)+math(String.raw`\(\mathbb E[\text{profit}]=21{,}300-12{,}000=\boxed{\$9{,}300}\)`)),
 {source:'matt',notes:'Original Session 3 slide 15. If Q=100, every coat sells, so expected profit is 100×(110−60)=$5,000. This probability-weighted revenue calculation is the method used in the original slides.'}),
 slide('matt-profit','Matt Herron (a): all four answers',1,'Matt Herron',
 '<p>Weight the demand outcomes by 0.10, 0.40, 0.40 and 0.10.</p>'+reveal('Compare the payoffs and expected profits',mattProfitTable)+
 takeaway('Q = 300 maximizes expected profit: $10,800.'),
 {source:'matt',notes:'Original Session 3 slides 15–17. Expected revenues for Q=100/200/300/400 are $11,000/$21,300/$28,800/$33,500; subtract purchase costs $6,000/$12,000/$18,000/$24,000. Open the full table after students attempt one row.'}),
 slide('matt-costs','Matt Herron (b): marginal analysis',1,'Matt Herron',
 prompt(caseById('matt').questions[1])+reveal('Identify the costs and critical ratio',math(String.raw`\(C_u=110-60=50,\qquad C_o=60-40=20\)`)+math(String.raw`\(CR=\frac{50}{50+20}=0.7143\)`))+
 takeaway('Costs set the percentile. Demand determines the quantity.'),
 {source:'matt',notes:'Original Session 3 slide 18. Use exactly the same prices and demand as part (a).'}),
 slide('matt-cdf','Matt Herron (b): the first CDF crossing',1,'Matt Herron',
 table(['Q','100','200','300','400'],[['F(Q)','0.10','0.50','0.90','1.00']])+prompt('Where does F(Q) first reach 0.7143?')+
 reveal('Read the optimal order','<p><strong>Q* = 300</strong>, the same answer as part (a).</p>')+takeaway('The CDF jumps over the target: actual coverage is 90%.'),
 {source:'matt',notes:'Original Session 3 slide 18. Correct the old equality shorthand: for discrete demand use the first crossing, not F(Q)=CR or interpolation across a jump.'}),
 slide('matt-normal','Matt Herron (c): a normal approximation',.5,'Matt Herron',
 prompt(caseById('matt').questions[2]),
 {source:'matt',notes:'Original Session 3 slide 19. This complete third part is now in the main presentation. Reuse the original discrete mean and variance, not new inputs.'}),
 slide('matt-moments','Matt Herron (c): keep the same mean and variance',1,'Matt Herron',
 math(String.raw`\(\mu=0.1(100)+0.4(200)+0.4(300)+0.1(400)=250\)`)+
 math(String.raw`\(\sigma^2=\sum_i p_i(D_i-250)^2=6{,}500\)`)+math(String.raw`\(\sigma=\sqrt{6{,}500}\approx80.623\)`)+
 '<p>Approximate demand by <strong>N(250, 6500)</strong>.</p>',
 {source:'matt',notes:'Original Session 3 slide 19. The second parameter in this notation is variance, not standard deviation. Matching moments does not in general guarantee similar quantiles; it happens to work well in this case.'}),
 slide('matt-quantile','Matt Herron (c): find the order',1,'Matt Herron',
 '<p>The prices, marginal costs and CR = 5/7 have not changed.</p>'+math(String.raw`\(z^*=\Phi^{-1}(5/7)\approx0.56595\)`)+math(String.raw`\(Q^*=250+80.623(0.56595)\approx295.63\)`)+
 takeaway('296 whole coats, compared with 300 in the discrete model.')+
 '<p class="small">Original table method: z ≈ 0.57, also giving about 296.</p>',
 {source:'matt',notes:'Original Session 3 slide 20. The continuous optimum is 295.63; compare 295 and 296 for whole-coat orders. Keep unrounded values for the next performance calculation.'}),
 slide('matt-performance','Matt Herron (c): evaluate performance',1.5,'Matt Herron',
 '<p>At the continuous optimum, Q* ≈ 295.63 and z* ≈ 0.56595.</p>'+reveal('Follow the original performance steps',table(['Measure','Calculation'],[
 ['Expected lost sales','σL(z*) ≈ 14.37'],['Expected sales','250 − 14.37 ≈ 235.63'],['Expected leftover','295.63 − 235.63 ≈ 60.00'],['Expected profit','50 × sales − 20 × leftover ≈ $10,581.72']]))+
 takeaway('Close to the discrete expected profit of $10,800.'),
 {source:'matt',notes:'Original Session 3 slide 21. The original table rounds z, σ and L(z), giving about $10,581. Here all values are computed before rounding; if ordering 296, recompute z for that quantity. Do not combine rounded Q=296 with the continuous-optimum leftover.'})
];}
function bankingSlides(){return [
 reactiveSlide(),
 slide('banking-setup','Problem 2: Banking Crisis',1,'Banking Crisis',
 '<p>You are Chief Investment Officer at a hedge fund. Fear in capital markets is causing large redemptions, but your assets cannot be sold for the next year.</p><p>Expected redemptions next month are <strong>$300M</strong>, with standard deviation <strong>$100M</strong>. Assume normal demand.</p><p>Your task: raise funds to meet redemptions at the lowest cost.</p>',
 {source:'banking',notes:'Original Session 4 slide 15, lightly shortened for a projected slide. Full original text is in the workbook. This is a stylized classroom case; all quantities below are in $M.'}),
 slide('banking-financing','Banking Crisis: two financing sources',.5,'Banking Crisis',
 table(['Source','Annual interest','Timing'],[['TARP','25%','Request in advance'],['Overnight credit','40%','Available immediately']])+
 '<p>Use overnight credit when advance funding falls short.</p>'+prompt('What is Q? What does shortage mean here?'),
 {source:'banking',notes:'Original Session 4 slide 16. Q is the advance commitment. Shortage is the amount that must be borrowed overnight. Backup is assumed available and unlimited in parts (a)–(c).'}),
 slide('banking-costs','Banking Crisis (a): identify the trade-off',1,'Banking Crisis',
 prompt(caseById('banking').questions[0])+reveal('Identify underage and overage costs',table(['One dollar too little','One dollar too much'],[['Pay 40% rather than 25%','Pay 25% on unused funding'],['Cᵤ = 15%','Cₒ = 25%']]))+
 math(String.raw`\(C(Q)=0.25Q+0.40\,\mathbb E[(D-Q)^+]\)`),
 {source:'banking',notes:'Original Session 4 slide 17. Cu is the backup premium, not the full 40%. C(Q) is annualized expected interest cost in $M.'}),
 slide('banking-order','Banking Crisis (a): choose the commitment',1,'Banking Crisis',
 math(String.raw`\(CR=\frac{0.15}{0.15+0.25}=0.375\)`)+math(String.raw`\(z^*=\Phi^{-1}(0.375)\approx-0.31864\)`)+math(String.raw`\(Q^*=300+100z^*\approx\boxed{\$268.14\text{M}}\)`)+
 '<p class="small">Original table method: z = −0.31, Q ≈ $269M.</p>',
 {source:'banking',notes:'Original Session 4 slide 17. The value differs only because of table rounding. Q is below the mean because idle funding costs more than the backup premium.'}),
 slide('banking-performance','Banking Crisis (b): annualized capital costs',1.5,'Banking Crisis',
 prompt(caseById('banking').questions[1])+reveal('Calculate both funding costs',table(['Step','Result ($M)'],[
 ['Advance interest: 0.25Q*',n(.25*bank.q)],['Expected overnight quantity: 100L(z*)',n(bank.shortage)],['Overnight interest: 0.40 × quantity',n(.40*bank.shortage)],['Total annualized cost',`<strong>${n(bank.cost)}</strong>`]])),
 {source:'banking',notes:'Original Session 4 slide 18. This shows every original worked step with unrounded z: quantity borrowed overnight is about $57.83M; the associated interest cost is about $23.13M. Total $90.17M also matches the rounded original answer.'}),
 slide('banking-pooling-question','Banking Crisis (c): should the funds merge?',.5,'Banking Crisis',
 '<p>A classmate runs an identical fund, with clients in a different geography. They suggest merging to reduce capital costs.</p>'+prompt('Do you agree? Explain why.')+
 '<p class="small">For the numerical illustration, assume independent redemptions, unchanged rates and no merger costs.</p>',
 {source:'banking',notes:'Original Session 4 slide 19 asks for a justification in no more than 100 words. Different geography does not prove independence; it is an explicit assumption for the added numerical illustration. The full original question is in the workbook.'}),
 {...poolingSlide(),minutes:1},
 slide('banking-pooling','Banking Crisis (c): compare the policies',1,'Banking Crisis',
 table(['','Separate','Pooled'],[['Mean redemptions ($M)',600,600],['Advance commitment ($M)',n(2*bank.q),n(pooled.q)],['Annualized cost ($M)',n(2*bank.cost),n(pooled.cost)]])+
 takeaway(`Pooling saves about $${n(2*bank.cost-pooled.cost)}M per year.`)+
 '<p>Less relative uncertainty reduces the expected mismatch cost.</p>',
 {source:'banking',notes:'Original Session 4 slide 19 gives the qualitative pooling answer. This added calculation makes it concrete. Pooled σ=100√2. Here pooling raises cheap advance funding and reduces expensive backup. Correlation weakens the gain; at perfect positive correlation it disappears.'}),
 slide('banking-service','Banking Crisis (d): protect against a funding freeze',1,'Banking Crisis',
 '<p>The overnight credit market freezes. Instead of minimizing cost, you want a <strong>95% probability of meeting all redemptions</strong>.</p>'+prompt('What is the minimum advance commitment?')+
 reveal('Use the required service probability',math(String.raw`\(\Pr(D\le Q)\ge0.95\)`)+math(String.raw`\(Q\ge300+100\Phi^{-1}(0.95)\approx\$464.49\text{M}\)`)+ '<p><strong>$465M</strong> if borrowing in whole millions.</p>'),
 {source:'banking',notes:'Original Session 4 slide 20. Original table uses z=1.65, giving $465M. Both backup availability and the objective change. The 95% coverage probability is not a 95% fill rate.'})
];}
