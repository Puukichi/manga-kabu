"use strict";

const initialCash = 100000;
const quantityOptions = [1, 5, 10, 20];
const catalog = [
  {
    id: "hoshi",
    title: "星屑ランナー",
    genre: "青春・スポーツ",
    description: "走るたび、仲間との絆が深まる王道青春譚。",
    price: 1280,
    volatility: 0.13,
    color: "#e8673d",
  },
  {
    id: "maou",
    title: "魔王さまの昼休み",
    genre: "コメディ",
    description: "魔王城の休憩時間を描く、ほのぼのギャグ。",
    price: 860,
    volatility: 0.1,
    color: "#8c70b7",
  },
  {
    id: "tantei",
    title: "放課後探偵ノート",
    genre: "ミステリー",
    description: "小さな謎から大事件まで、学園推理シリーズ。",
    price: 1540,
    volatility: 0.16,
    color: "#408a78",
  },
  {
    id: "uchu",
    title: "銀河鉄道食堂",
    genre: "SF・グルメ",
    description: "宇宙を旅する食堂で出会う、おいしい物語。",
    price: 1120,
    volatility: 0.12,
    color: "#527dc0",
  },
  {
    id: "neko",
    title: "ねこ忍者ミケ丸",
    genre: "アクション",
    description: "肉球忍術で大活躍！人気上昇中の新連載。",
    price: 720,
    volatility: 0.19,
    color: "#d29440",
  },
  {
    id: "garden",
    title: "月曜花壇だより",
    genre: "日常・癒やし",
    description: "街角の花壇をめぐる、心あたたまる日常譚。",
    price: 980,
    volatility: 0.08,
    color: "#bd6689",
  },
];

const newsItems = [
  { text: "アニメ化の発表で話題に！ファンの期待が高まっています。", effect: 0.18 },
  { text: "大型書店で特集コーナーが登場。新しい読者が増えそうです。", effect: 0.12 },
  { text: "作者の休載が発表されました。次回の展開に注目が集まります。", effect: -0.14 },
  { text: "SNSで名シーンが話題に。作品の人気が広がっています。", effect: 0.15 },
  { text: "次号で重大発表との予告。市場がざわついています。", effect: 0.08 },
  { text: "今週は大きなニュースなし。じっくり作品を見守りましょう。", effect: 0 },
];

let state = createInitialState();
let tradeQuantity = 1;

const marketList = document.querySelector("#market-list");
const quantityOutput = document.querySelector("#quantity");
const marketNews = document.querySelector("#market-news");

function createInitialState() {
  return {
    cash: initialCash,
    week: 1,
    positions: Object.fromEntries(catalog.map((stock) => [stock.id, { shares: 0, cost: 0 }])),
    stocks: catalog.map((stock) => ({
      ...stock,
      history: [stock.price, stock.price * 0.98, stock.price * 1.02, stock.price],
      change: 0,
    })),
  };
}

function formatYen(value) {
  return `¥${Math.round(value).toLocaleString("ja-JP")}`;
}

function getStock(stockId) {
  return state.stocks.find((stock) => stock.id === stockId);
}

function render() {
  renderPortfolio();
  renderMarket();
  quantityOutput.textContent = `${tradeQuantity}株`;
}

function renderPortfolio() {
  const holdingsValue = state.stocks.reduce((total, stock) => {
    return total + stock.price * state.positions[stock.id].shares;
  }, 0);
  const totalCost = Object.values(state.positions).reduce((total, position) => total + position.cost, 0);
  const profit = holdingsValue - totalCost;

  document.querySelector("#week-number").textContent = state.week.toLocaleString("ja-JP");
  document.querySelector("#cash-balance").textContent = formatYen(state.cash);
  document.querySelector("#total-assets").textContent = formatYen(state.cash + holdingsValue);
  const profitElement = document.querySelector("#total-profit");
  profitElement.textContent = `${profit >= 0 ? "+" : "−"}${formatYen(Math.abs(profit))}`;
  profitElement.classList.toggle("up", profit > 0);
  profitElement.classList.toggle("down", profit < 0);
}

