# AlgoPro

**Your strategies look great alone. See them together.**

AlgoPro combines your NinjaTrader 8 backtests, shows when they lose at the same time, and works out how big to trade each one.

### [Try it live](https://meronmkifle.github.io/AlgoPro/)

Free, with no sign-up or install. Your files stay in your browser. An optional AI review sends summary figures to a provider you choose.

[![AlgoPro landing page with a live playground](docs/overview.png)](https://meronmkifle.github.io/AlgoPro/)

*The screenshot and demo use simulated trades.*

## Quick start

**Just want to play?** Open the [live page](https://meronmkifle.github.io/AlgoPro/), drag the sliders and try to stay inside the drawdown limit. **Open the full demo** takes your sizes into the full tool.

**Using your own strategies:**

1. Export each strategy from NinjaTrader 8 as a CSV (see below).
2. Drop all the files onto the page at once.
3. Set your capital and the largest drawdown you accept.

To use it offline, download `AlgoPro.html` and open it in a browser.

## Export from NinjaTrader 8

In the Strategy Analyzer, set **Display** to **Currency**, then export one of these:

| View | When to use it |
|---|---|
| Trades | Best choice. Entry times let AlgoPro measure overlapping positions. |
| Analysis, by period | Works when each period holds one trade. Holding time is assumed. |

Name each file after its instrument and strategy, such as `ES dip buyer.csv`. AlgoPro reads the instrument from the name. Importing a file with the same name updates that strategy.

## What it shows

| Tab | Question it answers |
|---|---|
| Overview | Would this portfolio have stayed inside my drawdown limit? |
| Strategies | Is each strategy sound alone? Includes a stop-loss replay from MAE (the worst open loss in each trade). |
| Overlap | Do these strategies lose at the same time? |
| Sizing | How many contracts, or micros, of each? Compares eight weighting methods, with walk-forward results. |
| Stress test | What could the next few years look like if the edge is weaker than the backtest? |
| Next strategy | Which markets are missing, and what must a new strategy achieve to help? |
| AI review | What would a sceptical reviewer say? Uses your own API key. |
| Methods | How is every figure calculated? |

## AI review

Open the **AI review** tab, pick a provider, paste your API key and click **Load models**. Then ask for a full review or type your own question.

- **Providers:** Anthropic, OpenAI, Google Gemini, OpenRouter, Groq, Mistral and DeepSeek. Any other OpenAI-compatible service also works if it accepts requests from web pages. Your provider may charge for each request.
- **Your key:** it goes from your browser straight to the provider. It is forgotten when you close or refresh the page, unless you tick **Remember my key on this device**, which stores it unencrypted in that browser. It is never put in a saved project.
- **What is sent:** summary statistics, sizes, yearly profit and the worst months. The trade list is not sent. You can see the exact data first, and hide strategy names.
- **Number check:** AlgoPro lists any money or percentage figure in the answer that is not in the data it sent. It does not check other numbers or the reasoning.

<details>
<summary>Use a local model with Ollama</summary>

Choose **Other (OpenAI-compatible)** and enter `http://localhost:11434/v1`. Ollama must allow the page's address through its `OLLAMA_ORIGINS` setting.

</details>

## Design choices

- **Open losses count.** Drawdown is estimated from MAE as well as closed trades. Strategies that hold losers look much safer on closed equity than they are.
- **Shared losses are counted directly.** An average correlation can look low while two strategies still crash together.
- **Simple weights are the default.** Risk is split across asset classes, then across strategies inside each class. Maximum Sharpe is included for comparison only.
- **Backtest profit is cut by half** in the simulation. You can change this.

## Limits

- Overlapping open losses are added as if every low came at the same moment, which overstates some days. Without entry times, trades held longer than the assumed time can be missed.
- Size is fixed, with no compounding. Trades from years when prices were lower understate what one contract moves today. Use the open-loss multiplier to adjust.
- There is no margin, live data or intraday equity.
- A stop replay ignores slippage, gaps and re-entries.
- Walk-forward tests the weights. It cannot undo hindsight in the strategies themselves.

## For developers

Everything is in `AlgoPro.html`, with no dependencies and no build step. To run the tests:

```
node tests/engine.test.js
```

The tests load the code from `AlgoPro.html`, so they check what ships. Never put an API key in the code or commit one to a repository.

## Research behind it

- López de Prado (2016), [Building Diversified Portfolios that Outperform Out-of-Sample](https://papers.ssrn.com/abstract=2708678)
- DeMiguel, Garlappi and Uppal (2009), [Optimal Versus Naive Diversification](https://london.edu/faculty-and-research/academic-research/o/optimal-versus-naive-diversification-how-inefficient-is-the-1n-portfolio-strategy-p7805)
- Bailey and López de Prado (2014), [The Deflated Sharpe Ratio](https://papers.ssrn.com/abstract=2460551)
- Page and Panariello (2018), [When Diversification Fails](https://rpc.cfainstitute.org/research/financial-analysts-journal/2018/faj-v74-n3-3)
- Robert Carver, [Portfolio construction through handcrafting](https://qoppac.blogspot.com/2018/12/portfolio-construction-through_7.html)

## Support

If you find this helpful, consider buying me a coffee!

<a href="https://buymeacoffee.com/qhl34mcne4">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="60" width="217">
</a>

## Disclaimer

For analysis and education. Not financial advice. Backtested and simulated results do not predict future returns.

NinjaTrader is a trademark of its owner. This project is not affiliated with it.

## License

<a rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/"><img alt="Creative Commons License" style="border-width:0" src="https://i.creativecommons.org/l/by-sa/4.0/88x31.png" /></a><br />This work is licensed under a <a rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/">Creative Commons Attribution-ShareAlike 4.0 International License</a>.
