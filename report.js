"use strict";
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));


let reactionNextId = 9;
let reactions = [
  { id: 1, name: "蒸発", elements: "炎 + 水", category: "増幅反応", effect: "水→炎で1.5倍、炎→水で2.0倍のダメージ増幅" },
  { id: 2, name: "溶解", elements: "炎 + 氷", category: "増幅反応", effect: "炎→氷で1.5倍、氷→炎で2.0倍のダメージ増幅" },
  { id: 3, name: "過負荷", elements: "炎 + 雷", category: "固定値反応", effect: "爆発を起こし炎範囲ダメージと吹き飛ばしを与える" },
  { id: 4, name: "感電", elements: "水 + 雷", category: "固定値反応", effect: "継続的な雷ダメージを与え、周囲の水付着状態の敵にも連鎖する" },
  { id: 5, name: "超電導", elements: "氷 + 雷", category: "固定値反応", effect: "氷範囲ダメージを与え、敵の物理耐性を40%低下させる" },
  { id: 6, name: "凍結", elements: "氷 + 水", category: "状態変化反応", effect: "敵を一定時間行動不能にする（破砕攻撃で氷砕きへ派生可）" },
  { id: 7, name: "拡散", elements: "風 + 炎/水/雷/氷", category: "固定値反応", effect: "付着元素の追加ダメージを与え、周囲の敵へ同じ元素を拡散する" },
  { id: 8, name: "結晶", elements: "岩 + 炎/水/雷/氷", category: "シールド生成反応", effect: "対応する元素の結晶を生成し、拾うことで同元素に強いシールドを獲得する" },
];
const genshinMeta = {
  title: "原神元素反応一覧システム",
  basePath: "/genshin",
  listColumns: [
    { key: "name", label: "元素反応名", isLink: true },
    { key: "elements", label: "組み合わせ元素" },
    { key: "category", label: "反応種別" },
  ],
  fields: [
    { key: "name", label: "元素反応名", type: "text", required: true },
    { key: "elements", label: "組み合わせ元素", type: "text", required: true },
    { key: "category", label: "反応種別", type: "text", required: true },
    { key: "effect", label: "効果・特徴", type: "text", required: true },
  ],
};

let handgunNextId = 7;
let handguns = [
  { id: 1, name: "クラシック", cost: 0, magazine: 12, fireRate: 6.75, headDamage: 78, penetration: "低", feature: "初期装備。右クリックで3点バースト射撃が可能" },
  { id: 2, name: "ショーティー", cost: 300, magazine: 2, fireRate: 3, headDamage: 22, penetration: "低", feature: "超近距離向け小型ショットガン（1射で散弾発射）" },
  { id: 3, name: "フレンジー", cost: 450, magazine: 15, fireRate: 10, headDamage: 78, penetration: "低", feature: "サイドアーム唯一のフルオート射撃対応" },
  { id: 4, name: "ゴースト", cost: 500, magazine: 13, fireRate: 6.75, headDamage: 105, penetration: "中", feature: "サイレンサー搭載。高精度でアーマーなしHS一撃" },
  { id: 5, name: "バンディット", cost: 600, magazine: 8, fireRate: 5.1, headDamage: 152, penetration: "中", feature: "ゴーストとシェリフの中間。至近距離HS高火力" },
  { id: 6, name: "シェリフ", cost: 800, magazine: 6, fireRate: 4, headDamage: 159.5, penetration: "高", feature: "高威力リボルバー。30m以内ならヘビーアーマーもHS一撃" },
];
const valorantMeta = {
  title: "VALORANTハンドガン性能システム",
  basePath: "/valorant",
  listColumns: [
    { key: "name", label: "武器名", isLink: true },
    { key: "cost", label: "価格(クレジット)" },
    { key: "magazine", label: "装弾数" },
    { key: "headDamage", label: "近距離HS" },
  ],
  fields: [
    { key: "name", label: "武器名", type: "text", required: true },
    { key: "cost", label: "価格（クレジット）", type: "number", step: "1", required: true },
    { key: "magazine", label: "装弾数（発）", type: "number", step: "1", required: true },
    { key: "fireRate", label: "連射速度（発/秒）", type: "number", step: "any", required: true },
    { key: "headDamage", label: "近距離HSダメージ", type: "number", step: "any", required: true },
    { key: "penetration", label: "壁貫通力（低/中/高）", type: "text", required: true },
    { key: "feature", label: "特徴", type: "text", required: false },
  ],
};