function renderMarket() {
  marketList.innerHTML = state.stocks.map((stock) => {
    const position = state.positions[stock.id];
    const changeClass = stock.change > 0 ? "up" : stock.change < 0 ? "down" : "";
    const changeSign = stock.change > 0 ? "+" : "";
    const points = stock.history.map((price, index) => {
      const min = Math.min(...stock.history);
      const range = Math.max(...stock.history) - min || 1;
      const x = stock.history.length === 1 ? 50 : index * (100 / (stock.history.length - 1));
      const y = 36 - ((price - min) / range) * 29;
      return `${x},${y}`;
    }).join(" ");
    const lastPoint = points.split(" ").at(-1).split(",");
    const canBuy = state.cash >= stock.price * tradeQuantity;
    const canSell = position.shares >= tradeQuantity;

    return `
      <article class="stock-card">
        <div class="stock-info">
          <div class="stock-title-line">
            <h3 class="stock-title">${stock.title}</h3>
            <span class="genre-tag">${stock.genre}</span>
          </div>
          <p class="stock-description">${stock.description}</p>
          <span class="holding">保有 ${position.shares.toLocaleString("ja-JP")}株</span>
        </div>
        <div class="stock-graph">
          <svg class="stock-chart" viewBox="0 0 100 42" role="img" aria-label="${stock.title}の株価チャート">
            <polyline points="${points}" style="--chart-color:${stock.color}"></polyline>
            <circle cx="${lastPoint[0]}" cy="${lastPoint[1]}" r="3" style="--chart-color:${stock.color}"></circle>
          </svg>
        </div>
        <div class="stock-quote">
          <div class="stock-price"><strong>${formatYen(stock.price)}</strong><span>/株</span></div>
          <p class="stock-change ${changeClass}">${changeSign}${stock.change.toFixed(1)}%</p>
        </div>
        <div class="trade-actions">
          <button type="button" class="trade-button buy-button" data-action="buy" data-stock="${stock.id}" aria-label="${stock.title}を${tradeQuantity}株買う" ${canBuy ? "" : "disabled"}>買う</button>
          <button type="button" class="trade-button sell-button" data-action="sell" data-stock="${stock.id}" aria-label="${stock.title}を${tradeQuantity}株売る" ${canSell ? "" : "disabled"}>売る</button>
        </div>
      </article>
    `;
  }).join("");
}

function trade(stockId, action) {
  const stock = getStock(stockId);
  const position = state.positions[stockId];
  const quantity = tradeQuantity;
  const amount = stock.price * quantity;

  if (action === "buy") {
    if (state.cash < amount) {
      marketNews.textContent = "現金が足りません。取引株数を減らしてみましょう。";
      return;
    }
    state.cash -= amount;
    position.cost += amount;
    position.shares += quantity;
    marketNews.textContent = `${stock.title}を${quantity}株買いました。次の週の値動きを待ちましょう。`;
  } else {
    if (position.shares < quantity) {
      marketNews.textContent = "売却できる株数が足りません。";
      return;
    }
    const averageCost = position.cost / position.shares;
    position.shares -= quantity;
    position.cost = position.shares === 0 ? 0 : position.cost - averageCost * quantity;
    state.cash += amount;
    marketNews.textContent = `${stock.title}を${quantity}株売りました。${formatYen(amount)}を受け取りました。`;
  }

  render();
}

function advanceWeek() {
  state.week += 1;
  const featuredNews = newsItems[Math.floor(Math.random() * newsItems.length)];
  marketNews.textContent = featuredNews.text;

  state.stocks.forEach((stock) => {
    const marketMove = (Math.random() * 2 - 1) * stock.volatility;
    const newsMove = featuredNews.effect * (Math.random() * 0.7 + 0.3);
    const totalMove = Math.max(-0.45, Math.min(0.5, marketMove + newsMove));
    const oldPrice = stock.price;
    stock.price = Math.max(100, Math.round((oldPrice * (1 + totalMove)) / 10) * 10);
    stock.change = ((stock.price - oldPrice) / oldPrice) * 100;
    stock.history.push(stock.price);
    if (stock.history.length > 12) stock.history.shift();
  });

  render();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action) {
    trade(button.dataset.stock, button.dataset.action);
    return;
  }

  if (button.dataset.qtyStep) {
    const currentIndex = quantityOptions.indexOf(tradeQuantity);
    const nextIndex = Math.max(0, Math.min(quantityOptions.length - 1, currentIndex + Number(button.dataset.qtyStep)));
    tradeQuantity = quantityOptions[nextIndex];
    render();
    return;
  }

  if (button.id === "next-week") {
    advanceWeek();
    return;
  }

  if (button.id === "reset-game") {
    if (window.confirm("ゲームを最初からやり直しますか？")) {
      state = createInitialState();
      tradeQuantity = 1;
      marketNews.textContent = "マーケットが開きました。気になる作品に投資しよう。";
      render();
    }
  }
});

render();
