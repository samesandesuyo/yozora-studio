export interface GeneratedPost {
  label: string;
  content: string;
}

// Yahoo News RSSからトレンドキーワードを取得
export async function fetchTrendingTopics(): Promise<string[]> {
  try {
    const res = await fetch('/yahoo-rss/rss/topics/top-picks.xml');
    const text = await res.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, 'text/xml');
    const items = Array.from(xml.querySelectorAll('item'));
    return items.slice(0, 8).map((item) => item.querySelector('title')?.textContent ?? '').filter(Boolean);
  } catch {
    return [];
  }
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ───────────────────────────────────────────
// トレンドニュース × マインドフルネス共感テンプレ
// ───────────────────────────────────────────
const TREND_TEMPLATES = [
  (news: string) => `「${news}」って話題になってるけど、

こういうニュース見るたびに思う。
みんな、どこかでずっと緊張しながら生きてるよな、って。

ちょっとだけ立ち止まって、
自分の体の力を抜いてみてほしい。

肩、上がってない？
奥歯、噛みしめてない？

ここ最近、自分のことを後回しにしすぎてる気がしたら、
それが「休んでいいよ」のサインだと思う。`,

  (news: string) => `${news}の話が広まってて、
なんか疲れた気持ちになってる人いない？

情報ってほんとに体力を使う。

見たくないのに目に入ってくるし、
気にしないようにしても頭の片隅に残る。

そういう時は、意図的に「見ない時間」を作るのが大事。
スマホを置いて、5分だけ窓の外を眺める。
それだけでかなり違う。`,

  (news: string) => `最近「${news}」って話題多いよね。

こういう時代って、
なんか息が詰まるような感覚、ない？

焦らなくていい、って頭でわかってても
心がついていかないことってある。

それ、別に弱さじゃなくて、
ちゃんと世界を感じてるってことだと思う。

今日も無事に夜を迎えられたなら、
それだけでじゅうぶんえらい。`,
];

// ───────────────────────────────────────────
// 日常あるある共感テンプレ
// ───────────────────────────────────────────
const DAILY_TEMPLATES = [
  () => `「ちゃんとしなきゃ」って思いながら、
気づいたらぼーっとスマホ見てる夜。

これ、サボってるんじゃなくて
脳が「もう限界です」って言ってる状態なんだよね。

そういう時は頑張らなくていい。
ただ、横になって目を閉じるだけでいい。

何もできなかった日でも、
生きてたならそれは◎だから。`,

  () => `最近、ちゃんと眠れてる？

布団に入っても頭が回り続ける感じ、
なんか消化できてない感情が胸にある感じ。

そういう夜が続いてる人に伝えたいんだけど、

眠れないのはあなたのせいじゃない。
脳がまだ「安全」を確認できてないだけ。

深呼吸ひとつで全部解決はしないけど、
「今ここにいる」って感覚を取り戻す助けにはなる。`,

  () => `「なんか今日だるいな」

理由もなく気持ちが重い日ってあるよね。
天気のせいかもしれないし、
気圧のせいかもしれないし、
ただ疲れが溜まってるだけかもしれない。

原因を探さなくていい。
今日はそういう日、でいい。

無理して元気にならなくていいよ。`,

  () => `頑張ってるのに報われない気がする、
って感じること、ない？

そういう時って、たいてい
「頑張り方」が自分に合ってないだけだったりする。

休むことも、立ち止まることも、
ちゃんと「頑張り」の一部だから。

あなたが思ってるより、
あなたはずっとよくやってると思う。`,

  () => `夜中に急に不安になることある？

昼間は普通にしてたのに、
静かになると急に「これでよかったのかな」って
頭の中でぐるぐるしてくるやつ。

あれ、脳が暇になったせいで
後回しにしてた感情を処理しようとしてる状態らしい。

否定しなくていい。
ただ「あ、処理タイムきたな」って眺めてるだけでいい。`,
];

// ───────────────────────────────────────────
// 季節・気候共感テンプレ
// ───────────────────────────────────────────
const SEASONAL_TEMPLATES = [
  () => {
    const month = new Date().getMonth() + 1;
    let season = '';
    if (month >= 3 && month <= 5) season = '春って、なんか落ち着かない季節だよね。\n新しいことだらけで、心が追いつかない。';
    else if (month >= 6 && month <= 8) season = '暑さって、体だけじゃなくて心も消耗させる。\nイライラしやすくなってたり、眠れなかったり。';
    else if (month >= 9 && month <= 11) season = '秋って、なんか急にさみしくなる季節だよね。\n理由もないのに気持ちが落ちてくる。';
    else season = '冬って、気づいたら気持ちまで縮こまってくる。\n寒いと体が防衛モードになって、心も閉じがちになる。';

    return `${season}

そういう季節の変わり目こそ、
自分のペースをゆるめてあげてほしい。

誰でも調子が落ちる時期はある。
それが「あなたの弱さ」じゃないから。`;
  },
];

export function generateFromTrend(newsTitle: string): GeneratedPost[] {
  const tags = ['#マインドフルネス', '#メンタルヘルス', '#癒し', '#よぞら', '#自律神経', '#ストレス解消'];
  const shuffle = [...tags].sort(() => Math.random() - 0.5);

  return [
    {
      label: 'トレンド × 共感',
      content: pick(TREND_TEMPLATES)(newsTitle) + '\n\n' + shuffle.slice(0, 3).join(' '),
    },
    {
      label: '日常あるある',
      content: pick(DAILY_TEMPLATES)() + '\n\n' + shuffle.slice(1, 4).join(' '),
    },
    {
      label: '季節・気候',
      content: pick(SEASONAL_TEMPLATES)() + '\n\n' + shuffle.slice(2, 5).join(' '),
    },
  ];
}

export function generateFromTheme(theme: string): GeneratedPost[] {
  const tags = ['#マインドフルネス', '#メンタルヘルス', '#癒し', '#よぞら', '#自律神経', '#ストレス解消', '#瞑想', '#リラクゼーション'];
  const shuffle = [...tags].sort(() => Math.random() - 0.5);

  const templates = [
    `「${theme}」について、最近よく考える。\n\n頭ではわかってるのに、なかなかできない。\nそういうこと、ない？\n\nうまくやろうとしなくていい。\nちょっとだけ試してみる、でじゅうぶん。\n\n完璧じゃなくていいから、まず一歩。`,
    `${theme}って、むずかしく考えすぎなくていいと思う。\n\n「正しくやらなきゃ」って思った瞬間、\nそれだけで疲れちゃうから。\n\n深呼吸ひとつ、肩の力を抜くだけでもいい。\nそこから始めればじゅうぶん。`,
    `${theme}について話すと、\n「私もそれ悩んでた」って言ってくれる人が多い。\n\nみんな似たようなところで詰まってる。\nあなただけじゃない。\n\n同じ場所で立ち止まってる人がいるなら、\n一緒に小さな一歩を踏み出せたらいいな。`,
  ];

  return [
    {
      label: 'テーマ × 共感 A',
      content: pick(templates) + '\n\n' + shuffle.slice(0, 3).join(' '),
    },
    {
      label: 'テーマ × 共感 B',
      content: pick(DAILY_TEMPLATES)() + '\n\n' + shuffle.slice(2, 5).join(' '),
    },
    {
      label: 'テーマ × 共感 C',
      content: pick(TREND_TEMPLATES)(theme) + '\n\n' + shuffle.slice(1, 4).join(' '),
    },
  ];
}