let drinkNextId = 6;
let drinks = [
  { id: 1, name: "ポカリスエット", maker: "大塚製薬", category: "アイソトニック", calories: 25, salt: 0.12, feature: "体液に近いイオンバランスで素早く水分補給できる" },
  { id: 2, name: "アクエリアス", maker: "日本コカ・コーラ", category: "アイソトニック", calories: 19, salt: 0.10, feature: "クエン酸・アミノ酸配合で運動後のリカバリー向け" },
  { id: 3, name: "ポカリスエット イオンウォーター", maker: "大塚製薬", category: "ハイポトニック", calories: 11, salt: 0.10, feature: "甘さ控えめ・低カロリーで日常の水分補給に適する" },
  { id: 4, name: "グリーンダカラ", maker: "サントリー", category: "アイソトニック", calories: 19, salt: 0.10, feature: "果実や食塩など身近な素材を使用したすっきり味" },
  { id: 5, name: "OS-1（オーエスワン）", maker: "大塚製薬工場", category: "経口補水液", calories: 10, salt: 0.292, feature: "電解質濃度が高く、軽度〜中等度の脱水状態向け" },
];
const drinkMeta = {
  title: "スポーツドリンク図鑑システム",
  basePath: "/drink",
  listColumns: [
    { key: "name", label: "商品名", isLink: true },
    { key: "maker", label: "メーカー" },
    { key: "category", label: "分類" },
  ],
  fields: [
    { key: "name", label: "商品名", type: "text", required: true },
    { key: "maker", label: "メーカー", type: "text", required: true },
    { key: "category", label: "分類（アイソトニック等）", type: "text", required: true },
    { key: "calories", label: "エネルギー（kcal/100ml）", type: "number", step: "any", required: true },
    { key: "salt", label: "食塩相当量（g/100ml）", type: "number", step: "any", required: true },
    { key: "feature", label: "特徴・おすすめシーン", type: "text", required: false },
  ],
};

app.post("/genshin", (req, res) => {
  const newItem = {
    id: reactionNextId++,
    name: req.body.name,
    elements: req.body.elements,
    category: req.body.category,
    effect: req.body.effect,
  };
  reactions.push(newItem);
  res.redirect("/genshin");
});

app.get("/", (req, res) => {
  res.render("report_home");
});

// 一覧表示
app.get("/genshin", (req, res) => {
  res.render("report_list", { meta: genshinMeta, data: reactions });
});

// 新規登録画面
app.get("/genshin/create", (req, res) => {
  res.render("report_create", { meta: genshinMeta });
});


// 編集画面
app.get("/genshin/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = reactions[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_edit", { meta: genshinMeta, id: number, data: detail });
});

// 更新処理
app.post("/genshin/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!reactions[number]) return res.status(404).send("データが見つかりません");
  reactions[number].name = req.body.name;
  reactions[number].elements = req.body.elements;
  reactions[number].category = req.body.category;
  reactions[number].effect = req.body.effect;
  res.redirect("/genshin");
});

// 削除確認画面
app.get("/genshin/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = reactions[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_delete", { meta: genshinMeta, id: number, data: detail });
});

// 削除処理
app.post("/genshin/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!reactions[number]) return res.status(404).send("データが見つかりません");
  reactions.splice(number, 1);
  res.redirect("/genshin");
});

