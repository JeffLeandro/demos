import json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont('/home/claude/fontes/Bravura.otf'); gs=f.getGlyphSet(); cm=f.getBestCmap()
N=json.load(open('/home/claude/fontes/glyphnames.json'))
W={'sol':'gClef','cp':'noteheadBlack','cm':'noteheadHalf','cs':'noteheadWhole','f8c':'flag8thUp','f8b':'flag8thDown','f16c':'flag16thUp','f16b':'flag16thDown','f32c':'flag32ndUp','f32b':'flag32ndDown','f64c':'flag64thUp','f64b':'flag64thDown',
'su':'accidentalSharp','be':'accidentalFlat','na':'accidentalNatural','ds':'accidentalDoubleSharp','db':'accidentalDoubleFlat',
'p1':'restWhole','p2':'restHalf','p4':'restQuarter','p8':'rest8th','p16':'rest16th','p32':'rest32nd','p64':'rest64th','pto':'augmentationDot',
'n0':'timeSig0','n1':'timeSig1','n2':'timeSig2','n3':'timeSig3','n4':'timeSig4','n5':'timeSig5','n6':'timeSig6','n7':'timeSig7','n8':'timeSig8','n9':'timeSig9',
'ac':'articAccentAbove','st':'articStaccatoAbove','te':'articTenutoAbove','ma':'articMarcatoAbove','fe':'fermataAbove','tr':'ornamentTrill','mo':'ornamentMordent','pr':'ornamentShortTrill','tu':'ornamentTurn',
'bx':'stringsDownBow','bc':'stringsUpBow','ha':'stringsHarmonic','sem':'metNoteQuarterUp','stc':'articStaccatissimoAbove','t3':'tuplet3'}
class R(SVGPathPen):
    pass
out={}; w={}; bb={}
def fmt(v): 
    v=round(v); return str(v)
for k,n in W.items():
    g=cm[int(N[n]['codepoint'][2:],16)]
    p=SVGPathPen(gs,ntos=fmt); t=TransformPen(p,(1,0,0,-1,0,0)); gs[g].draw(t)
    b=BoundsPen(gs); gs[g].draw(b)
    out[k]=p.getCommands(); w[k]=gs[g].width; bb[k]=[round(x) for x in b.bounds]
js="/* Contornos da fonte musical Bravura (Steinberg), licenca SIL OFL 1.1. 250 unidades = 1 espaco da pauta. */\nO.GL="+json.dumps(out,separators=(',',':'))+";\n"
open('/home/claude/orfeu/js/glifos.js','w').write(js); print(len(js))
for k in ['cp','cm','cs','su','be','na','ds','sol','n4','p4','p8','f8c','tr','bx','bc','fe']: print(k,w[k],bb[k])
