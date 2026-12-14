// Numbers are fictional exchange extensions. Known ones can always be called with one press.
export const places={
 shaft:['第四排水区','14','機械室　避難通路','phone'],
 home:['高瀬家の台所','04','昭和六十二年 八月三十日','kphone'],
 night:['海底局・当直室','46','水深 46 m　／　最終当直','phone'],
 post:['磯辺商店・取次所','218','岬通り二丁目','phone'],
 school:['汐見小学校','315','二階　音楽室','phone'],
 harbor:['渡船場','672','潮路丸　待合所','phone'],
 studio:['町内放送室','572','海岸通り　防災無線','phone'],
 bell:['潜水準備室','11','南側　装具庫','phone'],
 air:['送気室','16','送気機　第二系統','phone'],
 duct:['海底連絡路','28','北側　保線区','phone'],
 bunks:['宿直棟','31','当直者　休憩室','phone'],
 gantry:['揚収塔','43','潜水用昇降機','phone'],
 tatami:['高瀬家の座敷','240','汐見町千鳥一丁目','phone'],
 clinic:['岬写真館','713','岬通り三丁目　暗室','phone'],
 festival:['八月の参道','558','神社前　公衆電話','phone'],
 summer:['西側の台所','804','八月三十日　夕飯どき','kphone'],
 eastern:['東側の台所','904','八月三十日　夕飯どき','kphone'],
 intake:['調整水槽','52','海水取入口','phone'],
 pier:['桟橋詰所','63','堤防　西水門','phone'],
 ward:['町立診療所','81','停電中　一般病棟','phone'],
 refuge:['高台の社務所','78','標高 24 m　臨時避難所','phone'],
 tower:['白灯台','90','灯室　海抜 32 m','phone'],
 deep:['沈んだ交換室','02','旧海底局　接続盤','phone'],
 archive:['原盤保管庫','03','旧海底局　録音原盤','phone'],
 waiting:['西待合室','0040','西桟橋　構内の白電話','phone'],
 basin:['長湯','41','高瀬家　湯船','phone'],
 walkway:['東棟','043','職員住宅　二階','entry58'],
 shop61:['磯辺商店','061','岬通り二丁目　朝','phone'],
 table58:['高瀬家','058','平成十一年　朝','kphone'],
 lastline:['高瀬方','040','八月三十日　最後の通話','ringback57'],
 onair:['有線放送室','056','汐見町役場　西分室','officeLine56'],
 aloft:['朝の放送','0600','汐見町役場　屋上回線','phone'],
 lantern:['上映会','0315','汐見小学校　見学席','phone'],
 choir:['沖の放送柱','046','親局　海底線','phone'],
 shore:['潮だまりの家','00','どこの電話帳にもない部屋','phone']
}
export const longestLine=Math.max(...Object.values(places).map(([,digits])=>digits.length))
export const roomName=id=>places[id]?.[0]||''
export const roomLine=id=>places[id]?.[1]||''
export const phoneId=id=>places[id]?.[3]||'phone'
export const titles=['夕飯の支度','干潮の町','空の潜水服','おかえり','水の来た方','せえの']
export const numbers=['一','二','三','四','五','六']
