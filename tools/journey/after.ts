// Bonus chapters start at the title screen of a real, finished playthrough.
// Use the game's own door bookmark. No gains or story flags are written here.
import { programme, hands, type Step } from './route.ts'
const { pause, click, press, waitFor, face, aim, mark, go, take, flag, stroll, choose, read, walk } = hands
export function after(ending: string): Step[] {
  if (!['filing', 'star', 'candles'].includes(ending)) throw Error('Unknown bonus ending')
  const main = programme()
  const index = (name: string) => {
    const i = main.findIndex((a) => a[0] === 'mark' && a[1] === name)
    if (i < 0) throw Error('Lost route marker ' + name)
    return i
  }
  const start: Step[] = [
    pause(1.857),
    click('load', 0.797),
    pause(2.618),
    click('[data-do="slotLoad"][data-key="threshold59"]', 0.927),
    waitFor(),
    pause(1.68),
    face(0.595, 0.021, 1.174, 0.062),
    pause(0.644),
    mark('atTheLatch'),
    take('front58')
  ]
  const end: Step[] = [waitFor('farewell', ending), pause(5.7), mark('endOfPage')]
  switch (ending) {
    case 'candles':
      return [
        ...start,
        waitFor('trial', 'homecoming59', 15.173),
        press('KeyQ'),
        waitFor(),
        flag('dad59'),
        ...main.slice(index('papa59'), index('sit59') + 1),
        pause(0.724),
        take('supper'),
        ...choose(1, 5.793),
        waitFor(),
        flag('stayHome59'),
        mark('lightsOff'),
        face(0.757, -2.521, 1.405, 1.564),
        go('x', -0.982, -1, stroll),
        face(0.651, -1.373, 1.023, 4.146),
        go('z', 2.938, 1, stroll),
        pause(0.22),
        face(0.489, -1.395, 0.991, 3.855),
        pause(0.435),
        mark('soupTonight'),
        take('blue58'),
        waitFor(),
        flag('soup60'),
        face(0.941, 2.437, 1.37, 3.221),
        go('x', 0.435, 1, stroll),
        face(0.677, 1.619, 1.448, 3.471),
        pause(0.718),
        mark('fridge'),
        take('fridge'),
        ...end
      ]
    case 'filing':
      return [
        ...start,
        waitFor('trial', 'homecoming59', 13.25),
        pause(15.109),
        waitFor(),
        flag('both59'),
        pause(0.471),
        face(0.714, 2.236, 1.197, 1.154),
        go('x', 1.686, 1, stroll),
        face(0.829, 2.529, 1.266, 2.45),
        pause(0.337),
        mark('whoCalls'),
        take('kphone'),
        ...choose(0, 4.6),
        waitFor(),
        flag('ring60'),
        face(0.625, 1.867, 0.367, 2.439),
        pause(0.817),
        mark('footstool'),
        take('bunny58'),
        ...read(9.619),
        ...end
      ]
    default:
      return [
        ...start,
        waitFor('trial', 'homecoming59', 3.382),
        press('KeyQ'),
        waitFor(),
        flag('locked59'),
        mark('noOne'),
        pause(0.904),
        ...main.slice(index('haveToGo') + 1, index('outOfFrame') - 2),
        ...end
      ]
  }
}
