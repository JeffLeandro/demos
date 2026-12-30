# (arquivo, score, regex da voz ou '', titulo, compositor, categoria, apelidos para busca, opcoes)
CL=[
('GounodC/AveMaria-PianoViolin/AveMaria-PianoViolin.ly','@violin','','Ave Maria (Bach/Gounod)','Charles Gounod','casamento','ave maria gounod bach casamento entrada noiva',{}),
('PachelbelJ/CanonInD/CanonInD.ly',0,'','Cânone em Ré','Johann Pachelbel','casamento','canon in d canone re maior casamento entrada',{}),
('BachJS/BWV1068/bach_air_bmv_1068/bach_air_bmv_1068.ly',0,"'flute'",'Ária da 4ª corda (Suíte nº 3)','J. S. Bach','casamento','air on the g string aria na corda sol suite 3 bwv 1068',{}),
('BachJS/BWV208/Sheep/Sheep.ly',0,'pales','As ovelhas pastam em segurança','J. S. Bach','casamento','sheep may safely graze schafe konnen bwv 208',{}),
('BachJS/BWV1031/bach_siciliano_bmv_1031/bach_siciliano_bmv_1031.ly',0,"'flute'",'Siciliana BWV 1031','J. S. Bach','casamento','siciliano flauta',{}),
('Mendelssohn-BartholdyF/O61/Sommernachtstraum-wedding-march/Sommernachtstraum-wedding-march.ly',0,r"^\(\(0,\), \('PianoStaff', ''\), \(0,\)",'Marcha Nupcial','Felix Mendelssohn','casamento','wedding march marcha nupcial sonho de uma noite de verao saida noivos',{'ate':30}),
('BeethovenLv/ode/ode.ly',0,'','Ode à Alegria (9ª Sinfonia)','Ludwig van Beethoven','classico','ode to joy hino da alegria nona sinfonia',{}),
('BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.ly',0,"'up'",'Para Elisa (tema)','Ludwig van Beethoven','classico','fur elise pour elise bagatela musica do caminhao do gas',{'ate':23}),
('BrahmsJ/O39/waltz-op39-15/waltz-op39-15.ly',0,"'upper'",'Valsa op. 39 nº 15','Johannes Brahms','classico','waltz valsa brahms la bemol',{'ate':14}),
('BrahmsJ/LullabyBrahms-C/LullabyBrahms-C.ly',0,'','Canção de Ninar de Brahms','Johannes Brahms','classico','wiegenlied lullaby acalanto boa noite nana nene',{}),
('MartiniGB/Gavotte/Gavotte.ly',0,'','Gavota','Giovanni Battista Martini','classico','gavotte padre martini',{}),
('BachJS/BWVAnh114/anna-magdalena-114-115-116/anna-magdalena-114-115-116.ly',0,'','Minueto em Sol maior (Petzold)','Caderno de Anna Magdalena Bach','classico','minuet in g minueto bach anna magdalena petzold 114',{}),
('BachJS/BWVAnh114/anna-magdalena-114-115-116/anna-magdalena-114-115-116.ly',1,'','Minueto em Sol menor (Petzold)','Caderno de Anna Magdalena Bach','classico','minuet in g minor 115',{}),
('BachJS/BWVAnh114/anna-magdalena-114-115-116/anna-magdalena-114-115-116.ly',2,'','Minueto em Sol maior nº 2','Caderno de Anna Magdalena Bach','classico','minuet 116',{}),
('StraussJJ/O314/blue_danube/blue_danube.ly',0,"'up","Danúbio Azul (tema)",'Johann Strauss II','classico','blue danube waltz valsa danubio azul',{}),
('FaureG/O56/faure_dolly_berceuse/faure_dolly_berceuse.ly',0,"'flute'",'Berceuse da suíte Dolly','Gabriel Fauré','classico','dolly berceuse ninar',{}),
('FaureG/O50/GF_pavane50/GF_pavane50-lys/GF_pavane50.ly',0,r"^\(\(0",'Pavana','Gabriel Fauré','classico','pavane op 50',{}),
('SatieE/gymnopedie_1/gymnopedie_1.ly',0,r"'treble'\), \(2,",'Gymnopédie nº 1','Erik Satie','classico','gymnopedie satie',{}),
('SatieE/Gnossienne/no_1/no_1.ly',0,r"'upper'\), \(0,",'Gnossienne nº 1','Erik Satie','classico','gnossienne satie',{}),
('Anonymous/spanish-romance/spanish-romance.ly',0,'','Romance de Amor','Anônimo espanhol','classico','romance anonimo jeux interdits spanish romance violao',{}),
('GriegE/O46/02-lamortdase-strings/02-lamortdase-strings-lys/violiniIpart.ly',0,'','A Morte de Åse (Peer Gynt)','Edvard Grieg','classico','ase death peer gynt',{}),
('TchaikovskyPI/dansenapolitaine/dansenapolitaine.ly',0,"'flute'",'Dança Napolitana (O Lago dos Cisnes)','Piotr I. Tchaikovsky','classico','neapolitan dance swan lake lago dos cisnes',{}),
('BizetG/prelude/prelude.ly',0,"'upper'",'Prelúdio de Carmen (Toreador)','Georges Bizet','classico','carmen toreador bizet abertura',{}),
('VerdiG/Traviata_02/Traviata_02.ly',0,"'upper'",'Libiamo: brinde de La Traviata','Giuseppe Verdi','casamento','brindisi libiamo traviata brinde',{}),
('MozartWA/KV331/KV331_3_RondoAllaTurca/KV331_3_RondoAllaTurca-lys/KV331_3_RondoAllaTurca.ly',0,r"^\(\('PianoStaff', ''\), \(0,\)",'Marcha Turca','Wolfgang A. Mozart','classico','rondo alla turca turkish march',{'ate':88}),
('SchumannR/O68/schumann-op68-10-gai-laboureur/schumann-op68-10-gai-laboureur.ly',0,"'lower'",'O Lavrador Alegre','Robert Schumann','classico','happy farmer frohlicher landmann alegre campones suzuki',{'topo':1}),
('SchumannR/O68/schumann-op68-01-melodie/schumann-op68-01-melodie.ly',0,'','Melodia (Álbum para a Juventude)','Robert Schumann','classico','melody melodie op 68',{}),
('JoplinS/entertainer/entertainer.ly',0,"'up'",'The Entertainer','Scott Joplin','classico','entertainer golpe de mestre ragtime',{'ate':22,'de':4}),
('RameauJP/tambourin/tambourin.ly',0,'','Tamborim','Jean-Philippe Rameau','classico','tambourin rameau',{}),
('AdamA/giselle/giselle.ly',0,"'uppera'",'Giselle: pas de deux','Adolphe Adam','classico','giselle bale',{}),
('MinkusLA/bayadere-nikya/bayadere-nikya.ly',0,"'flute'",'La Bayadère: variação de Nikiya','Ludwig Minkus','classico','bayadere bale',{}),
('MozartWA/KV525/MozartWA-KV525/MozartWA-KV525-lys/01_allegro/violin1.ily','@@','','Pequena Serenata Noturna: Allegro','Wolfgang A. Mozart','casamento','eine kleine nachtmusik pequena serenata noturna',{}),
('MozartWA/KV525/MozartWA-KV525/MozartWA-KV525-lys/02_andante/violin1.ily','@@','','Pequena Serenata Noturna: Romance','Wolfgang A. Mozart','casamento','eine kleine nachtmusik andante',{}),
('MozartWA/KV525/MozartWA-KV525/MozartWA-KV525-lys/03_allegretto/violin1.ily','@@','','Pequena Serenata Noturna: Minueto','Wolfgang A. Mozart','casamento','eine kleine nachtmusik menuetto',{}),
('MozartWA/KV525/MozartWA-KV525/MozartWA-KV525-lys/04_allegro/violin1.ily','@@','','Pequena Serenata Noturna: Rondó','Wolfgang A. Mozart','casamento','eine kleine nachtmusik rondo',{}),
('RiedingO/O35/rieding_opus_35/rieding_opus_35-lys/rieding_opus_35_violin_score.ly',0,'','Concerto em Si menor op. 35: 1º mov.','Oskar Rieding','concerto','rieding concertino b minor',{}),
('RiedingO/O35/rieding_opus_35/rieding_opus_35-lys/rieding_opus_35_violin_score.ly',1,'','Concerto em Si menor op. 35: 2º mov.','Oskar Rieding','concerto','rieding andante',{}),
('RiedingO/O35/rieding_opus_35/rieding_opus_35-lys/rieding_opus_35_violin_score.ly',2,'','Concerto em Si menor op. 35: 3º mov.','Oskar Rieding','concerto','rieding allegro',{}),
]
for i,(e,pt) in enumerate([('spring','Primavera'),('summer','Verão'),('autumn','Outono'),('winter','Inverno')]):
    for m,mv in enumerate((('Allegro','Largo','Allegro (dança pastoral)'),('Allegro non molto','Adagio','Presto (tempestade)'),('Allegro','Adagio molto','Allegro (a caça)'),('Allegro non molto','Largo','Allegro'))[i]):
        CL.append(('VivaldiA/O8/%s/%s-lys/%s-solo.ly'%(e,e,e),m,'','%s: %s'%(pt,mv),'Antonio Vivaldi','concerto','quatro estacoes four seasons %s vivaldi %s %do movimento'%(e,pt.lower(),m+1),{}))
