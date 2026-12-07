/* Original selected-case text transcribed from POM Tutorial 3.pptx (slides 13–21)
   and POM Tutorial 4.pptx (slides 15–20). */
'use strict';
const PHD_ORIGINALS = {
  "matt": {
    "context": "<p>Matt Herron is the chief buyer at Investment Clothiers, a retail store known for excellence in apparel. It is time to order merchandise for the Christmas season. During a recent trip to Hong Kong, Matt spotted a particular men’s overcoat that he expects will sell very well. Based on past experience, Matt expects demand to range from 100 to 400 overcoats, with probabilities that are as follows:</p><p>The total cost to Investment Clothiers would be $60 per overcoat, and the retail price is estimated at $110 per overcoat. Any overcoat left over after the Christmas season is expected to be sold at $40 each.</p><table><thead><tr><th>Demand</th><th>100</th><th>200</th><th>300</th><th>400</th></tr></thead><tbody><tr><td>Probability</td><td>0.10</td><td>0.40</td><td>0.40</td><td>0.10</td></tr></tbody></table>",
    "questions": [
      "(a) Calculate the expected profits for each of the following four cases: when Matt buys 100, 200, 300 or 400 overcoats. How many overcoats should Matt buy if he wishes to maximize expected profits over the coming Christmas season?",
      "(b) Now solve part (a) again using marginal analysis.",
      "(c) The assumption of a discrete demand distribution is a bit artificial. Solve the problem using a normal distribution for demand (with the same mean and standard deviation as the discrete distribution in part (a)). Does this change make much difference?"
    ],
    "deckSlides": "13–21"
  },
  "banking": {
    "context": "<p>You are in the unfortunate but well-paid position of being Chief Investment Officer at a leading hedge fund. While your fund has been performing well, the contagion and fear in capital markets is getting to your investors. This is leading to huge redemptions from your fund. You must plan to meet these redemptions at the lowest costs. You and your economic team employ the Quaker method of estimating these redemptions and predict that over the course of the next month, the expected redemptions will be US$ 300 Million. The standard deviation of this estimate is US$100 million. Unfortunately, all your hedge fund assets are illiquid and cannot be disposed for the next year. You must thus go to the capital markets for raising additional funds.</p><p>Assume next month’s redemptions follow a Normal distribution with this mean and standard deviation. You have two sources of financing: </p><p>Source 1: You can borrow from the government sponsored TARP (The-Augmentation-of-Rich-People) program. This facility charges a usurious 25% annual rate of interest. Further, it can be availed only if a request is made far in advance. </p><p>Source 2: Alternately, when TARP funding comes short, you can borrow from the overnight credit markets. You can use this facility anytime and it provides funding immediately. Unfortunately, the rate of interest charged is 40% per annum.</p>",
    "questions": [
      "a) How much money would you borrow from the TARP funds?",
      "b) What are your annualized capital costs if you employ the solution prescribed in part A?",
      "c) One of your classmates at INSEAD is in exactly the same financial position as you. While he runs an identical fund, most of his clients are located in a different geography. He calls you up and proposes merging your two funds. He suggests that merging would reduce capital costs for both funds. For a numerical comparison, assume independent redemptions, unchanged interest rates and no merger costs. Do you agree? Justify your answer in no more than 100 words.",
      "d) The crisis is getting worse. The overnight credit markets have now completely frozen up. You no longer care about minimizing your capital costs. All you care about is the odds of your survival, or the probability that your fund will not be able to meet redemptions. What is the minimum amount of money you need to borrow from TARP funds to ensure that you will be able to meet all redemption requests with a 95% probability?"
    ],
    "deckSlides": "15–20"
  }
};
