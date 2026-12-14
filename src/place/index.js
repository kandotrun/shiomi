import {counter61,cove61,slip61} from './mikan61.ts'
import {shop61} from './shop61.ts'
import {negatives60} from './negatives60.ts'
import {walkway} from './walkway.ts'
import {table58} from './table58.ts'
import {lastline} from './lastline57.ts'
import {onair56} from './onair56.ts'
import {macro56} from './faders56.ts'
import {aloft} from './aloft55.ts'
import {choir} from './choir.ts'
import {choirWater} from '../graphics/lineSea.ts'
import {eastHome,western} from './twilight.ts'
import {fishPond,evening} from './festival.ts'
import {lightbox,photoShop} from './photograph.ts'
import {makeSet} from './stage.ts'
import {switch14} from './relay14.ts'
import {night} from './night.js'
import {kitchen} from './house.js'
import {shaft} from './shaft.js'
import {closeSets} from './close.js'
import {coastShop} from './post.js'
import {pelagic} from './sea.js'
import {instruments} from './instruments.js'
import {lantern} from './lantern52.ts'
import {primary} from './school.js'
import {terminal} from './harbor.js'
import {boardProps} from './boarding.js'
import {playhouse} from './theatre.js'
import {editingSet} from './reels.js'
import {voiceStage} from './studio.js'
import {drying} from './bell.js'
import {macroWet} from './tallies.js'
import {pumping} from './pumping.js'
import {relaySets} from './circuit.js'
import {gaugeSets} from './gauges.js'
import {gallery} from './duct.js'
import {bunks,icebox} from './bunks.js'
import {hoistTower} from './gantry.js'
import {balanceScale} from './scale.js'
import {familyRoom} from './tatami.ts'
import {inkTest,paperTrace} from './proof.ts'
import {petition} from './receipt.ts'
import {floodRoom} from './reservoir.ts'
import {sanctuary} from './refuge.ts'
import {ward} from './ward.ts'
import {questionDesk} from './carbon.ts'
import {registerTray} from './tagtray.ts'
import {alidadeTable} from './alidade.ts'
import {chart} from './chart.ts'
import {westGate} from './west.ts'
import {tower} from './tower.ts'
import {sleepOver,waitingRoom} from './thread.ts'
import {terminal40} from './quay.ts'
import {hall03} from './vault.ts'
import {exchange02} from './exchange.ts'
import {twoFish} from './lock.ts'
import {fareCounter} from './fare.ts'
import {listeningDeck} from './console03.ts'
import {parentRack} from './trunk.ts'
import {delayCabinet} from './delayStand.ts'
import {reader572} from './reader.ts'
import {catch41} from './childLock.ts'
import {basin} from './basin.ts'
import {bathroom} from './ofuro.ts'
import {shore00} from './beach.ts'
export const sets={
 slip61:{build:slip61,mini:true,precise:true,reflections:false,density:328,width:3584,amb:[.071,.074,.11],fog:[.142,.118,.097,.021]},
 cove61:{build:cove61,outdoor:true,mini:true,precise:true,density:39,width:3072,sky:[.244,.91,-1.289,3],water:-1.289,headroom:47,amb:[.146,.174,.223],fog:[.417,.368,.321,.013],spill:[.443,.339,.28]},
 counter61:{build:counter61,macro:true,mini:true,precise:true,reflections:false,density:691,width:3584,amb:[.065,.057,.048],fog:[.146,.117,.082,.066]},
 shop61:{build:shop61,outdoor:true,precise:true,density:29,width:4096,sky:[.244,.917,-4.423,3],water:-4.423,route:{kill:-2.13},headroom:13.3,amb:[.146,.155,.187],fog:[.471,.351,.264,.0141],spill:[.366,.281,.166]},
 negatives60:{build:negatives60,macro:true,mini:true,precise:true,reflections:false,density:643,width:3584,amb:[.045,.04,.042],fog:[.083,.077,.086,.016]},
 basin:{build:basin,density:39,width:4096,precise:true,reflections:true,water:-2.864,route:{kill:-3.099},headroom:48,amb:[.026,.037,.044],fog:[.025,.044,.052,.019]},
 bathroom:{build:bathroom,macro:true,density:175,width:3584,reflections:true,water:.601,amb:[.035,.055,.061],fog:[.041,.072,.082,.078]},
 walkway:{build:walkway,outdoor:true,precise:true,density:53,width:4096,sky:[-.451,.983,-4.626,3],water:-4.626,headroom:32,amb:[.057,.081,.104],fog:[.153,.166,.183,.0256],spill:[.226,.108,.039]},
 table58:{build:table58,precise:true,density:159,width:4096,amb:[.024,.023,.021],fog:[.071,.06,.052,.018]},
 lastline:{build:lastline,outdoor:true,precise:true,density:23,width:4096,sky:[.244,.91,-4.82,3],water:-4.82,route:{kill:-4.63},headroom:32,amb:[.111,.127,.177],fog:[.365,.315,.263,.0106],spill:[.443,.339,.28]},
 aloft:{build:aloft,outdoor:true,precise:true,density:26,width:4096,sky:[.244,.91,-10,3],water:-10,route:{kill:-9.67},headroom:29,amb:[.112,.114,.163],fog:[.361,.317,.306,.0124],spill:[.421,.31,.264]},
 choir:{build:choir,outdoor:true,precise:true,density:19,width:4096,sky:[.244,.85,choirWater,3],water:choirWater,route:{kill:-1.598},headroom:28,amb:[.058,.051,.069],fog:[.146,.151,.181,.012],spill:[.166,.204,.241]},
 shore:{build:shore00,outdoor:true,precise:true,density:17,width:3584,sky:[-.275,.96,-.397,2],water:-.397,route:{kill:-.741},headroom:10.71,amb:[.031,.042,.061],fog:[.029,.062,.101,.019],spill:[.111,.168,.209]},
 waiting:{build:terminal40,precise:true,outdoor:true,density:18,width:3840,sky:[.953,.966,-.97,1],water:-.968,rain:[.116,54.72,-.968,1.414],wind:[2.448,-1.378],route:{kill:-1.379},headroom:13.66,amb:[.069,.078,.088],fog:[.036,.062,.088,.021],spill:[.223,.182,.18]},
 archive:{build:hall03,precise:true,density:14,width:3840,sea:true,water:-3.748,route:{kill:-4.139},headroom:21.293,amb:[.024,.028,.027],fog:[.033,.042,.041,.022],spill:[.491,.37,.262]},
 post14:{build:switch14,macro:true,reflections:false,density:1356,width:4096,amb:[.046,.056,.061],fog:[.021,.024,.026,.009]},
 onair:{build:onair56,arrival:[-.191,1.031],precise:true,density:78,width:3584,amb:[.029,.032,.034],fog:[.086,.073,.053,.029]},
 liveDesk:{build:macro56,macro:true,reflections:false,density:1315,width:3072,amb:[.037,.048,.044],fog:[.045,.044,.047,.004]},
 delayCabinet:{build:delayCabinet,macro:true,reflections:false,density:1450,width:4096,amb:[.036,.059,.046],fog:[.037,.032,.021,.002]},
 reader572:{build:reader572,macro:true,reflections:false,density:1200,width:3072,amb:[.047,.067,.053],fog:[.061,.041,.026,.002]},
 padlock41:{build:catch41,macro:true,reflections:false,density:624,width:3072,amb:[.067,.061,.05],fog:[.072,.035,.023,.003]},
 catch00:{build:twoFish,macro:true,reflections:false,density:83,width:1536,amb:[.076,.061,.052],fog:[.071,.043,.029,.003]},
 fare40:{build:fareCounter,macro:true,reflections:false,density:1411,width:4096,amb:[.074,.064,.062],fog:[.072,.035,.023,.003]},
 listen03:{build:listeningDeck,macro:true,reflections:false,density:536,width:3584,amb:[.082,.076,.067],fog:[.076,.051,.024,.012]},
 trunk:{build:parentRack,macro:true,reflections:false,density:841,width:2048,amb:[.084,.067,.063],fog:[.064,.047,.03,.019]},
 deep:{build:exchange02,precise:true,density:16,width:3584,sea:true,water:-2.714,route:{kill:-2.814},headroom:15.167,amb:[.029,.037,.042],fog:[.014,.041,.062,.024],spill:[.404,.47,.526]},
 waitingRoom:{build:waitingRoom,macro:true,density:372,width:3072,reflections:true,sea:true,water:-.03,amb:[.035,.048,.061],fog:[.027,.044,.058,.077]},
 sleepOver:{build:sleepOver,macro:true,density:188,width:3072,reflections:false,amb:[.048,.051,.071],fog:[.046,.042,.04,.028]},
 tower:{build:tower,outdoor:true,precise:true,density:14,width:3584,sky:[.295,1.074,-10,1],water:-10,rain:[3.464,55.124,-9.6,1.428],wind:[3.131,-1.354],route:{kill:-3.527},headroom:28.53,amb:[.039,.063,.087],fog:[.041,.079,.099,.019],spill:[.181,.169,.146]},
 refuge:{build:sanctuary,outdoor:true,precise:true,density:17,width:3584,sky:[.376,.977,-24,1],water:-24,rain:[3.555,51.916,-6.287,1.356],wind:[3.17,-1.284],route:{kill:-3.414},headroom:17.154,amb:[.032,.049,.067],fog:[.041,.076,.098,.031],spill:[.276,.206,.094]},
 pier:{build:westGate,outdoor:true,precise:true,density:18,width:2560,sky:[.251,.998,-1.372,1],water:-1.372,rain:[4.548,49,-1.41,1.49],wind:[3.337,-1.621],route:{kill:-1.712},headroom:12.52,amb:[.034,.053,.071],fog:[.041,.079,.099,.039],spill:[.081,.103,.162]},
 ward:{build:ward,precise:true,density:25,width:3584,water:-1.341,route:{kill:-1.759},headroom:8.11,amb:[.014,.023,.032],fog:[.028,.056,.074,.039],spill:[.376,.641,.777]},
 questionDesk:{build:questionDesk,macro:true,density:1248,width:2048,reflections:false,amb:[.116,.121,.123],fog:[.041,.041,.037,.013]},
 tagtray:{build:registerTray,macro:true,density:1162,width:2560,reflections:false,amb:[.095,.124,.121],fog:[.046,.045,.037,.012]},
 sighting:{build:alidadeTable,macro:true,density:1277,width:2048,reflections:false,amb:[.078,.12,.11],fog:[.067,.073,.058,.012]},
 chart:{build:chart,macro:true,density:871,width:2048,reflections:false,amb:[.101,.077,.069],fog:[.082,.06,.038,.013]},
 intake:{build:floodRoom,precise:true,density:16,width:2560,sea:true,water:-1.971,route:{kill:-2.414},headroom:12.346,amb:[.024,.034,.051],fog:[.042,.067,.085,.0254],spill:[.36,.51,.618]},
 petition:{build:petition,macro:true,density:638,width:2048,reflections:false,amb:[.046,.04,.035],fog:[.071,.052,.03,.023]},
 inkTest:{build:inkTest,macro:true,density:1163,width:1536,reflections:false,amb:[.082,.057,.05],fog:[.092,.044,.03,.011]},
 paperTrace:{build:paperTrace,macro:true,density:991,width:1536,reflections:false,amb:[.106,.082,.071],fog:[.087,.041,.03,.011]},
 summer:{build:western,precise:true,density:48,width:2560,amb:[.052,.039,.041],fog:[.131,.063,.042,.028],sky:[-.08,.238,.08,1],spill:[.642,.268,.121]},
 eastern:{build:eastHome,precise:true,density:63,width:2560,amb:[.048,.037,.041],fog:[.121,.067,.045,.036]},
 fishPond:{build:fishPond,macro:true,width:1536,density:941,reflections:false,amb:[.127,.091,.083],fog:[.143,.097,.071,.016]},
 festival:{build:evening,outdoor:true,precise:true,density:15,width:2560,sky:[-1.17,.991,-2.001,1],water:-1.987,route:{kill:-2.253},headroom:16,amb:[.022,.026,.047],fog:[.026,.043,.073,.031],spill:[.397,.227,.072]},
 clinic:{build:photoShop,precise:true,density:43,width:2560,water:-100,route:{kill:-1.79},headroom:3.91,amb:[.009,.01,.016],fog:[.019,.015,.017,.027],spill:[.583,.278,.186]},
 lightbox:{build:lightbox,macro:true,width:1536,density:1492,reflections:false,amb:[.088,.067,.053],fog:[.083,.027,.018,.016]},
 tatami:{build:familyRoom,precise:true,density:68,width:2560,water:-100,route:{kill:-1.891},headroom:2.867,amb:[.024,.03,.042],fog:[.047,.039,.037,.0272],spill:[.722,.422,.146]},
 scale:balanceScale,
 gantry:{build:hoistTower,precise:true,density:21,width:2560,sea:true,route:{kill:-2.39},water:-2.19,headroom:13.931,amb:[.018,.03,.036],fog:[.019,.032,.041,.0287],spill:[.51,.4,.38]},

 frostTin:{build:icebox,density:1391,width:1536,macro:true,reflections:false,amb:[.11,.132,.169],fog:[.087,.132,.131,.012]},
 bunks:{build:bunks,precise:true,density:27,width:2560,water:-100,route:{kill:-1.891},headroom:3.37,amb:[.014,.021,.024],fog:[.021,.034,.039,.022]},
 
 duct:{build:gallery,sea:true,drift:true,density:14,width:2048,water:-1.733,route:{kill:-1.84},headroom:4.259,amb:[.028,.043,.051],fog:[.013,.034,.049,.054]},
 ...relaySets,...gaugeSets,
 air:{build:pumping,sea:true,density:15,width:2048,route:{kill:-3.61},headroom:9.32,water:-3.525,amb:[.021,.036,.043],fog:[.032,.054,.073,.035]},
 returnBoard:macroWet,
 bell:{build:drying,sea:true,density:29,width:2048,water:.008,route:{kill:-1.671},headroom:4.823,amb:[.026,.044,.049],fog:[.019,.039,.055,.039]},
 
 studio:{build:voiceStage,density:23,width:2048,water:-1.809,route:{kill:-1.79},headroom:7.448,amb:[.016,.021,.028],fog:[.024,.039,.05,.042],spill:[.492,.377,.231]},
 
 editor:editingSet,
 boothSet:{build:playhouse,mini:true,reflections:false,density:124,width:1536,fog:[.143,.116,.097,.013],amb:[.077,.064,.068]},
 
 ...boardProps,
 harbor:{build:terminal,outdoor:true,precise:true,density:29,width:2560,sky:[1.135,.871,-1.79,1],water:-1.76,rain:[8.101,31,-1.741,1.24],wind:[2.63,-1.51],route:{kill:-1.828},headroom:9.66,amb:[.072,.092,.114],fog:[.066,.119,.162,.032],spill:[.092,.126,.176]},
 
 lantern:{build:lantern,density:56,width:3072,precise:true,amb:[.009,.014,.025],fog:[.029,.051,.067,.032]},
 school:{build:primary,outdoor:true,density:19,width:2048,sky:[1.684,.367,-6.51,1],water:-4.111,route:{kill:-3.767},headroom:8.56,amb:[.031,.038,.042],fog:[.106,.156,.171,.0281],spill:[.667,.677,.732]},
 ...instruments,
 ocean:{build:pelagic,ocean:true,sea:true,density:22,width:2048,reflections:false,amb:[.018,.029,.041],fog:[.014,.041,.058,.093]},
 
 post:{build:coastShop,outdoor:true,density:17,width:2048,sky:[.096,.087,-5.4,1],rain:[9.01,41,-4.72,.08],route:{kill:-2.13},headroom:9.61,amb:[.119,.131,.132],fog:[.321,.216,.178,.0261],spill:[1.496,.468,.151]},
 ...closeSets,shaft:{build:shaft,sea:true,density:19,width:2048,water:-2.253,route:{kill:-2.39},headroom:7.84,amb:[.024,.042,.054],fog:[.029,.067,.086,.038]},home:{build:kitchen,density:59,width:2048,amb:[.038,.031,.021]},night:{build:night,sea:true,density:43,width:2048,amb:[.014,.026,.025]}}
export const stage=(id,layout=false)=>makeSet(id,sets[id],layout)
