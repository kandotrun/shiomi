// Only films already seen are named in the album. A new ending keeps the
// previous ones even after a rewind or a new trip.
export type Outcome = {
  id: string
  title: string
  print: string
  caption: string
  detail: string
}
export const endings: Outcome[] = [
  { id: 'candles', title: 'ただいま', print: 'album31', caption: '指が、写るで。', detail: '高瀬家のアルバム' },
  {
    id: 'star',
    title: '星の配達',
    print: 'album32',
    caption: 'そこ、押さえとってね。',
    detail: '八月三十一日　高瀬家の玄関'
  },
  { id: 'portion', title: '一人分', print: 'album35', caption: '今日は、一本ずつ。', detail: '八月三十一日　西の波止場' },
  { id: 'filing', title: '迎え係', print: 'denial60', caption: '本人が応答。', detail: '九月一日　防災課' }
]
export const outcome = (id: string) => endings.find((v) => v.id === id)

type Credit = { length: number; title: string; entries?: [string, string][]; note?: string }
export function cards(id: string): Credit[] {
  const branch = outcome(id)
  if (!branch) throw new Error('Unknown ending')
  return [
    { length: 7.75, title: branch.title, note: branch.detail },
    {
      length: 7.25,
      title: '声',
      entries: [
        ['高瀬 澪', 'もりおき'],
        ['高瀬 修一', 'Ishibashi'],
        ['六歳の澪', 'Yui']
      ]
    },
    {
      length: 6.25,
      title: '録音',
      entries: [
        ['音声合成', 'ElevenLabs　Eleven v4'],
        ['音楽', '夕飯の支度　　帰りの船'],
        ['', '防波堤　　明け方の四拍子']
      ]
    },
    {
      length: 6.5,
      title: '美術',
      entries: [
        ['素材', 'ambientCG'],
        ['文字', 'ヒラギノ　　Noto CJK'],
        ['', 'Klee One　　Yomogi']
      ],
      note: '家族写真など一部の素材に生成AIを使用しました。'
    },
    { length: 7.25, title: '水底の声', note: '制作　汐見海底放送局' },
    { length: 5.25, title: '終' }
  ]
}
export function rolling(id: string, t: number) {
  const list = cards(id)
  let start = 0
  for (let i = 0; i < list.length; i++) {
    const card = list[i],
      p = t - start
    if (p < card.length) {
      const fade = Math.max(0, Math.min(1, (p - 0.223) / 1.002, (card.length - p - 0.131) / 0.796))
      return { card, index: i, opacity: fade * fade * (3 - 2 * fade) }
    }
    start += card.length
  }
  return null
}
