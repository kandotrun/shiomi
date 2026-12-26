# 水底の声　The Line Below

<a href="https://shiomi.2-38.com/trailer/#play">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="trailer/poster.jpg">
    <img src="trailer/preview.webp" width="100%" alt="『水底の声』の予告編を再生（36秒、音声あり）">
  </picture>
</a>

[予告編を見る（36秒）](https://shiomi.2-38.com/trailer/#play)　[本編を遊ぶ](https://shiomi.2-38.com/)　[短編を遊ぶ](https://shiomi.2-38.com/short/)

水深46メートルの放送局で、十二年前に行方不明になった父から電話がかかってくる。受話器を上げると、扉の向こうに昔の台所が現れる。向こうから足音が近づく。父が渡りきるまで、待てるだろうか。

予告編ではゲームのプレイ映像と新たに制作したCGを組み合わせました。日本語と英語の字幕を選べます。

## 本編

PCのブラウザで、キーボードとマウスを使って遊ぶ一人称パルクールホラーです。全6章で、結末は4通り。手紙を読んだり寄り道をしたりしながら進むと、1周の目安は約3時間です。

進み具合はブラウザに自動で保存されます。先行公開版を遊んだ人は同じブラウザで「つづきから」を選んでください。

ほかの結末を見たいときは、「ロード」で「玄関の戸を開ける前から」を選べます。この記録は第6章の終盤に残ります。

タイトルの「その他」から、ダウンロード版も入手できます。ZIPファイルを解凍し、フォルダにある `index.html` を開くと、オフラインで遊べます。オンライン版とダウンロード版のセーブデータは別々です。

ソースコードとテストには、物語の核心に触れる記述があります。

## 手元で遊ぶ

Node.js 22とWebGL 2に対応したブラウザを使います。リポジトリのルートで次のコマンドを実行してください。

```sh
npm ci
npm run dev
```

起動したら[ゲーム画面](http://127.0.0.1:46791/)を開いてください。台詞、音楽、効果音を同梱しているので、再生にAPIキーは必要ありません。

台詞の音声は ElevenLabs の Eleven v4 で合成しました。父の修一には Ishibashi、澪にはもりおき、六歳の澪には Yui の声を使いました。東の声は提供者の許可を得て使っています。音声ファイルは MIT License の対象外です。声の音量や字幕の表示は設定で変更できます。

| 操作 | キー |
| --- | --- |
| 歩く、走る | WASD、Shiftを押しながらWASD |
| 見回す | マウスを動かす、または矢印キーを押す |
| マウス感度 | `,` で下げる、`.` で上げる、`0` で 100% に戻す。設定画面では 10% から 300% まで調整できる。 |
| 跳ぶ、縁をつかむ | Space、空中でSpaceを長押し |
| かがむ、滑り込む | CかCtrl。走りながら押すと滑り込む |
| 調べる | E、左クリック |
| 手帳を開く | N、Tab |
| 一時停止、設定 | Esc |
| 電話を切る、直前の相手にかけ直す | Q、右クリック |

## 配信用ファイルを作る

`npm run build` で、配信用のファイルを `dist/` に、ダウンロード用のZIPを `releases/` に作ります。`dist/` をそのまま配信すると、ゲーム内のメニューからもZIPをダウンロードできます。
正常にビルドした後、`node tests/distribution.mjs` で配信用の各断片の長さと SHA-256、並び順を検査し、全体が配布用 ZIP と一致することを確認できます。

短編は別作品です。短編も同じサイトで配信するときは、環境変数 `SHIOMI_SHORT` に短編のビルド先を指定します。`npm run build -- --required-short` を実行すると、必要なファイルが欠けていればビルドを中止します。

## ゲームの仕組みとテスト

`npm test` で、足場を渡れるか、調べる場所に手が届くか、会話の分岐やセーブの復元が正しく動くかを確認できます。音を追う敵の挙動と追跡区間の制限時間も検証します。

- 通話でつながった二つの部屋を[描画エンジン](src/graphics)が同時に描きます。
- [照明の計算](tools/light.cpp)にはEmbree 4を使います。光が壁や床に当たって周囲を照らす様子を事前に計算します。計算結果を同梱しているので、ゲームの起動時にこの処理は走りません。
- [美術と地形](src/place)に家具や足場、[布の計算](tools/drape.cpp)に毛布の折り目、[印刷物](tools/prints.mjs)に掲示物や伝票の作り方をまとめました。
- [物語](src/story)に台詞と進行条件、[映像](src/cinema)にカメラの動きとカットの切り替えがあります。

ゲームで使ったCC0素材の出典は、[ambientCGの美術素材](art/sources.json)と[足音](art/foley.json)に分けてまとめました。同梱している[フォントの利用条件](assets/fonts/NOTICE.txt)も掲載しています。ヒラギノは端末にインストールされている場合に使います。

## 本編を通して動作を確かめる

[通しプレイ用のツール](tools/journey)で、タイトル画面から結末の一つまで、マウスやキーの操作を再現できます。どの道を通り、どの返事を選ぶかは [route.ts](tools/journey/route.ts) に書いてあります。まず描画と音を省いて、最後まで進むか確認してください。

```sh
npx playwright install chromium
node tools/journey/prepare.mjs --dry
TAG=reading FPS=60 LIMIT=12178 node .work/walk-check/run.mjs
```

映像も残す場合はFFmpeg（libx264とAACを含むもの）とffprobeを用意してください。次の例ではMacのChromeで全編をフルHD、毎秒60フレームで収録します。収録には数時間かかります。ディスクには作業用も含めて50GB以上の空きを確保してください。

収録ツールはメモリが16GB以下なら標準画質、それより多ければ最高画質で起動します。最高画質ではGPUのメモリが足りなくなることがあります。負荷を抑えるには映像を収録する行の `TAG=scene` の前に `MOVIE_QUALITY=low` を付けてください。画質は軽い順に `low`、`normal`、`high`、`ultra` から選べます。

```sh
TAG=sound MIX=1 FPS=60 LIMIT=12178 node .work/walk-check/run.mjs
node tools/journey/prepare.mjs
export GAME_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TAG=scene FPS=60 LIMIT=12178 REEL=120 QUICK=1 PICTURE=1 W=1920 JPEG=97 CRF=16 node .work/walk/run.mjs
SOUND=sound REELS=scene TAG=full node tools/journey/assemble.mjs
```

収録ツールは映像を2分ずつに区切って記録します。映像と音声の場面が同じフレームで切り替わるかを照合してから、1本の動画にまとめます。

出力先は `releases/shiomi-full.mp4` です。チャプターを選ぶと、各章の冒頭や部屋に入ったところ、ムービーの始まりから見られます。

発言者や台詞を検索したいときは、同じフォルダの `shiomi-full.ja.srt` または `shiomi-full.ja.vtt` をテキストエディタで開いてください。ゲーム中に表示した字幕を、時刻とともに記録しています。

撮り直すたびに `TAG` に別の名前を付けてください。全編を撮り直したら、結合時の `SOUND` と `REELS` にも新しい名前を指定します。

映像だけを部分的に撮り直すときは、元の映像と同じ長さの区切りを使います。次の例では冒頭の2分と、4分から6分までを差し替えます。範囲は最初のフレームを0と数え、終了位置のフレームは含めません。

```sh
TAG=retake FPS=60 LIMIT=360 REEL=120 QUICK=1 PICTURE=1 W=1920 JPEG=97 CRF=16 PICKUPS=0-7200,14400-21600 node .work/walk/run.mjs
SOUND=sound REELS=scene PICKUPS=retake TAG=revised node tools/journey/assemble.mjs
```

撮り直さない場面でも、冒頭から同じ操作を再現します。操作や視点、場面が切り替わる時刻が元の記録とずれた場合は、結合を中止します。

## Feedback / 要望・不具合報告

不具合報告や機能要望は、人間・AI エージェントのどちらからでも統一窓口へ送れます（個人情報や API キーなどの秘密情報は含めないでください）。

- 仕様・Web 案内: https://kan.2-38.com/feedback
- AI エージェント向けスキル: https://kan.2-38.com/SKILL.md
- 公開 MCP: `https://kan.2-38.com/mcp`（`get_feedback_challenge` → `submit_feedback`、`project: "kandotrun/shiomi"`）

## ライセンス

このリポジトリは [MIT License](LICENSE) で公開しています。ただし、台詞と物語（[`src/story/`](src/story) など）、声、音楽、効果音、絵、題字と、予告編の映像、音声、画像、字幕は対象外で、再利用は許諾していません。コードに書かれた台詞、物語の文、曲、絵、図柄も対象外です。CC0素材とフォントには、それぞれの条件が適用されます。

対象外の物の一覧は [ASSETS.md](ASSETS.md) に、第三者のコードの著作権表示は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にまとめました。
