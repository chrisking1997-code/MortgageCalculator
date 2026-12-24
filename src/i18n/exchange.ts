/** Interface text for this page. Used at build time (static HTML) and by the page script. */
export default {
  "zh-tw": {
    "exchange-h1": "全球匯率換算器",
    "exchange-from": "基準貨幣 (From)",
    "exchange-to": "目標貨幣 (To)",
    "banner-title": "出國換匯前，先看懂真正的成本",
    "banner-desc": "現鈔還是即期匯率？刷卡要不要選新台幣結帳？用實際例子比較各種換匯方式的成本。",
    "banner-btn": "閱讀換匯成本比較"
  },
  "en": {
    "exchange-h1": "Currency Converter",
    "exchange-from": "From",
    "exchange-to": "To",
    "banner-title": "What moves the Taiwan dollar?",
    "banner-desc": "How interest rate rises in the US, UK and Japan reach Taiwan, and what they mean for savings and loans.",
    "banner-btn": "Read the article"
  }
};

/** Titles for /exchange/?pair=gbp-twd and similar links. */
export const currencyPairs = {
  'zh-tw': {
    'gbp-twd': {
      title: '英鎊 (GBP) 換算 新台幣 (TWD) 匯率計算機 | SmartUtilBox',
      desc: '最新英鎊換台幣匯率換算工具。GBP to TWD 每日更新，方便估算英國留學、投資、海外置產的換匯金額。',
      h1: '英鎊 (GBP) 換算 新台幣 (TWD) 匯率計算機', from: 'GBP', to: 'TWD',
    },
    'usd-twd': {
      title: '美金 (USD) 換算 新台幣 (TWD) 匯率計算機 | SmartUtilBox',
      desc: '最新美金換台幣匯率換算工具。USD to TWD 每日更新，方便估算美股投資、海外消費的換匯金額。',
      h1: '美金 (USD) 換算 新台幣 (TWD) 匯率計算機', from: 'USD', to: 'TWD',
    },
    'jpy-twd': {
      title: '日幣 (JPY) 換算 新台幣 (TWD) 匯率計算機 | SmartUtilBox',
      desc: '最新日幣換台幣匯率換算工具。JPY to TWD 每日更新，方便估算日本旅遊、海外置產的換匯金額。',
      h1: '日幣 (JPY) 換算 新台幣 (TWD) 匯率計算機', from: 'JPY', to: 'TWD',
    },
  },
  'en': {
    'gbp-twd': {
      title: 'GBP to TWD Exchange Rate Calculator | SmartUtilBox',
      desc: 'Daily-updated British Pound to New Taiwan Dollar exchange rate calculator. Get the latest GBP to TWD conversion for your cross-border needs.',
      h1: 'GBP to TWD Exchange Rate Calculator', from: 'GBP', to: 'TWD',
    },
    'usd-twd': {
      title: 'USD to TWD Exchange Rate Calculator | SmartUtilBox',
      desc: 'Daily-updated US Dollar to New Taiwan Dollar exchange rate calculator. Get the latest USD to TWD conversion.',
      h1: 'USD to TWD Exchange Rate Calculator', from: 'USD', to: 'TWD',
    },
    'jpy-twd': {
      title: 'JPY to TWD Exchange Rate Calculator | SmartUtilBox',
      desc: 'Daily-updated Japanese Yen to New Taiwan Dollar exchange rate calculator. Get the latest JPY to TWD conversion.',
      h1: 'JPY to TWD Exchange Rate Calculator', from: 'JPY', to: 'TWD',
    },
  },
};
