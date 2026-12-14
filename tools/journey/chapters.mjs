// Chapters point at story frames, including title cards and the first picture
// in each new room. An input marker can occur minutes before/after a crossing.
import assert from 'node:assert/strict'
import { numbers, roomName, titles } from '../../src/story/places.js'
import { reels } from '../../src/cinema/film.js'

export function cueSheet(score, { first = 0, end = score.frames, segment = false } = {}) {
  const { story, passed, speed: fps, fromArchive: bonus } = score
  assert.ok(Number.isInteger(first) && Number.isInteger(end) && first >= 0 && end > first && end <= score.frames)
  if (segment) return [{ frame: first, title: '水底の声' }]
  assert.ok(first === 0 && end === score.frames, 'Use segment mode for excerpts')
  const list = []
  function cue(seconds, title, key) {
    assert.ok(Number.isFinite(seconds) && title, 'Missing chapter cue ' + key)
    const frame = Math.round(seconds * fps)
    assert.ok(frame > (list.at(-1)?.frame ?? -1) && frame < end, 'Out of order chapter ' + title)
    list.push({ frame, title })
  }
  const mark = (key, title) => cue(passed.find(([id]) => id === key)?.[1], title, key)
  const slate = (key, title) => cue(story.find((row) => row[1] === 'slate' && row[4] === key)?.[0], title, key)
  const chapter = (i) => '第' + numbers[i] + '章　' + titles[i]
  const room = (id, title = roomName(id)) => {
    const start = list.at(-1).frame
    // The broadcast room is revisited later in chapter six.
    cue(story.find((row) => row[3] === id && Math.round(row[0] * fps) > start)?.[0], title, id)
  }
  const film = (key) =>
    cue(story.find((row) => row[1] === 'film' && row[2] === key)?.[0], '映像「' + reels[key].name + '」', key)

  if (bonus) {
    assert.equal(score.ending, bonus, 'The loaded save must reach the requested ending')
    cue(0, '記録をひらく')
    mark('atTheLatch', '玄関')
    if (bonus === 'star') {
      mark('childGone', '朝の屋根')
      mark('grab61', roomName('shop61'))
      mark('pay61', '半券の包み')
    } else if (bonus === 'candles') {
      mark('lightsOff', '食卓')
      mark('fridge', '小さな窓')
    } else {
      assert.equal(bonus, 'filing')
      mark('whoCalls', '黒電話')
      mark('footstool', '足台')
    }
  } else {
    cue(0, chapter(0))
    film('eye')
    slate('woke', roomName('home'))
    slate('learnHook', roomName('night'))

    slate('postIn', chapter(1))
    room('post')
    room('school', '汐見小学校　音楽室')
    room('harbor')
    film('bird')
    room('studio')

    slate('lockerIn', chapter(2))
    room('bell')
    room('air')
    room('duct')
    room('bunks')
    room('gantry')
    film('glass')

    slate('thresholdIn', chapter(3))
    room('tatami')
    room('clinic')
    slate('inFair', '夏祭り')
    slate('inWest', roomName('summer'))
    film('twins')

    slate('saltRim', chapter(4))
    room('pier')
    room('ward')
    slate('entered78', '高台の社務所　避難所')
    slate('entered90', roomName('tower'))
    film('once')

    slate('inside02', chapter(5))
    slate('entered03', roomName('archive'))
    mark('twoTracks', '白い印')
    slate('onWharf40', roomName('waiting'))
    mark('lastCall40', '西桟橋の白電話')
    slate('beach00', roomName('shore'))
    film('diving')
    slate('sink00', roomName('basin'))
    film('upstream')
    slate('hundred41', roomName('shaft'))
    room('studio', 'ふたたび町内放送室へ')
    slate('gust46', roomName('choir'))
    mark('bellCord', '時報まで一分')
    room('lantern')
    film('outside')
    mark('lastRoofs', '朝の屋根')
    slate('entered56', roomName('onair'))
    slate('dialTone57', '最後の通話')
    slate('morning58', '朝ごはん')
    mark('beforeKnock59', '玄関')
    slate('morning61', '午前六時二十二分')
  }
  // Keep the name of the ending out of the chapter menu.
  const last = story.findLast((row) => row[1] === 'film')
  assert.ok(last && last[2] === score.ending, 'The last shot must lead to the chosen ending')
  cue(last[0], '終幕')
  const roll = story.at(-1)
  assert.ok(!roll[1] && roll[0] > last[0], 'Missing credits')
  cue(roll[0], 'エンドクレジット')
  return list
}

export function chapterTimes(chapters, fps, first = 0) {
  return chapters.map(
    ({ frame, title }) => new Date(((frame - first) * 1000) / fps).toISOString().slice(11, 19) + '　' + title
  )
}