for n,k in (('361','Lá maior'),('370','Fá maior')):
    for m in range(4): CL.append(('HandelGF/HWV%s/hwv%s/hwv%s-lys/HWV%s-violin.ly'%(n,n,n,n),m,'','Sonata em %s HWV %s: %dº mov.'%(k,n,m+1),'G. F. Händel','concerto','handel sonata violino',{}))
for n,k in (('360','Sol menor'),('365','Dó maior'),('369','Fá maior')):
    for m in range(5): CL.append(('HandelGF/HWV%s/Sonata/Sonata-lys/Sonata.ly'%n,m,"0",'Sonata em %s HWV %s: %dº mov.'%(k,n,m+1),'G. F. Händel','concerto','handel sonata flauta',{'opc':1}))
for m in range(3):
    CL.append(('BachJS/BWV1043/concerto-in-d-minor/concerto-in-d-minor-lys/solo_violin1.ly',m,'','Concerto para 2 violinos em Ré menor: %dº mov. (violino 1)'%(m+1),'J. S. Bach','concerto','bach double duplo concerto bwv 1043 largo vivace',{}))
    CL.append(('BachJS/BWV1043/concerto-in-d-minor/concerto-in-d-minor-lys/solo_violin2.ly',m,'','Concerto para 2 violinos em Ré menor: %dº mov. (violino 2)'%(m+1),'J. S. Bach','concerto','bach double duplo concerto bwv 1043 segundo violino',{}))
