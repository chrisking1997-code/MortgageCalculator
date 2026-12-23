/** English <title>, description and header for the pages in src/pages/[...lang]/. */
export const enMeta = {
  mortgage: {
    path: '/mortgage/', header: 'Mortgage Calculator',
    title: 'Mortgage Calculator: US Extra Payments, UK Fixed-to-SVR, Taiwan Grace Period | SmartUtilBox',
    description: 'Free mortgage calculator for three countries. See your monthly payment, total interest and schedule for US loans with extra payments, UK deals that revert to SVR, and Taiwan grace periods.',
  },
  compound: {
    path: '/compound/', header: 'Compound Interest Calculator',
    title: 'Compound Interest Calculator with Regular Contributions | SmartUtilBox',
    description: 'See how a lump sum plus regular contributions grows with compound interest. Year-by-year table of contributions, interest and balance, with the formula and a worked example.',
  },
  'dca-calculator': {
    path: '/dca-calculator/', header: 'Monthly Investing (DCA) Calculator',
    title: 'DCA Calculator: How Much Will Monthly Investing Grow? | SmartUtilBox',
    description: 'Work out what investing a fixed amount every month could be worth in 10, 20 or 30 years. The chart separates the money you put in from the growth on top.',
  },
  'rent-vs-buy': {
    path: '/rent-vs-buy/', header: 'Rent vs Buy Calculator',
    title: 'Rent vs Buy Calculator: Compare Net Worth Over Time | SmartUtilBox',
    description: 'Compare buying a home with renting and investing the down payment. Adjust house price growth, mortgage rate, rent increases and investment return to see which leaves you better off.',
  },
  inflation: {
    path: '/inflation/', header: 'Inflation Calculator',
    title: 'Inflation Calculator: Future Purchasing Power of Your Savings | SmartUtilBox',
    description: 'Find out what your savings will really buy in 10, 20 or 30 years. Enter an amount and an inflation rate to see future purchasing power, with the formula explained.',
  },
  fire: {
    path: '/fire/', header: 'FIRE Calculator',
    title: 'FIRE Calculator: 4% Rule Target and Early Retirement Age | SmartUtilBox',
    description: 'Estimate your financial independence number with the 4% rule and see how many years it takes to reach it. Compare two return assumptions side by side.',
  },
  'portfolio-roi': {
    path: '/portfolio-roi/', header: 'Portfolio X-Ray',
    title: 'Portfolio Weighted Return Calculator and Allocation X-Ray | SmartUtilBox',
    description: 'Enter your assets and expected returns to get allocation percentages and the weighted average return of the whole portfolio. Spot cash drag and concentration. CSV import stays in your browser.',
  },
  exchange: {
    path: '/exchange/', header: 'Currency Converter',
    title: 'Currency Converter: TWD, USD, GBP, EUR and JPY Daily Rates | SmartUtilBox',
    description: 'Convert between Taiwan dollars, US dollars, pounds, euros and yen using daily reference rates, and learn why the rate your bank gives you is different.',
  },
  'income-tax': {
    path: '/income-tax/', header: 'Taiwan Income Tax Calculator',
    title: 'Taiwan Income Tax Calculator 2027 (2026 Income) in English | SmartUtilBox',
    description: 'Estimate Taiwan individual income tax for residents, for 2026 income filed in May 2027. Covers the exemption, standard deduction, salary deduction, rent deduction and the five tax brackets.',
  },
  contact: {
    path: '/contact/', header: 'Contact',
    title: 'Contact | SmartUtilBox',
    description: 'Report a calculation error, suggest a calculator or article, or get in touch about working together.',
  },
  about: {
    path: '/about/', header: 'About',
    title: 'About SmartUtilBox: How the Calculators Work and Who Writes the Articles',
    description: 'Who runs SmartUtilBox, how each calculator works, how articles are written and sourced, and how the site is funded.',
  },
  'privacy-policy': {
    path: '/privacy-policy/', header: 'Privacy Policy',
    title: 'Privacy Policy | SmartUtilBox',
    description: 'How SmartUtilBox handles the numbers you enter, contact forms, traffic statistics, Google AdSense cookies and your choices.',
  },
  terms: {
    path: '/terms/', header: 'Terms & Disclaimer',
    title: 'Terms of Service and Disclaimer | SmartUtilBox',
    description: 'Terms for using SmartUtilBox. Calculators and articles are for education and are not investment, tax or legal advice.',
  },
  blog: {
    path: '/blog/', header: 'Articles',
    title: 'Personal Finance Articles: Mortgages, Interest Rates, Saving and Investing | SmartUtilBox',
    description: 'Plain-English articles that work through mortgages, interest rate changes, inflation, saving and investing with real numbers, from a Taiwan-based writer.',
  },
} as const;

export const enWebApp = (key: keyof typeof enMeta) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: enMeta[key].header,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any',
  inLanguage: 'en',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: enMeta[key].description,
});
