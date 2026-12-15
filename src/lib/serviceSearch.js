const registration = '香港公司註冊 註冊香港公司 香港開公司 香港註冊 註冊公司 成立香港公司 成立公司 開戶 company registration incorporation setup';
const aliases = {
  '/bud-fund': 'BUD 資助 政府基金 市場拓展 grants funding',
  '/financing-calculator': '融資計算器 貸款試算 月供 還款 利息 周轉 八成擔保 financing calculator loan repayment',
  '/services/compliance': '報稅 記帳 年審 會計 公司秘書 bookkeeping audit tax compliance',
  '/services/cross-border': '跨境 內地 軟件 科技 cross border',
  '/services/science-park': '科學園 科技園 HKSTP science park',
  '/company-registration/hong-kong-resident': registration + ' 本地 local',
  '/company-registration/mainland-resident': registration + ' 內地 mainland',
  '/pricing': '價錢 收費 費用 報價 價格 註冊地址 郵件 price fees address',
  '/contact': '電話 客服 聯絡 諮詢 WhatsApp phone contact email',
  '/cases': '案例 情境 examples cases',
  '/about': '關於 團隊 about team',
  '/#process': '流程 步驟 process',
};

// Multiple service names may point to the same page. Keep all search terms
// while displaying the destination only once.
export function searchServices(entries, query, convert = text => text) {
  const normalize = text => convert(text.normalize('NFKC').toLowerCase()).replace(/[\s.,，。/－-]+/g, '');
  const words = query.trim().split(/\s+/).map(normalize);
  const results = new Map();
  for (const item of entries) {
    const title = normalize(item.title);
    const terms = normalize([item.title, item.description, aliases[item.to]].join(' '));
    if (!words.every(word => terms.includes(word))) continue;
    const score = words.every(word => title.includes(word)) ? 1 : 0;
    if (!results.has(item.to) || results.get(item.to).score < score) results.set(item.to, { item, score });
  }
  return [...results.values()].sort((a, b) => b.score - a.score).map(({ item }) => item);
}