for m,j in enumerate((0,2,3)): CL.append(('BachJS/BWV1042/concerto-in-e-major/concerto-in-e-major-lys/solo_violin.ly',j,'','Concerto em Mi maior BWV 1042: %dº mov.'%(m+1),'J. S. Bach','concerto','bach e major concerto',{}))
for m in range(3): CL.append(('BachJS/BWV1041/bach-bwv1041-part-violin-solo/bach-bwv1041-part-violin-solo-lys/mov%d/mov%d-violin-solo.ily'%(m+1,m+1),'@@','','Concerto em Lá menor BWV 1041: %dº mov.'%(m+1),'J. S. Bach','concerto','bach a minor concerto',{}))
CL+=[
('BeethovenLv/O50/Romanze_Opus50/Romanze_Opus50-lys/violinoprincipale.ly','@violinoprincipale','','Romance nº 2 em Fá maior op. 50','Ludwig van Beethoven','concerto','romanze romance f major',{}),
('BeethovenLv/O40/Romanze_Opus40/Romanze_Opus40-lys/violinoprincipale.ly','@violinoprincipale','','Romance nº 1 em Sol maior op. 40','Ludwig van Beethoven','concerto','romanze romance g major',{}),
('BeethovenLv/O30/Violinsonata_No7_1/Violinsonata_No7_1-lys/Violinsonata_No7_1.ly',0,"'one'",'Sonata nº 7 em Dó menor: 1º mov.','Ludwig van Beethoven','concerto','violin sonata op 30 no 2',{}),
('BeethovenLv/O47/Violinsonata_No9_1/Violinsonata_No9_1-lys/Violinsonata_No9_1.ly',0,"'one'",'Sonata Kreutzer: 1º mov.','Ludwig van Beethoven','concerto','kreutzer sonata no 9 op 47',{}),
('BeethovenLv/O47/Violinsonata_No9_3/Violinsonata_No9_3-lys/Violinsonata_No9_3.ly',0,"'one'",'Sonata Kreutzer: 3º mov.','Ludwig van Beethoven','concerto','kreutzer sonata no 9 op 47 presto',{}),
('QuantzJJ/Allegro/Allegro.ly',0,r'^\(\(0','Allegro','J. J. Quantz','concerto','quantz flauta',{}),
('QuantzJJ/Capricio/Capricio.ly',0,'','Capricho','J. J. Quantz','concerto','quantz capriccio flauta',{}),
('QuantzJJ/Minuetto/Minuetto.ly',0,'','Minueto (tema)','J. J. Quantz','concerto','quantz minuet',{}),
('MarcelloB/O2/Ciaccona/Ciaccona.ly',0,r'^\(\(0','Chacona','Benedetto Marcello','concerto','ciaccona chaconne marcello',{}),
('TelemannGP/Concerto_a_4_G/Concerto_a_4_G-lys/Concerto_a_4_G_Vl1.ly',0,'','Concerto para 4 violinos em Sol: violino 1','G. P. Telemann','concerto','telemann four violins',{'junta':1}),
('TelemannGP/Concerto_a_4_D/Concerto_a_4_D-lys/Concerto_a_4_D_Vl1.ly',0,'','Concerto para 4 violinos em Ré: violino 1','G. P. Telemann','concerto','telemann four violins',{'junta':1}),
('TelemannGP/Sonata_a_4_C/Sonata_a_4_C-lys/Sonata_a_IV_C_Vl1.ly',0,'','Concerto para 4 violinos em Dó: violino 1','G. P. Telemann','concerto','telemann four violins',{'junta':1}),
('PaganiniN/O1/Caprice_1/Caprice_1-lys/Caprice_1.ly',0,'','Capricho nº 1','Niccolò Paganini','concerto','paganini caprice 1 arpejo ricochet',{}),
('PaganiniN/O1/Caprice_2/Caprice_2-lys/Caprice_2.ly',0,'','Capricho nº 2','Niccolò Paganini','concerto','paganini caprice 2',{}),
('PaganiniN/O1/Caprice_3/Caprice_3-lys/Caprice_3.ly',0,'','Capricho nº 3','Niccolò Paganini','concerto','paganini caprice 3 oitavas',{}),
('PaganiniN/O1/Caprice_24/Caprice_24.ly',0,'','Capricho nº 24','Niccolò Paganini','concerto','paganini caprice 24 tema variacoes',{}),
]
SO=[('1001',{'1':'Adagio','2':'Fuga','3':'Siciliana','4':'Presto'},'Sonata nº 1 em Sol menor'),('1003',{'1':'Grave','2':'Fuga','3':'Andante','4':'Allegro'},'Sonata nº 2 em Lá menor'),
('1004',{'1':'Allemande','2':'Courante','3_sarabanda':'Sarabanda','4_giga':'Giga','5':'Chacona'},'Partita nº 2 em Ré menor'),('1005',{'1':'Adagio','2':'Fuga','3':'Largo','4':'Allegro assai'},'Sonata nº 3 em Dó maior'),
('1006',{'1':'Prelúdio','2':'Loure','3':'Gavotte en Rondeau','4':'Minueto I','5':'Minueto II','6':'Bourrée','7':'Giga'},'Partita nº 3 em Mi maior')]
for n,ms,t in SO:
    for k,v in ms.items(): CL.append(('BachJS/BWV%s/bwv-%s_%s/bwv-%s_%s.ly'%(n,n,k,n,k),0,'','%s: %s'%(t,v),'J. S. Bach','bach','bwv %s violino solo sonatas e partitas %s'%(n,{'5':'chaconne ciaccona'}.get(k,'')if n=='1004' else ''),{}))
