# AlgoPro

Portfolio analysis for NinjaTrader 8 strategies. Load one backtest export per strategy and see how they behave together, how large to trade each one, and what kind of strategy to add next.

One HTML file. No install, no account, no server. Your files stay in your browser.

![AlgoPro overview with simulated demo data](docs/overview.png)

*Screenshot uses simulated demo data.*

## Use it

1. Download `AlgoPro.html` and open it in a browser, or host it with GitHub Pages.
2. Drop in your CSV files, or choose **Load simulated demo**.
3. Set your capital and the largest drawdown you accept.

### Export from NinjaTrader 8

In the Strategy Analyzer, set **Display** to **Currency**, then export either:

| View | What you get |
|---|---|
| Trades | Best choice. Entry times let AlgoPro measure overlapping positions. |
| Analysis, by period | Works when each period holds one trade. Holding time is assumed. |

Name each file after its instrument and strategy, such as `ES dip buyer.csv`. AlgoPro reads the instrument from the name. Importing a file with the same name updates that strategy.

## What it shows

| Tab | Question it answers |
|---|---|
| Overview | Would this portfolio have stayed inside my drawdown limit? |
| Strategies | Is each strategy sound alone? Includes a stop-loss replay from MAE. |
| Overlap | Do these strategies lose at the same time? |
| Sizing | How many contracts, or micros, of each? Compares eight weighting methods, with walk-forward results. |
| Stress test | What could the next few years look like if the edge is weaker than the backtest? |
| Next strategy | Which markets are missing, and what must a new strategy achieve to help? |
| Methods | How is every figure calculated? |

## Design choices

- **Open losses count.** Drawdown is estimated from MAE as well as closed trades. Strategies that hold losers look much safer on closed equity than they are.
- **Shared losses are counted directly.** An average correlation can look low while two strategies still crash together.
- **Simple weights are the default.** Risk is split across asset classes, then across strategies inside each class. Maximum Sharpe is included for comparison only.
- **Backtest profit is cut by half** in the simulation. You can change this.

## Limits

- Overlapping open losses are added as if every low came at the same moment, which overstates some days. Without entry times, trades held longer than the assumed time can be missed.
- Size is fixed, with no compounding. Old trades come from lower index prices, so they understate what one contract moves today. Use the open-loss multiplier to adjust.
- There is no margin, live data or intraday equity.
- A stop replay ignores slippage, gaps and re-entries.
- Walk-forward tests the weights. It cannot undo hindsight in the strategies themselves.

## Tests

```
node tests/engine.test.js
```

The tests load the engine from `AlgoPro.html`, so they check the code that ships.

## Research behind it

- López de Prado (2016), [Building Diversified Portfolios that Outperform Out-of-Sample](https://papers.ssrn.com/abstract=2708678)
- DeMiguel, Garlappi and Uppal (2009), [Optimal Versus Naive Diversification](https://london.edu/faculty-and-research/academic-research/o/optimal-versus-naive-diversification-how-inefficient-is-the-1n-portfolio-strategy-p7805)
- Bailey and López de Prado (2014), [The Deflated Sharpe Ratio](https://papers.ssrn.com/abstract=2460551)
- Page and Panariello (2018), [When Diversification Fails](https://rpc.cfainstitute.org/research/financial-analysts-journal/2018/faj-v74-n3-3)
- Robert Carver, [Portfolio construction through handcrafting](https://qoppac.blogspot.com/2018/12/portfolio-construction-through_7.html)

## Disclaimer

For analysis and education. Not financial advice. Backtested and simulated results do not predict future returns.

NinjaTrader is a trademark of its owner. This project is not affiliated with it.

## Support

If you find this helpful, consider buying me a coffee!

<a href="https://buymeacoffee.com/qhl34mcne4">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="60" width="217">
</a>

## License
<a rel="license" href="http://creativecommons.org/licenses/by-sa/4.0/"><img alt="Creative Commons License" style="border-width:0" src="https://i.creativecommons.org/l/by-sa/4.0/88x31.png" /></a><br />This work is licensed under a <a rel="license" href="http://creativecommons.org/licenses/by-sa/4.0/">Creative Commons Attribution-ShareAlike 4.0 International License</a>.
