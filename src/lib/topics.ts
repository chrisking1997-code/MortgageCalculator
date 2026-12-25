/**
 * Groups blog posts by topic so each article can link to related posts and calculators.
 * Slugs are the Chinese ones; English posts share the topic of their counterpart (en-<slug>).
 * A new post that is not listed here falls back to the latest posts.
 */
interface Tool { href: string; zh: string; en: string }
interface Topic { id: string; zh: string; en: string; tools: Tool[]; slugs: string[] }

const T = {
  mortgage: { href: '/mortgage/', zh: '多國房貸試算', en: 'Mortgage calculator' },
  rvb: { href: '/rent-vs-buy/', zh: '買房 vs 租房試算', en: 'Rent vs buy calculator' },
  exchange: { href: '/exchange/', zh: '匯率換算', en: 'Currency converter' },
  tax: { href: '/income-tax/', zh: '所得稅試算', en: 'Taiwan income tax calculator' },
  compound: { href: '/compound/', zh: '複利滾存計算', en: 'Compound interest calculator' },
  dca: { href: '/dca-calculator/', zh: '定期定額試算', en: 'Monthly investing calculator' },
  inflation: { href: '/inflation/', zh: '通膨購買力計算', en: 'Inflation calculator' },
  portfolio: { href: '/portfolio-roi/', zh: '投資組合 X-Ray', en: 'Portfolio X-Ray' },
} satisfies Record<string, Tool>;

export const topics: Topic[] = [
  {
    id: 'home-loans', zh: '房貸與買房', en: 'Mortgages and housing',
    tools: [T.mortgage, T.rvb],
    slugs: [
      'mortgage-guide', 'grace-period-arbitrage', 'new-youth-housing-loan', 'equal-payment-vs-equal-principal',
      'prepay-mortgage', 'mortgage-refinance', 'rate-hike-mortgage-impact', 'cbc-rate-hike-dec-2026',
      'second-home-loan-rules-2026', 'down-payment-saving', 'buy-vs-rent-opportunity-cost',
    ],
  },
  {
    id: 'world', zh: '國際利率與匯率', en: 'Interest rates and currencies',
    tools: [T.mortgage, T.exchange],
    slugs: [
      'taiwanese-in-uk-money', 'global-rate-hikes-taiwan', 'uk-base-rate-remortgage', 'us-30-year-fixed-mortgage',
      'mortgage-systems-compared', 'usd-deposit-fx-risk', 'currency-exchange-costs',
    ],
  },
  {
    id: 'saving', zh: '存錢、還債與報稅', en: 'Saving, debt and tax',
    tools: [T.tax, T.compound],
    slugs: [
      'emergency-fund', 'variable-income-budget', 'savings-rate', 'debt-payoff-order', 'year-end-bonus-plan', 'income-tax-2027-threshold',
      'minimum-wage-2027-budget', 'labor-pension-voluntary-contribution',
    ],
  },
  {
    id: 'investing', zh: '投資與退休', en: 'Investing and retirement',
    tools: [T.dca, T.inflation, T.portfolio],
    slugs: [
      'cash-drag', 'inflation-trap', 'rule-of-72', 'etf-dca-20-years', 'asset-allocation-basics',
      'fire-inflation-blindspot', 'lego-investment', 'whisky-cask-investment', 'whisky-investment-liquidity-trap',
    ],
  },
];

/** Related post ids (same language, same topic first) and calculators for one post. */
export function relatedTo(id: string, allIds: string[], count = 3) {
  const isEn = id.startsWith('en-');
  const slug = isEn ? id.slice(3) : id;
  const topic = topics.find((t) => t.slugs.includes(slug));
  const sameLang = allIds.filter((x) => x.startsWith('en-') === isEn && x !== id);
  // Start from the post after this one and wrap round, so links spread evenly across a topic.
  const at = topic ? topic.slugs.indexOf(slug) : 0;
  const ring = topic ? [...topic.slugs.slice(at + 1), ...topic.slugs.slice(0, at)] : [];
  const inTopic = ring.map((s) => (isEn ? `en-${s}` : s)).filter((x) => sameLang.includes(x));
  const posts = [...new Set([...inTopic, ...sameLang])].slice(0, count);
  return { posts, tools: topic?.tools ?? [T.mortgage, T.compound] };
}