P1=[('1','Allemanda'),('2','Double da Allemanda'),('3','Corrente'),('4','Double da Corrente'),('5','Sarabanda'),('6','Double da Sarabanda'),('7','Tempo di Borea'),('8','Double da Borea')]
for k,v in P1: CL.append(('BachJS/BWV1002/partita-1/partita-1-lys/%s-violin.ly'%k,'arq','','Partita nº 1 em Si menor: '+v,'J. S. Bach','bach','bwv 1002 violino solo sonatas e partitas',{'arq2':'BachJS/BWV1002/partita-1/partita-1-lys/%s.ly'%k}))
for m,v in enumerate(('Allemande','Corrente','Sarabanda','Bourrée anglaise')): CL.append(('BachJS/BWV1013/bwv1013/bwv1013.ly',m,'','Partita em Lá menor BWV 1013: '+v,'J. S. Bach','bach','flauta solo partita',{}))
CL+=[
('GruberFX/stille_nacht/stille_nacht.ly',0,'','Noite Feliz','Franz Xaver Gruber','natal','silent night stille nacht natal',{'sat':1}),
('AdamA/minuit_chretiens/minuit_chretiens.ly',0,'melodie','Ó Noite Santa','Adolphe Adam','natal','o holy night cantique de noel minuit chretiens natal',{}),
('WadeJF/adeste/adeste.ly',0,'','Adeste Fideles (Ó Vinde Fiéis)','John F. Wade','natal','o come all ye faithful vinde fieis natal',{'sat':1}),
('HandelGF/antioch/antioch.ly',0,'','Alegria no Mundo (Cantai que o Salvador chegou)','Händel / Mason','natal','joy to the world antioch natal',{'sat':1}),
('Traditional/first_noel/first_noel.ly',0,'','O Primeiro Natal','Tradicional inglês','natal','first noel nowell natal',{'sat':1}),
('Anonymous/GoodKingWenceslas/GoodKingWenceslas.ly',0,'','O Bom Rei Venceslau','Tradicional','natal','good king wenceslas natal',{'sat':1}),
('Traditional/veniemma/veniemma.ly',0,'','Ó Vem, Emanuel','Tradicional','natal','veni emmanuel o come o come emmanuel advento natal',{'sat':1}),
('Anonymous/es_ist_ein_ros/es_ist_ein_ros.ly',0,'','Eis que uma Rosa','Tradicional alemão','natal','es ist ein ros entsprungen lo how a rose natal praetorius',{'sat':1}),
('Traditional/thehollyandtheivy/thehollyandtheivy.ly',0,'','The Holly and the Ivy','Tradicional inglês','natal','natal azevinho',{'sat':1}),
('WillisRS/carol/carol.ly',0,'','It Came Upon the Midnight Clear','Richard S. Willis','natal','natal carol',{'sat':1}),
('RednerLH/st_louis/st_louis.ly',0,'','Ó Cidadezinha de Belém','Lewis H. Redner','natal','o little town of bethlehem natal',{'sat':1}),
('Traditional/greensleeves/greensleeves.ly',0,'','Greensleeves','Tradicional inglês','tradicional','greensleeves what child is this que crianca e essa natal',{'sat':1}),
('Anonymous/new_britain/new_britain.ly',0,'','Amazing Grace (Maravilhosa Graça)','Tradicional','hino','amazing grace maravilhosa graca new britain gospel igreja',{'sat':1}),
('MasonL/nmgtt/nmgtt.ly',0,'','Mais Perto Quero Estar','Lowell Mason','hino','nearer my god to thee titanic mais perto quero estar igreja harpa crista',{'sat':1}),
('Traditional/crusaders_hymn/crusaders_hymn.ly',0,'','Formoso Jesus','Tradicional','hino','fairest lord jesus beautiful savior crusaders hymn igreja',{'sat':1}),
('Traditional/terra_beata/terra_beata.ly',0,'','O Mundo é de Deus','Tradicional','hino',"this is my father's world terra beata igreja",{'sat':1}),
('Anonymous/lobe_den_Herren/lobe_den_Herren.ly',0,'','Louvai ao Senhor','Tradicional alemão','hino','lobe den herren praise to the lord the almighty igreja',{'sat':1}),
('Anonymous/ellacombe/ellacombe.ly',0,'','Ellacombe','Tradicional','hino','hail to the lords anointed igreja',{'sat':1}),
('Anonymous/dundee/dundee.ly',0,'','Dundee','Tradicional escocês','hino','igreja salmo',{'sat':1}),
('Traditional/Foundation/Foundation.ly',0,'','Que Firme Alicerce','Tradicional','hino','how firm a foundation igreja harpa crista',{'sat':1}),
('Traditional/st_denio/st_denio.ly',0,'','St. Denio','Tradicional galês','hino','immortal invisible god only wise igreja',{'sat':1}),
('Traditional/tryggare_kan_ingen_vara/tryggare_kan_ingen_vara.ly',0,'','Children of the Heavenly Father','Tradicional sueco','hino','tryggare kan ingen vara igreja',{'sat':1}),
('Traditional/StColumba/StColumba.ly',0,'','St. Columba (O Rei do Amor é meu Pastor)','Tradicional irlandês','hino','the king of love my shepherd is igreja irlanda',{'sat':1}),
('FosterSC/oldfolks/oldfolks.ly',0,'','Old Folks at Home (Swanee River)','Stephen Foster','tradicional','swanee river old folks',{'topo':1}),
('FosterSC/hardtimes/hardtimes.ly',0,'','Hard Times Come Again No More','Stephen Foster','tradicional','hard times foster',{'sat':1}),
('Traditional/soldiers-joy/soldiers-joy.ly',0,'','Soldier’s Joy','Tradicional (fiddle)','tradicional','fiddle rabeca country',{}),
('Traditional/RedAppleRag/RedAppleRag.ly',1,'','Red Apple Rag','Tradicional (fiddle)','tradicional','fiddle rabeca country',{}),
('Traditional/no1Halling/no1Halling.ly',0,"'violin'",'Halling','Tradicional norueguês','tradicional','noruega danca',{}),
('Traditional/no2Bruralaat/no2Bruralaat.ly',0,"'violin'",'Brurelåt (marcha da noiva)','Tradicional norueguês','tradicional','noruega bridal march casamento',{}),
('Traditional/no11Noring/no11Noring.ly',0,"'violin'",'Nöring','Tradicional norueguês','tradicional','noruega danca',{}),
('Traditional/wateroftyne/wateroftyne.ly',0,'','The Water of Tyne','Tradicional inglês','tradicional','folk inglaterra',{'sat':1}),
('Traditional/johnbarleycorn/johnbarleycorn.ly',0,'','John Barleycorn','Tradicional inglês','tradicional','folk inglaterra',{'sat':1}),
('Traditional/lindormen/lindormen.ly',0,'','Lindormen','Tradicional sueco','tradicional','suecia folk',{'sat':1}),
('FarinelM/division-violin-05/division-violin-05.ly',0,'','La Folia: Faronell’s Division','Michel Farinel','classico','folia division violin barroco variacoes',{}),
('Anonymous/division-violin-two-27/division-violin-two-27.ly',0,'','Greensleeves com variações','The Division Violin (1684)','classico','greensleeves barroco variacoes',{}),
('Anonymous/division-violin-02/division-violin-02.ly',0,'','Duke of Norfolk, ou Paul’s Steeple','The Division Violin (1684)','classico','barroco variacoes',{}),
('Anonymous/division-violin-04/division-violin-04.ly',0,'','Old Simon the King','The Division Violin (1684)','classico','barroco variacoes',{}),
('Anonymous/division-violin-23/division-violin-23.ly',0,'','Johnny Cock thy Beaver','The Division Violin (1684)','classico','barroco variacoes escocia',{}),
('BaltzarT/division-violin-13/division-violin-13.ly',0,'','Prelúdio para violino','Thomas Baltzar','classico','barroco preludio solo',{}),
('BanisterJ/division-violin-19/division-violin-19.ly',0,'','Divisão sobre um baixo','John Banister','classico','barroco variacoes ground',{}),
]
import glob,os
M='/home/claude/fontes/mut/MutopiaProject-master/ftp/'
for f in sorted(glob.glob(M+'Traditional/*wenska*/*.ly')+glob.glob(M+'Traditional/traditioner*/*/*.ly')):
    f=f[len(M):]; b=os.path.basename(f)[:-3]
    CL.append((f,0,"'upper'",'@polska','Dança tradicional sueca','tradicional','suecia polska folk danca',{'sat':1,'opc':1}))
