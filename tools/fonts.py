from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
import re
p=Path('assets/fonts');p.mkdir(exist_ok=True)
letters=set('水底の声三四五六七八九〇一二汐見海底放送局　。、／・〈〉「」『』…' + ''.join(chr(i) for i in range(32,127)))
for k in list(Path('src').rglob('*.js'))+list(Path('src').rglob('*.css'))+[Path('index.html')]:
 letters.update(k.read_text())
for d in ['Serif','Sans','Klee','Note']:
 o=subset.Options()
 o.desubroutinize=True
 o.layout_features=['kern','vert','vrt2','palt']
 if d in ('Klee','Note'):
  f=TTFont('.work/type/'+('yomogi-Yomogi-Regular.ttf' if d=='Note' else 'kleeone-KleeOne-Regular.ttf'))
 else:f=TTFont('/usr/share/fonts/opentype/noto/Noto'+d+'CJK-Regular.ttc',fontNumber=0)
 s=subset.Subsetter(options=o)
 s.populate(text=''.join(sorted(letters)))
 s.subset(f)
 f.flavor='woff2'
 f.save(p/(d+'.woff2'))
 print(d,len(letters))
Path('assets/fonts/NOTICE.txt').write_text(Path('/usr/share/doc/fonts-noto-cjk/copyright').read_text()+'\n\n'+'\n\n'.join(f.read_text() for f in Path('.work/type').glob('*txt')))
