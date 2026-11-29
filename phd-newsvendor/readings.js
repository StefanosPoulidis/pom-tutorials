/* Selected research entry points. Publisher records checked 29 November 2026. */
'use strict';
const PHD_READINGS=[
 {angle:'Learn from data and choose prices',authors:'Harsha, Natarajan & Subramanian',year:2021,
  title:'A Prescriptive Machine-Learning Framework to the Price-Setting Newsvendor Problem',
  venue:'INFORMS Journal on Optimization 3(3), 227–253',url:'https://doi.org/10.1287/ijoo.2019.0046',
  question:'What if demand is estimated from features, and price is also a decision?',
  description:'Estimates demand quantities needed for joint pricing and ordering from data, linking statistical estimation to the operational objective.'},
 {angle:'Learn when stockouts hide demand',authors:'Lugosi, Markakis & Neu',year:2024,
  title:'On the Hardness of Learning from Censored and Nonstationary Demand',
  venue:'INFORMS Journal on Optimization 6(2), 63–83; online 2023',url:'https://doi.org/10.1287/ijoo.2022.0017',
  question:'What if we see sales rather than demand, and demand keeps changing?',
  description:'Studies repeated ordering with censored feedback and nonstationary demand; develops learning policies with regret guarantees.'},
 {angle:'Account for customers learning',authors:'Papanastasiou',year:2020,
  title:'Newsvendor Decisions with Two-Sided Learning',venue:'Management Science 66(11), 5408–5426',url:'https://doi.org/10.1287/mnsc.2019.3470',
  question:'What if customers also learn from sales, stockouts and product feedback?',
  description:'Shows that information can reduce firm value when consumers also update their beliefs; stocking implications differ from one-sided learning.'},
 {angle:'Design advice people will use',authors:'Feng & Gao',year:2020,
  title:'Is optimal recommendation the best? A laboratory investigation under the newsvendor problem',
  venue:'Decision Support Systems 131, 113251',url:'https://doi.org/10.1016/j.dss.2020.113251',
  question:'What if people can override the optimal quantity recommended by a system?',
  description:'Laboratory evidence shows optimal recommendations reduce, but do not eliminate, pull-to-center ordering bias.'}
];
function readingCards(){return '<div class="reading-grid">'+PHD_READINGS.map(r=>`<section><h3>${r.angle}</h3><p>${r.question}</p><a href="${r.url}" target="_blank" rel="noopener">${r.authors} (${r.year})</a></section>`).join('')+'</div>';}
function readingList(){return '<ul class="reading-list">'+PHD_READINGS.map(r=>`<li><a href="${r.url}" target="_blank" rel="noopener">${r.title}</a><p>${r.authors} (${r.year}). <em>${r.venue}</em>.</p><p>${r.description}</p></li>`).join('')+'</ul>';}
