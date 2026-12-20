// ことばパズル（文の並べかえ）の問題。
// 子どもの声「文法ゲームがほしい」から（2026-11-15）。
//
// 書き方：
//   en    … 正しい文。カードは空白で区切る。2語で1枚にしたいときは _ でつなぐ（New_Zealand）
//           文の終わりの . ? ! は自動でカードから外して、最後に固定で出す
//   ja    … 日本語（これを見て並べる）
//   extra … 「ふつう」でまざる よけいなカード（do/does、is/are など まちがえやすい形）
//   why   … 「どうしてこの答え？」の説明（子どもの声 2026-12-18）。答えを見たあとに出る
//
// 文を足す・直すときは、この配列だけ直せばよい。

export interface PuzzleSentence { en: string; ja: string; extra: string[]; why?: string }
export interface PuzzleUnit { id: string; grade: 5 | 6; unitName: string; sentences: PuzzleSentence[] }

export const PUZZLE_UNITS: PuzzleUnit[] = [
  // ===== 5年生 =====
  { id: 'g5-u1', grade: 5, unitName: 'Unit 1: Hello, friends!', sentences: [
    { en: 'What subject do you like?', ja: '何の教科が好きですか？', extra: ['does'], why: '聞きたいこと（What subject＝何の教科）を先に言って、そのあと do you like? と続ける。you のときは do（does は he・she のとき）。' },
    { en: 'I like music very much.', ja: '音楽がとても好きです。', extra: ['am'], why: '「だれが→どうする→何を」の順。I like music。very much は最後。like がある文に am はいらない。' },
    { en: 'How do you spell your name?', ja: '名前はどうつづりますか？', extra: ['are'], why: 'How（どうやって）を先に言って、do you spell …? と聞く。spell（つづる）がある文なので are はいらない。' },
    { en: 'My name is Ken.', ja: 'ぼくの名前はケンです。', extra: ['am'], why: 'My name（わたしの名前）は1つなので is。am は I のときだけ。' },
    { en: 'What sport do you like?', ja: '何のスポーツが好きですか？', extra: ['is'], why: 'What sport（何のスポーツ）を先に、そのあと do you like?。like がある文に is はいらない。' },
    { en: "I don't like math.", ja: '算数は好きではありません。', extra: ['not'], why: 'don\'t は do not をちぢめた形。もう not が入っているので、not のカードはいらない。' },
  ] },
  { id: 'g5-u2', grade: 5, unitName: 'Unit 2: Happy birthday!', sentences: [
    { en: 'When is your birthday?', ja: '誕生日はいつですか？', extra: ['are'], why: 'When（いつ）を先に。your birthday（誕生日）は1つなので is。' },
    { en: 'My birthday is May_5th.', ja: 'わたしの誕生日は5月5日です。', extra: ['am'], why: 'My birthday は1つなので is。am は I のときだけ。' },
    { en: 'What do you want for your birthday?', ja: '誕生日に何がほしいですか？', extra: ['does'], why: 'What（何）を先に、do you want …?。you のときは do。for your birthday（誕生日に）は最後。' },
    { en: 'I want a new ball.', ja: '新しいボールがほしいです。', extra: ['an'], why: 'new は子音の音（ニュ）で始まるので a。an は apple のように母音の音で始まる語の前。' },
    { en: 'Is your birthday in July?', ja: 'あなたの誕生日は7月ですか？', extra: ['are'], why: '「〜ですか？」は Is を先頭に出す。your birthday は1つなので Is。月の前は in。' },
    { en: 'Happy birthday to you!', ja: 'お誕生日おめでとう！', extra: ['for'], why: '決まった言い方。「あなたに」は to you。' },
  ] },
  { id: 'g5-u3', grade: 5, unitName: 'Unit 3: Can you play dodgeball?', sentences: [
    { en: 'Can you play the piano?', ja: 'ピアノをひけますか？', extra: ['do'], why: '「〜できますか？」は Can を先頭に。楽器の前には the をつける。can の文に do はいらない。' },
    { en: 'I can swim fast.', ja: '速く泳げます。', extra: ['am'], why: '「だれが→できる→する」で I can swim。can の文に am はいらない。' },
    { en: "I can't ride a unicycle.", ja: '一輪車には乗れません。', extra: ['not'], why: 'can\'t は can not をちぢめた形。もう not が入っている。unicycle は「ユ」の音で始まるので a。' },
    { en: 'Can you cook curry_and_rice?', ja: 'カレーライスを作れますか？', extra: ['are'], why: 'Can を先頭に、you cook …?。can の文に are はいらない。' },
    { en: 'I can play soccer well.', ja: 'サッカーが上手にできます。', extra: ['the'], why: 'スポーツの前には the をつけない（楽器の前にはつける）。well（上手に）は最後。' },
    { en: 'Can you sing well?', ja: '上手に歌えますか？', extra: ['does'], why: 'Can を先頭に。can の文に does はいらない。' },
  ] },
  { id: 'g5-u4', grade: 5, unitName: 'Unit 4: Who is this?', sentences: [
    { en: 'Who is this?', ja: 'この人は誰ですか？', extra: ['are'], why: 'Who（誰）を先に。this（この人）は1人なので is。' },
    { en: 'This is my friend, Ken.', ja: 'こちらは友だちのケンです。', extra: ['am'], why: 'This（こちら）は1人なので is。am は I のときだけ。' },
    { en: 'He can play tennis very well.', ja: 'かれはテニスがとても上手です。', extra: ['is'], why: 'can のあとは play のようなもとの形。can の文に is はいらない。' },
    { en: 'She is good at cooking.', ja: 'かのじょは料理が得意です。', extra: ['are'], why: 'She（かのじょ）は1人なので is。good at ～ で「～が得意」。' },
    { en: 'What can she do?', ja: 'かのじょは何ができますか？', extra: ['does'], why: 'What（何）を先に、can she do?。can の文に does はいらない。' },
    { en: 'He is my brother.', ja: 'かれはぼくの兄です。', extra: ['are'], why: 'He（かれ）は1人なので is。are は you や2人以上のとき。' },
  ] },
  { id: 'g5-u5', grade: 5, unitName: "Unit 5: Let's go to the zoo.", sentences: [
    { en: 'Where is the post_office?', ja: '郵便局はどこですか？', extra: ['are'], why: 'Where（どこ）を先に。the post office は1つなので is。' },
    { en: 'Go straight and turn right.', ja: 'まっすぐ行って、右に曲がってください。', extra: ['to'], why: 'Go straight（まっすぐ行く）と turn right（右に曲がる）を and でつなぐ。to はいらない。' },
    { en: 'Turn left at the corner.', ja: '角を左に曲がってください。', extra: ['in'], why: '「角で」は at the corner。曲がる「地点」には at を使う。' },
    { en: "It's by the park.", ja: '公園のそばにあります。', extra: ['is'], why: 'It\'s は It is をちぢめた形。もう is が入っている。' },
    { en: 'You can see it on your left.', ja: '左がわに見えます。', extra: ['in'], why: '「左がわに」は on your left。' },
    { en: 'Go straight for two blocks.', ja: '2ブロックまっすぐ行ってください。', extra: ['at'], why: '「2ブロックの間」は for two blocks。長さ・きょりには for。' },
  ] },
  { id: 'g5-u6', grade: 5, unitName: 'Unit 6: At a restaurant.', sentences: [
    { en: 'What would you like?', ja: '何になさいますか？', extra: ['do'], why: 'What を先に、would you like?（ていねいな言い方）。would の文に do はいらない。' },
    { en: "I'd like a hamburger.", ja: 'ハンバーガーをください。', extra: ['an'], why: 'I\'d は I would をちぢめた形。hamburger は子音の音で始まるので a。' },
    { en: 'How much is it?', ja: 'いくらですか？', extra: ['many'], why: 'ねだんは How much。many は数えられるものの「いくつ」（How many apples?）。' },
    { en: 'The pizza is 600 yen.', ja: 'ピザは600円です。', extra: ['are'], why: 'The pizza は1つなので is。' },
    { en: 'What would you like to drink?', ja: '飲み物は何になさいますか？', extra: ['does'], why: 'What を先に、would you like to drink?。would の文に does はいらない。' },
    { en: "I'd like orange_juice, please.", ja: 'オレンジジュースをお願いします。', extra: ['am'], why: 'I\'d は I would。please は最後にそえる。am はいらない。' },
  ] },
  { id: 'g5-u7', grade: 5, unitName: 'Unit 7: Welcome to Japan!', sentences: [
    { en: 'Where do you want to go?', ja: 'どこに行きたいですか？', extra: ['does'], why: 'Where（どこ）を先に、do you want to go?。you のときは do。' },
    { en: 'I want to go to Okinawa.', ja: '沖縄に行きたいです。', extra: ['at'], why: '「沖縄に行く」は go to Okinawa。行き先には to。' },
    { en: 'Why do you want to go there?', ja: 'どうしてそこに行きたいのですか？', extra: ['are'], why: 'Why（どうして）を先に、do you want …?。want がある文に are はいらない。' },
    { en: 'I want to see the sea.', ja: '海が見たいです。', extra: ['look'], why: '「（自然に）見える・見物する」は see。look は「（目を向けて）見る」で、look at ～ の形で使う。' },
    { en: 'You can eat fresh fish.', ja: '新鮮な魚が食べられます。', extra: ['are'], why: 'can のあとは eat のようなもとの形。can の文に are はいらない。' },
    { en: 'We have a summer_festival in August.', ja: '8月に夏祭りがあります。', extra: ['at'], why: '月の前は in（in August）。at は時刻（at 6:30）に使う。' },
  ] },
  { id: 'g5-u8', grade: 5, unitName: 'Unit 8: Who is your hero?', sentences: [
    { en: 'Who is your hero?', ja: 'あなたのヒーローは誰ですか？', extra: ['are'], why: 'Who（誰）を先に。your hero は1人なので is。' },
    { en: 'My hero is my mother.', ja: 'わたしのヒーローはお母さんです。', extra: ['am'], why: 'My hero は1人なので is。am は I のときだけ。' },
    { en: 'She is very kind.', ja: 'かのじょはとてもやさしいです。', extra: ['are'], why: 'She（かのじょ）は1人なので is。' },
    { en: 'He is good at playing soccer.', ja: 'かれはサッカーをするのが得意です。', extra: ['can'], why: 'be good at ～ing で「～するのが得意」。is があるので can はいらない。' },
    { en: 'She can cook well.', ja: 'かのじょは上手に料理ができます。', extra: ['is'], why: 'can のあとは cook のようなもとの形。can の文に is はいらない。' },
    { en: 'Why is he your hero?', ja: 'どうしてかれがあなたのヒーローなのですか？', extra: ['does'], why: 'Why を先に、is he …?。is の文に does はいらない。' },
  ] },

  // ===== 6年生 =====
  { id: 'g6-u1', grade: 6, unitName: 'Unit 1: This is me!', sentences: [
    { en: 'Where are you from?', ja: 'どこの出身ですか？', extra: ['is'], why: 'Where を先に。you のときは are。' },
    { en: 'Nice to meet you, too.', ja: 'こちらこそ、はじめまして。', extra: ['two'], why: '「～も」は too。two は数の 2。' },
    { en: 'I can speak Japanese and English.', ja: '日本語と英語が話せます。', extra: ['am'], why: 'can のあとは speak のようなもとの形。can の文に am はいらない。' },
    { en: 'My birthday is April_2nd.', ja: 'わたしの誕生日は4月2日です。', extra: ['in'], why: '日付まで言うときは in はいらない（in April は月だけのとき）。' },
    { en: "I'm good at swimming.", ja: '水泳が得意です。', extra: ['can'], why: 'I\'m は I am。good at ～ing で「～が得意」。can はいらない。' },
    { en: 'What sport do you like?', ja: '何のスポーツが好きですか？', extra: ['are'], why: 'What sport（何のスポーツ）を先に、そのあと do you like?。like がある文に are はいらない。' },
  ] },
  { id: 'g6-u2', grade: 6, unitName: 'Unit 2: My Daily Schedule', sentences: [
    { en: 'What time do you get up?', ja: '何時に起きますか？', extra: ['does'], why: 'What time（何時）を先に、do you get up?。you のときは do。' },
    { en: 'I get up at 6:30.', ja: '6時半に起きます。', extra: ['in'], why: '時刻の前は at。' },
    { en: 'I usually go to bed at 9:30.', ja: 'たいてい9時半にねます。', extra: ['on'], why: 'usually（たいてい）は go の前。時刻の前は at。' },
    { en: 'What do you do on Sundays?', ja: '日曜日は何をしますか？', extra: ['in'], why: '曜日の前は on。1つめの do は質問の形、2つめの do は「する」。' },
    { en: 'I always walk my dog.', ja: 'いつも犬の散歩をします。', extra: ['am'], why: 'always（いつも）は walk の前。walk がある文に am はいらない。' },
    { en: 'I sometimes wash the dishes.', ja: 'ときどき皿をあらいます。', extra: ['washes'], why: 'I のときは wash（washes は he・she のとき）。sometimes は wash の前。' },
  ] },
  { id: 'g6-u3', grade: 6, unitName: 'Unit 3: My Weekend', sentences: [
    { en: 'How was your weekend?', ja: '週末はどうでしたか？', extra: ['were'], why: 'How を先に。週末は過去で、1つなので was（were は you や2つ以上）。' },
    { en: 'I went to the park.', ja: '公園に行きました。', extra: ['go'], why: '「行きました」は過去なので went（go の過去の形）。' },
    { en: 'I played soccer with my friends.', ja: '友だちとサッカーをしました。', extra: ['play'], why: '「しました」は過去なので played。with my friends は最後。' },
    { en: 'I ate pizza for lunch.', ja: '昼ごはんにピザを食べました。', extra: ['eat'], why: '「食べました」は過去なので ate（eat の過去の形）。' },
    { en: 'I saw a movie on Sunday.', ja: '日曜日に映画を見ました。', extra: ['see'], why: '「見ました」は過去なので saw（see の過去の形）。曜日の前は on。' },
    { en: 'What did you do on Saturday?', ja: '土曜日は何をしましたか？', extra: ['does'], why: '過去のことを聞くので did。does は今のこと（he・she）。' },
  ] },
  { id: 'g6-u4', grade: 6, unitName: "Unit 4: Let's see the world.", sentences: [
    { en: "Let's go to Australia.", ja: 'オーストラリアに行きましょう。', extra: ['at'], why: '行き先には to（go to ～）。' },
    { en: 'You can see many unique animals.', ja: 'めずらしい動物がたくさん見られます。', extra: ['are'], why: 'can のあとは see のようなもとの形。can の文に are はいらない。' },
    { en: 'You can eat delicious pizza.', ja: 'おいしいピザが食べられます。', extra: ['is'], why: 'can のあとは eat。can の文に is はいらない。' },
    { en: "It's a beautiful country.", ja: '美しい国です。', extra: ['an'], why: 'beautiful は子音の音（ビュ）で始まるので a。' },
    { en: 'Why do you want to go to Italy?', ja: 'どうしてイタリアに行きたいのですか？', extra: ['does'], why: 'Why を先に、do you want …?。you のときは do。' },
    { en: 'I want to visit Egypt.', ja: 'エジプトをおとずれたいです。', extra: ['go'], why: 'visit（おとずれる）のあとはすぐ場所。go なら go to Egypt になる。' },
  ] },
  { id: 'g6-u5', grade: 6, unitName: 'Unit 5: Where is it from?', sentences: [
    { en: 'Where is it from?', ja: 'それはどこから来ましたか？', extra: ['are'], why: 'Where を先に、is it from?。it（それ）は1つなので is。' },
    { en: 'This sweater is from New_Zealand.', ja: 'このセーターはニュージーランド産です。', extra: ['are'], why: 'This sweater は1つなので is。' },
    { en: 'These shoes are from Vietnam.', ja: 'このくつはベトナム産です。', extra: ['is'], why: 'These shoes（このくつ）は2つ以上なので are。' },
    { en: 'Where is your cap from?', ja: 'あなたのぼうしはどこ産ですか？', extra: ['does'], why: 'Where を先に、is your cap from?。is の文に does はいらない。' },
    { en: 'This is my favorite sweater.', ja: 'これはわたしのお気に入りのセーターです。', extra: ['am'], why: 'This は1つなので is。am は I のときだけ。' },
    { en: 'We eat beef from Australia.', ja: 'わたしたちはオーストラリア産の牛肉を食べます。', extra: ['at'], why: '「～から来た・～産」は from。' },
  ] },
  { id: 'g6-u6', grade: 6, unitName: 'Unit 6: Save the animals.', sentences: [
    { en: 'What do sea_turtles eat?', ja: 'ウミガメは何を食べますか？', extra: ['does'], why: 'sea turtles（ウミガメたち）は2ひき以上なので do。' },
    { en: 'Sea_turtles eat jellyfish.', ja: 'ウミガメはクラゲを食べます。', extra: ['eats'], why: 'sea turtles は2ひき以上なので eat（eats は he・she・1ぴきのとき）。' },
    { en: 'Where do lions live?', ja: 'ライオンはどこに住んでいますか？', extra: ['does'], why: 'lions（ライオンたち）は2頭以上なので do。' },
    { en: 'Lions live in the savanna.', ja: 'ライオンはサバンナに住んでいます。', extra: ['lives'], why: 'lions は2頭以上なので live（lives は1頭のとき）。' },
    { en: 'Sea_turtles are in danger.', ja: 'ウミガメが危ない。', extra: ['is'], why: 'sea turtles は2ひき以上なので are。' },
    { en: 'We can pick_up trash.', ja: 'わたしたちはごみを拾うことができます。', extra: ['are'], why: 'can のあとは pick up のようなもとの形。can の文に are はいらない。' },
    { en: 'Plastic is a big problem.', ja: 'プラスチックは大きな問題です。', extra: ['are'], why: 'Plastic は1つのものとして数えるので is。' },
  ] },
  { id: 'g6-u7', grade: 6, unitName: 'Unit 7: My Best Memory', sentences: [
    { en: 'What is your best memory?', ja: '一番の思い出は何ですか？', extra: ['are'], why: 'What を先に。your best memory は1つなので is。' },
    { en: 'My best memory is the school_trip.', ja: '一番の思い出は修学旅行です。', extra: ['am'], why: 'My best memory は1つなので is。am は I のときだけ。' },
    { en: 'We went to Kyoto.', ja: 'わたしたちは京都に行きました。', extra: ['go'], why: '「行きました」は過去なので went。' },
    { en: 'We saw a big castle.', ja: '大きなお城を見ました。', extra: ['see'], why: '「見ました」は過去なので saw。' },
    { en: 'I enjoyed the sports_day.', ja: '運動会を楽しみました。', extra: ['enjoy'], why: '「楽しみました」は過去なので enjoyed。' },
    { en: 'It was a lot of fun.', ja: 'とても楽しかったです。', extra: ['were'], why: 'It は1つなので was（were は you や2つ以上）。' },
  ] },
  { id: 'g6-u8', grade: 6, unitName: 'Unit 8: My Future, My Dream', sentences: [
    { en: 'What do you want to be?', ja: '将来、何になりたいですか？', extra: ['are'], why: 'What を先に、do you want to be?。want がある文に are はいらない。' },
    { en: 'I want to be a vet.', ja: 'じゅう医になりたいです。', extra: ['an'], why: 'vet は子音の音で始まるので a。' },
    { en: 'I like animals very much.', ja: '動物がとても好きです。', extra: ['likes'], why: 'I のときは like（likes は he・she のとき）。' },
    { en: 'I want to help sick animals.', ja: '病気の動物を助けたいです。', extra: ['helps'], why: 'want to のあとはもとの形の help。' },
    { en: 'I want to join the soccer_team.', ja: 'サッカー部に入りたいです。', extra: ['at'], why: 'join（入る）のあとはすぐ「何に」。at はいらない。' },
    { en: "I'm good at drawing pictures.", ja: '絵をかくのが得意です。', extra: ['can'], why: 'I\'m は I am。good at ～ing で「～が得意」。can はいらない。' },
  ] },
];

/** 文をカードに分ける。終わりの記号は別に返す。先頭の大文字は小文字にもどす（I は そのまま） */
export const toCards = (en: string): { words: string[]; end: string } => {
  const m = en.match(/^(.*?)([.?!])$/);
  const body = m ? m[1] : en;
  const end = m ? m[2] : '';
  const words = body.split(' ').map(w => w.replace(/_/g, ' '));
  if (!/^I(\b|')/.test(words[0])) words[0] = words[0].charAt(0).toLowerCase() + words[0].slice(1);
  return { words, end };
};
