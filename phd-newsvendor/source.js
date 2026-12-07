/* Core PhD case statements. The IDs preserve saved links and study progress. */
'use strict';

const relayIntro = '<p>Relay Studio has one print run for cycling jerseys bearing this year’s race date. Riders buy them at the race. An outlet has agreed to buy every jersey left afterward.</p>';
const relayPrices = '<p>It costs $54 to make a jersey. A rider pays $90 and the outlet pays $30. Relay cannot reorder during the race.</p>';
const relayForecast = '<table><thead><tr><th scope="col">Race-day demand (jerseys)</th><th scope="col">80</th><th scope="col">120</th><th scope="col">160</th><th scope="col">200</th></tr></thead><tbody><tr><th scope="row">Probability</th><td>0.15</td><td>0.35</td><td>0.35</td><td>0.15</td></tr></tbody></table>';

const harborIntro = '<p>HarborFresh needs refrigerated pallet slots for one peak week. At its first hub, demand is approximately normal with a mean of 800 slots and a standard deviation of 120.</p>';
const harborTerms = '<p>A cold store charges $18 for each slot reserved ahead of time, including unused slots. Once demand is known, a spot provider can supply any shortfall at $30 per slot. Both prices cover the same week.</p>';

const PHD_CORE_CASES = {
  matt: {
    title: 'Relay Studio: race-day jerseys',
    context: relayIntro + relayPrices + relayForecast,
    questions: [
      '(a) If Relay orders 80, 120, 160 or 200 jerseys, what expected profit does each order earn? Which order would you recommend?',
      '(b) Find the order again using the critical ratio. What is the probability that everyone who wants a jersey gets one at this order?',
      '(c) Replace the four demand outcomes with a normal distribution with the same mean and standard deviation. Which whole-number order would you place now, and how does expected profit compare across the two models?'
    ]
  },
  banking: {
    title: 'HarborFresh: reserving cold storage',
    context: harborIntro + harborTerms,
    questions: [
      '(a) How many pallet slots should the hub reserve to minimize expected weekly cost? Find the continuous optimum, then choose a whole number of slots.',
      '(b) At the continuous optimum, how much does the hub expect to spend on reservations and spot storage in one week?',
      '(c) A second hub has identical, independent demand. Both hubs can draw on a shared reservation at the same prices, with no transfer cost. How do total reserved capacity and expected weekly cost change when the hubs pool their orders? Use the continuous model.',
      '(d) Return to one hub. If spot slots become unavailable, how many whole slots must it reserve to cover all demand with at least 97.5% probability?'
    ]
  }
};