// 詳細表示
app.get("/genshin/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = reactions[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_detail", { meta: genshinMeta, id: number, data: detail });
});

// 一覧表示
app.get("/valorant", (req, res) => {
  res.render("report_list", { meta: valorantMeta, data: handguns });
});

// 新規登録画面
app.get("/valorant/create", (req, res) => {
  res.render("report_create", { meta: valorantMeta });
});

// 新規登録処理
app.post("/valorant", (req, res) => {
  const newItem = {
    id: handgunNextId++,
    name: req.body.name,
    cost: Number(req.body.cost),
    magazine: Number(req.body.magazine),
    fireRate: Number(req.body.fireRate),
    headDamage: Number(req.body.headDamage),
    penetration: req.body.penetration,
    feature: req.body.feature,
  };
  handguns.push(newItem);
  res.redirect("/valorant");
});

// 編集画面
app.get("/valorant/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = handguns[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_edit", { meta: valorantMeta, id: number, data: detail });
});

// 更新処理
app.post("/valorant/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!handguns[number]) return res.status(404).send("データが見つかりません");
  handguns[number].name = req.body.name;
  handguns[number].cost = Number(req.body.cost);
  handguns[number].magazine = Number(req.body.magazine);
  handguns[number].fireRate = Number(req.body.fireRate);
  handguns[number].headDamage = Number(req.body.headDamage);
  handguns[number].penetration = req.body.penetration;
  handguns[number].feature = req.body.feature;
  res.redirect("/valorant");
});

// 削除確認画面
app.get("/valorant/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = handguns[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_delete", { meta: valorantMeta, id: number, data: detail });
});

// 削除処理
app.post("/valorant/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!handguns[number]) return res.status(404).send("データが見つかりません");
  handguns.splice(number, 1);
  res.redirect("/valorant");
});

// 詳細表示
app.get("/valorant/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = handguns[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_detail", { meta: valorantMeta, id: number, data: detail });
});

// 一覧表示
app.get("/drink", (req, res) => {
  res.render("report_list", { meta: drinkMeta, data: drinks });
});

// 新規登録画面
app.get("/drink/create", (req, res) => {
  res.render("report_create", { meta: drinkMeta });
});

// 新規登録処理
app.post("/drink", (req, res) => {
  const newItem = {
    id: drinkNextId++,
    name: req.body.name,
    maker: req.body.maker,
    category: req.body.category,
    calories: Number(req.body.calories),
    salt: Number(req.body.salt),
    feature: req.body.feature,
  };
  drinks.push(newItem);
  res.redirect("/drink");
});

// 編集画面
app.get("/drink/edit/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = drinks[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_edit", { meta: drinkMeta, id: number, data: detail });
});

// 更新処理
app.post("/drink/update/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!drinks[number]) return res.status(404).send("データが見つかりません");
  drinks[number].name = req.body.name;
  drinks[number].maker = req.body.maker;
  drinks[number].category = req.body.category;
  drinks[number].calories = Number(req.body.calories);
  drinks[number].salt = Number(req.body.salt);
  drinks[number].feature = req.body.feature;
  res.redirect("/drink");
});

// 削除確認画面
app.get("/drink/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = drinks[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_delete", { meta: drinkMeta, id: number, data: detail });
});

// 削除処理
app.post("/drink/delete/:number", (req, res) => {
  const number = Number(req.params.number);
  if (!drinks[number]) return res.status(404).send("データが見つかりません");
  drinks.splice(number, 1);
  res.redirect("/drink");
});

// 詳細表示
app.get("/drink/:number", (req, res) => {
  const number = Number(req.params.number);
  const detail = drinks[number];
  if (!detail) return res.status(404).send("データが見つかりません");
  res.render("report_detail", { meta: drinkMeta, id: number, data: detail });
});

// エラー処理
app.use((req, res) => {
  res.status(404).send("ページが見つかりません");
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));