/* aulas.js: as aulas. Cada bloco e [tipo, conteudo]. Tipos: p texto, h titulo, l lista, n passos, d dica,
   metro botao de metronomo pronto, bate teste de pulso na tela, abc exemplo escrito, pratica exercicio na estante,
   bordao nota continua, batim demonstracao de batimentos, tons tabela, ital dicionario. */
(function () {
'use strict';
var U = O.aulas = {};
U.MOD = [
{ id: 'paz', t: 'Paz com o metrônomo', s: 'Doze encontros curtos. No fim, o clique vira parceiro de banda.' },
{ id: 'arco', t: 'Arco', s: 'De onde sai o som.' },
{ id: 'mao', t: 'Mão esquerda', s: 'Afinação, quarto dedo, posições e vibrato.' },
{ id: 'como', t: 'Como estudar', s: 'Render mais em menos tempo, e decorar.' },
{ id: 'ler', t: 'Ler a partitura', s: 'Tons, ritmo e as palavras italianas.' },
{ id: 'corpo', t: 'Corpo e instrumento', s: 'Para tocar a vida inteira.' }
];
U.L = [
/* ================= metronomo ================= */
{ id: 'paz1', m: 'paz', t: 'Sentir antes de tocar', s: 'Sem violino. Só você, o clique e um dedo na tela.', b: [
['p', 'Quase todo mundo que odeia o metrônomo foi apresentado a ele do jeito errado: ligaram o clique no meio de uma música difícil. Aí são três tarefas ao mesmo tempo (dedo, arco e clique) e o clique parece um fiscal.'],
['p', 'Hoje a tarefa é uma só. O metrônomo não mede se você é bom. Ele só mostra onde está o chão.'],
['n', ['Ligue o clique abaixo e não faça nada por uns 20 segundos. Só escute.', 'Balance o corpo ou bata o pé, bem pequeno. Deixe o corpo achar o clique, não corra atrás dele.', 'Conte em voz alta: um, dois, três, quatro.']],
['metro', { bpm: 72, tempos: 4 }, 'Ouvir 72 batidas por minuto'],
['h', 'Teste do dedo'], ['p', 'Toque na tela junto com o clique, 16 vezes. O app mede a sua firmeza, não a sua pressa: o que conta é o espaço igual entre os toques.'],
['bate', { bpm: 72, n: 16 }],
['d', 'Firmeza abaixo de 35 milésimos já é muito boa. Repita amanhã e compare.'] ] },
{ id: 'paz2', m: 'paz', t: 'Fazer o clique sumir', s: 'Quando você acerta em cima, o clique desaparece.', b: [
['p', 'Este é o segredo que muda tudo: quando o seu ataque cai exatamente junto, o som do violino cobre o clique e você para de ouvir a máquina. Se você ouve o clique separado, está antes ou depois dele.'],
['p', 'Então o objetivo não é obedecer ao clique. É escondê-lo.'],
['n', ['Pegue o violino e toque em pizzicato a corda Ré solta, uma vez por clique.', 'Procure o ponto em que o clique some embaixo da sua nota.', 'Agora com arco: a mesma corda, arco curto no meio, uma nota por clique.', 'Quando conseguir sumir com ele quatro vezes seguidas, pare. Você já ganhou o dia.']],
['metro', { bpm: 60, tempos: 1 }, 'Clique a 60, sem acento'],
['d', 'O ataque do arco demora um pouquinho para virar som. Por isso quem começa costuma soar atrasado: encoste o arco na corda antes do clique e solte nele.'] ] },
{ id: 'paz3', m: 'paz', t: 'Um arco, quatro cliques', s: 'O metrônomo ensina a dividir o arco.', b: [
['p', 'Agora o clique trabalha para o seu som. Um arco inteiro dura quatro cliques. No primeiro clique você está no talão, no terceiro está no meio, e quando o próximo quatro termina você está na ponta.'],
['pratica', 'cordasSoltas', [60], 'Cordas soltas, quatro cliques por arco'],
['l', ['Se o arco acabou antes da hora, você gastou demais no começo.', 'Se sobrou arco, a nota ficou magra. Use tudo.', 'A troca de direção acontece junto do clique, sem degrau no som.']],
['p', 'Depois de dois minutos, tente com seis cliques por arco. Depois oito. Auer pedia isso todos os dias aos alunos dele.'] ] },
{ id: 'paz4', m: 'paz', t: 'O clique por dentro', s: 'Subdividir é ter um metrônomo na cabeça.', b: [
['p', 'Quem atrasa ou corre quase nunca erra no clique. Erra no meio, entre um clique e outro, porque o espaço está vazio. A cura é encher o espaço com a voz.'],
['n', ['Clique a 60. Fale: um e dois e três e quatro e. O “e” cai bem no meio.', 'Agora em quatro: um-ca-ti-ca, dois-ca-ti-ca. Cada sílaba é uma semicolcheia.', 'Toque uma nota longa e continue falando por dentro.']],
['metro', { bpm: 60, tempos: 4, sub: 2 }, 'Clique com a metade marcada'], ['metro', { bpm: 60, tempos: 4, sub: 4 }, 'Clique com quatro partes'],
['h', 'Teste'], ['p', 'Aqui o clique marca só os tempos. Toque na tela no tempo e também no meio, dois toques por clique.'], ['bate', { bpm: 60, n: 24, sub: 2 }],
['d', 'Andamento lento é mais difícil que rápido, porque o buraco entre os cliques é maior. Por isso subdividir importa mais quando é devagar.'] ] },
{ id: 'paz5', m: 'paz', t: 'Uma, duas, três, quatro notas', s: 'O mesmo clique, cada vez mais notas dentro dele.', b: [
['p', 'O clique não muda. Quem muda é você. É assim que Galamian mandava estudar escala: uma nota por clique, depois duas, três, quatro.'],
['abc', 'M:4/4\nL:1/16\nQ:1/4=60\nK:D\nD4 D4 D4 D4|D2D2 D2D2 D2D2 D2D2|(3D2D2D2 (3D2D2D2 (3D2D2D2 (3D2D2D2|DDDD DDDD DDDD DDDD|]', 'Corda Ré solta. Ouça e depois toque junto.'],
['l', ['Na passagem de duas para três notas quase todo mundo tropeça. Fale “vio-li-no” para sentir as três.', 'O arco fica menor quando as notas aumentam. O braço não corre, encurta.', 'Volte: quatro, três, duas, uma. A volta é mais difícil.']],
['metro', { bpm: 56, tempos: 4 }, 'Só o clique, a 56'] ] },
{ id: 'paz6', m: 'paz', t: 'O tempo forte', s: 'Compasso é pulso com sobrenome.', b: [
['p', 'Quatro cliques iguais não são um compasso. O que faz um compasso é o primeiro tempo ter mais chão que os outros.'],
['metro', { bpm: 84, tempos: 4 }, 'Quatro por quatro: canção, hino, marcha'], ['metro', { bpm: 100, tempos: 3 }, 'Três por quatro: valsa e minueto'], ['metro', { bpm: 96, tempos: 2 }, 'Dois por quatro: polca, baião, marchinha'], ['metro', { bpm: 132, tempos: 6, sub: 1 }, 'Seis por oito: siciliana e barcarola'],
['n', ['Ligue um deles e regule o corpo: o peso cai no primeiro.', 'Toque uma corda solta por clique, com o primeiro um pouco mais cheio.', 'Arco para baixo no primeiro tempo, sempre que der. O peso do braço ajuda.']],
['d', 'Quem cresceu ouvindo forró já conhece um metrônomo de carne e osso: o triângulo. Ele não deixa cair, e ninguém reclama dele.'] ] },
{ id: 'paz7', m: 'paz', t: 'Entrar na hora certa', s: 'Contar um compasso antes e respirar no último tempo.', b: [
['p', 'Metade dos sustos com o clique acontece na primeira nota. A pessoa liga e sai tocando atrás dele, como quem corre para pegar o ônibus.'],
['n', ['Ligue o clique e conte um compasso inteiro sem tocar.', 'No tempo quatro, inspire pelo nariz e levante levemente o violino. Músico de orquestra faz isso o tempo todo.', 'Toque no um.']],
['p', 'No teatro você também respira antes da fala. É o mesmo gesto.'],
['metro', { bpm: 66, tempos: 4 }, 'Treinar a entrada'], ['p', 'Na tela de treino, o app sempre dá um compasso de contagem antes de cada volta. Use para respirar.'] ] },
{ id: 'paz8', m: 'paz', t: 'A escada', s: 'Subir de andamento sem levar o erro junto.', b: [
['p', 'Velocidade não se força, se acumula. A regra da escada é simples:'],
['n', ['Comece em 60% do andamento final. Tem que ser fácil a ponto de dar tédio.', 'Três vezes limpo seguidas: sobe um degrau.', 'Duas vezes com erro: desce um degrau. Descer é parte do método, não é castigo.', 'Pare no dia em que o corpo endurecer. O degrau de hoje é o chão de amanhã.']],
['p', 'O app faz essa conta por você em cada trecho: basta marcar “saiu limpo” ou gravar.'],
['h', 'Escada automática'], ['p', 'Este clique sobe duas batidas a cada quatro compassos. Escolha uma escala e deixe ele te levar.'], ['metro', { bpm: 60, tempos: 4, acel: { ate: 100, passo: 2, cada: 4 } }, 'De 60 a 100, subindo sozinho'],
['d', 'Se você só sabe tocar um trecho rápido, você não sabe tocar o trecho. Tente a 40 e descubra.'] ] },
{ id: 'paz9', m: 'paz', t: 'O clique que cala', s: 'Ele some por um compasso. Você continua?', b: [
['p', 'Até aqui ele te segurou pela mão. Agora solta. O clique toca um compasso e cala no outro. Se quando ele voltar você ainda estiver junto, o pulso já mora em você.'],
['metro', { bpm: 72, tempos: 4, mudo: [1, 1] }, 'Um compasso com clique, um sem'], ['metro', { bpm: 72, tempos: 4, mudo: [2, 2] }, 'Dois com, dois sem'],
['h', 'Teste do silêncio'], ['p', 'Continue tocando na tela mesmo quando o clique calar.'], ['bate', { bpm: 72, n: 32, mudo: [1, 1] }],
['l', ['Voltou e você estava adiantado? Você corre quando fica ansioso. Subdivida em voz baixa.', 'Voltou e você estava atrasado? Você descansa no silêncio. Mantenha o corpo balançando.']] ] },
{ id: 'paz10', m: 'paz', t: 'Clique no dois e no quatro', s: 'O metrônomo vira a caixa da bateria.', b: [
['p', 'Quando o clique cai só no segundo e no quarto tempo, você é quem segura o primeiro. No começo o ouvido teima em trocar tudo de lugar. É normal.'],
['n', ['Ligue e fale “dois” e “quatro” junto dos cliques.', 'Encaixe o “um” e o “três” no vazio.', 'Toque uma escala lenta por cima, começando no um.']],
['metro', { bpm: 80, tempos: 4, so24: true }, 'Clique só no 2 e no 4'], ['d', 'Funciona muito bem em música com balanço. Com uma melodia de forró, então, é uma festa.'] ] },
{ id: 'paz11', m: 'paz', t: 'Um clique por compasso', s: 'O máximo de liberdade com o mínimo de ajuda.', b: [
['p', 'Quanto menos cliques, mais responsabilidade. Um clique por compasso é o treino dos profissionais: só o primeiro tempo é conferido, o resto é seu.'],
['metro', { bpm: 30, tempos: 1 }, 'Um clique a cada 2 segundos'], ['metro', { bpm: 20, tempos: 1 }, 'Um clique a cada 3 segundos'],
['n', ['Pegue um trecho que você já toca bem no andamento.', 'Clique na metade da velocidade: vale dois tempos.', 'Clique em um quarto da velocidade: vale o compasso inteiro.', 'Se desencontrar, volte um passo. Sem drama.']],
['bate', { bpm: 30, n: 24, sub: 2 }] ] },
{ id: 'paz12', m: 'paz', t: 'Largar o clique de propósito', s: 'Rubato só existe para quem tem pulso.', b: [
['p', 'O metrônomo é andaime. Prédio pronto, tira o andaime. Uma Ave Maria tocada quadradinha não emociona ninguém.'],
['p', 'Mas roubar tempo é diferente de perder tempo. Quem tem o pulso por dentro estica uma nota e devolve depois, e a frase continua andando. Quem não tem, desmonta.'],
['n', ['Grave o seu trecho com o clique.', 'Grave de novo sem ele, livre, com a sua respiração.', 'Compare no relatório a linha do andamento. Onde você esticou foi escolha ou foi dificuldade?']],
['l', ['Escolha: a nota mais bonita da frase, o fim, uma respiração.', 'Dificuldade: sempre antes de uma mudança de posição ou de uma troca de corda. Isso se conserta com a escada.']],
['d', 'Missão cumprida: vocês fizeram as pazes. Daqui em diante o bloco do metrônomo vira desafio.'] ] },
/* ================= arco ================= */
{ id: 'arco1', m: 'arco', t: 'A mão que segura sem segurar', s: 'Polegar dobrado, mindinho redondo, peso do braço.', b: [
['p', 'O som vem do peso do braço que desce até a corda. Se a mão aperta, o peso para no pulso e o som sai fino ou arranhado.'],
['n', ['Sem arco: deixe a mão cair mole, como quem vai pegar uma caneta. Repare no formato. É esse.', 'Polegar dobrado, encostado entre a peça de couro e a madeira.', 'Dedo médio na frente do polegar. Os dois fazem um anel.', 'Mindinho redondo em cima da vareta: é ele que segura o peso no talão.', 'Indicador deitado de lado: é ele que leva o peso na ponta.']],
['h', 'Teste'], ['p', 'Arco na horizontal, no ar. Suba e desça como um elevador, dez vezes, sem os dedos esticarem. Depois gire como um limpador de para-brisa.'],
['d', 'Dor no polegar é sinal de aperto. Pare, sacuda a mão e recomece.'] ] },
{ id: 'arco2', m: 'arco', t: 'Talão, meio, ponta', s: 'Cada lugar do arco tem uma função.', b: [
['p', 'Perto do talão o arco é pesado: bom para acordes e acentos. Na ponta ele é leve: bom para sussurrar. No meio ele pula sozinho.'],
['pratica', 'cordasSoltas', [60], 'Cordas soltas com o arco inteiro'],
['n', ['Quatro notas só no talão, arco curto.', 'Quatro no meio.', 'Quatro na ponta.', 'Agora quatro com o arco inteiro, e as três regiões têm que soar iguais.']],
['p', 'Para igualar: menos peso no talão, mais peso na ponta. O ouvido manda, o braço obedece.'],
['d', 'Marque na partitura T, M ou P em cima das notas. Metade dos problemas de som é estar no lugar errado do arco.'] ] },
{ id: 'arco3', m: 'arco', t: 'Os três botões do som', s: 'Velocidade, peso e ponto de contato.', b: [
['p', 'Todo som do violino é uma mistura de três coisas: a velocidade do arco, o peso do braço e a distância até o cavalete.'],
['l', ['Forte de verdade: perto do cavalete, arco lento, peso.', 'Forte aberto: no meio do caminho, arco rápido.', 'Piano doce: perto do espelho, arco rápido e leve.', 'Arranhou? Muito peso para pouca velocidade. Apitou? Muita velocidade para pouco peso.']],
['h', 'Exercício'], ['p', 'Corda Lá solta. Faça uma nota de oito tempos começando no espelho e terminando no cavalete, e a próxima ao contrário. Procure onde a corda vibra mais larga: é o seu ponto.'],
['metro', { bpm: 60, tempos: 4 }, 'Clique a 60'], ['pratica', 'cordasSoltas', [50], 'Praticar em arcos longos'] ] },
{ id: 'arco4', m: 'arco', t: 'Os golpes de arco', s: 'Détaché, martelé, staccato e spiccato.', b: [
['abc', 'M:2/4\nL:1/8\nQ:1/4=76\nK:D\n"^Détaché"ABcd|"^Staccato"(.A.B.c.d)|"^Ligado"(ABcd)|"^Acentuado"!>!A!>!B!>!c!>!d|]', 'As mesmas notas, quatro jeitos.'],
['l', ['Détaché: uma nota por arco, sem buraco entre elas. É o pão de cada dia.', 'Martelé: morde a corda, solta, para. Cada nota começa com um “t”.', 'Staccato: várias notas curtas no mesmo arco, com o arco parado na corda entre elas.', 'Spiccato: no meio do arco, ele quica. Você não faz pular, você deixa.']],
['n', ['Spiccato começa como um détaché pequeno e rápido, no ponto de equilíbrio.', 'Vá aliviando o peso do indicador até o arco sair da corda sozinho.', 'Se pulou alto demais, você está jogando. Volte para a corda.']],
['d', 'O nº 2 de Kreutzer com cada um desses golpes dá trabalho para um mês.'] ] },
{ id: 'arco5', m: 'arco', t: 'Trocar de corda em silêncio', s: 'O cotovelo chega antes da nota.', b: [
['p', 'Barulho na troca de corda quase sempre é braço atrasado. O cotovelo define em que corda você está: baixo para a corda Mi, alto para a Sol.'],
['n', ['Toque Ré e Lá soltas juntas. Sinta a altura do braço.', 'Agora incline só um pouquinho para cada lado. É só isso a troca.', 'Em trechos que vão e voltam, deixe o braço na altura do meio e mexa o pulso.']],
['abc', 'M:4/4\nL:1/8\nQ:1/4=60\nK:G\n(DA)(DA) (DA)(DA)|(Ae)(Ae) (Ae)(Ae)|(DA)(eA) (DA)(eA)|G,D Ae AD G,2|]', 'Cordas soltas, ligadas de duas em duas.'], ['d', 'Mantenha o dedo da mão esquerda na corda antiga até a nova soar. É ele que evita o buraco.'] ] },
/* ================= mao esquerda ================= */
{ id: 'mao1', m: 'mao', t: 'Quarto dedo sem medo', s: 'Ele é curto, não é fraco.', b: [
['p', 'O quarto dedo sai baixo porque a mão espera por ele no lugar errado. Se a mão se forma a partir do quarto dedo, os outros três recuam com conforto.'],
['n', ['Coloque o quarto dedo primeiro, sozinho, redondo, na corda Ré. É o Lá.', 'Compare com a corda Lá solta. Têm que soar iguais.', 'Sem tirar o quarto, abaixe o terceiro, o segundo e o primeiro.', 'Cotovelo um pouco para dentro, por baixo do violino, principalmente na corda Sol.']],
['pratica', 'quartoDedo', [56], 'Quarto dedo contra a corda solta'],
['l', ['Use o quarto dedo quando a frase está ligada: a corda solta mudaria o som no meio.', 'Use quando a nota é longa e pede vibrato.', 'Use a solta em passagem rápida que muda de corda ali mesmo.']],
['d', 'O relatório de gravação separa a afinação por dedo. Vigie a média do quarto: ela cai em duas semanas de treino curto.'] ] },
{ id: 'mao2', m: 'mao', t: 'Afinar com o ouvido', s: 'Bordão, batimentos e o som que abre.', b: [
['p', 'Afinação não é olhar para o ponteiro. É reconhecer o momento em que duas notas param de brigar.'],
['h', 'Ouça a briga'], ['p', 'Duas notas quase iguais fazem um “uom, uom, uom”. Quanto mais perto, mais lento o balanço. Quando ele para, afinou.'], ['batim'],
['h', 'Use no violino'], ['n', ['Ligue o bordão na nota principal do tom.', 'Toque a escala devagar por cima dele.', 'Pare em cada nota até ela encaixar. Algumas pedem um tiquinho mais alto ou mais baixo do que você imagina.']],
['bordao', 62, 'Bordão em Ré'], ['bordao', 57, 'Bordão em Lá'], ['bordao', 55, 'Bordão em Sol'],
['d', 'Sol, Ré, Lá e Mi fazem a corda solta vizinha vibrar junto quando estão no lugar. Olhe para a corda: ela treme sozinha.'] ] },
{ id: 'mao3', m: 'mao', t: 'As formas da mão', s: 'Onde os dedos ficam juntos e onde separam.', b: [
['p', 'Entre um dedo e o vizinho existem dois espaços possíveis: tom, dedos separados, ou semitom, dedos colados. Cada tom é uma combinação disso.'],
['l', ['Ré maior, cordas Ré e Lá: segundo e terceiro colados.', 'Sol maior, corda Lá: primeiro e segundo colados.', 'Dó maior, corda Mi: o Fá natural encosta na pestana, primeiro dedo recuado.', 'Si bemol maior, corda Lá: primeiro dedo recuado, terceiro e quarto colados.']],
['p', 'Antes de tocar qualquer coisa, olhe a armadura e pergunte: nesta corda, quem está colado com quem?'], ['pratica', 'dedoCorda', [1, 2, 60], 'Dedos independentes na corda Ré'],
['d', 'Em Ferramentas, o mapa do braço mostra os dedos de qualquer tom, corda por corda.'] ] },
{ id: 'mao4', m: 'mao', t: 'Da primeira para a terceira', s: 'A mão inteira viaja, não só o dedo.', b: [
['p', 'Mudança de posição boa é invisível e quase inaudível. A receita: aliviar, deslizar, chegar, só então apertar.'],
['n', ['Primeiro dedo no Si da corda Lá. Alivie a pressão até o som virar quase um harmônico.', 'Deslize com o antebraço até o Ré. O polegar vai junto, na mesma hora.', 'Confira com a corda Ré solta: é a mesma nota, uma oitava acima.', 'O arco não para e não ajuda. Quem viaja é o braço esquerdo.']],
['pratica', 'mudanca', [2, 1, 3, 2, 54], 'Mudança na corda Lá'], ['pratica', 'mudanca', [1, 1, 3, 2, 54], 'Mudança na corda Ré'],
['l', ['Escorrega e passa do ponto? Você olhou para o dedo em vez de ouvir a nota de chegada antes.', 'Chega duro? O polegar ficou para trás.']] ] },
{ id: 'mao5', m: 'mao', t: 'Da terceira para a quinta', s: 'O violino afina e o cotovelo entra.', b: [
['p', 'Na quinta posição a mão encosta no corpo do violino, e os dedos ficam mais juntos, porque as distâncias encolhem conforme você sobe.'],
['n', ['Comece parado na terceira. Primeiro dedo no Ré da corda Lá.', 'Cotovelo mais para dentro antes de mexer a mão. Ele abre o caminho.', 'Primeiro dedo desliza do Ré ao Fá.', 'Confira a chegada: é a mesma nota do primeiro dedo recuado na corda Mi.']],
['bordao', 65, 'Bordão em Fá para conferir'], ['pratica', 'mudanca', [2, 3, 5, 0, 50], 'Terceira para a quinta, corda Lá'], ['pratica', 'mudanca', [3, 3, 5, 2, 50], 'Terceira para a quinta, corda Mi'],
['d', 'Quer entrar com calma? Os estudos do segundo caderno de Hans Sitt ficam parados em cada posição antes de mudar.'] ] },
{ id: 'mao6', m: 'mao', t: 'Vibrato em quatro passos', s: 'Relógio lento antes de tremer bonito.', b: [
['p', 'Vibrato é o dedo rolando para trás da nota e voltando. Para trás, nunca para a frente: o ouvido guarda o ponto mais alto como sendo a nota.'],
['n', ['Sem arco: encoste a voluta na parede com um pano. Segundo dedo na corda Lá, leve. Deslize a mão inteira para a frente e para trás, como quem limpa a corda.', 'Pare o dedo no lugar e mantenha o movimento. Agora a junta da ponta dobra e desdobra.', 'Com metrônomo a 60: um balanço por clique. Depois dois, três, quatro, seis.', 'Com arco, notas longas. Se travar, volte ao passo 2.']],
['metro', { bpm: 60, tempos: 4 }, 'Clique para contar os balanços'],
['l', ['O vibrato natural fica entre 5 e 7 balanços por segundo.', 'O relatório de gravação mostra a velocidade e a largura do seu.']],
['d', 'Aperto mata o vibrato. Se o polegar está apertando, tire-o do braço do violino por uns segundos e sinta a mão boiar.'] ] },
{ id: 'mao7', m: 'mao', t: 'Cordas duplas', s: 'Duas notas, um peso só.', b: [
['p', 'A corda dupla assusta porque a cabeça tenta afinar as duas ao mesmo tempo. Afine a de baixo. Ela é o chão. Depois encaixe a de cima nela.'],
['abc', 'M:4/4\nL:1/2\nQ:1/4=54\nK:D\n[DA][DB]|[Dc][Dd]|[DB][DA]|[DF][DA]|]', 'Uma corda solta e um dedo.'],
['n', ['Toque só a nota de baixo, com o arco já na altura das duas cordas.', 'Toque só a de cima.', 'Junte, com pouco peso. O arco apoia igual nas duas.', 'Escute a terceira nota: quando a terça afina, aparece um som grave que ninguém está tocando.']],
['d', 'Comece pelo livro de Enrico Polo, na estante. Os primeiros estudos são só isto.'] ] },
/* ================= como estudar ================= */
{ id: 'como1', m: 'como', t: 'Estude trecho, não música', s: 'Por que tocar tudo do começo não funciona.', b: [
['p', 'Quem estuda sempre do início toca lindamente a primeira linha e morre na terceira. O começo recebe cinquenta repetições, o difícil recebe três.'],
['n', ['Escolha de dois a quatro compassos.', 'Descubra o que exatamente falha: a nota, o ritmo, a troca de corda ou a mudança?', 'Conserte só isso, devagar.', 'Cole com o compasso anterior e com o seguinte. A emenda também se estuda.', 'Só então suba o andamento.']],
['p', 'O app já corta a música em trechos nos pontos de respiração. Se um trecho ainda for grande demais, use “partir ao meio”.'],
['d', 'Repetir dez vezes errado e uma certo é ensinar o erro. A última repetição do dia tem que ser limpa, mesmo que seja lenta.'] ] },
{ id: 'como2', m: 'como', t: 'Decorar de verdade', s: 'Quatro memórias seguram melhor que uma.', b: [
['p', 'Quando a música some da cabeça no palco, é porque ela estava só nos dedos. Dedo esquece no primeiro susto. Então guarde a mesma música em quatro lugares:'],
['l', ['Ouvido: cante o trecho sem o violino.', 'Cabeça: diga o nome das notas e o tom. Onde a frase repete? Onde muda?', 'Olho: feche os olhos e enxergue a página.', 'Mão: toque sem som, só com a esquerda.']],
['h', 'O jeito do ator'], ['p', 'Texto a gente decora por intenção, não por palavra. Dê uma ação a cada frase da música: pede, insiste, desiste, lembra. A frase com intenção não some.'],
['n', ['Trecho de quatro compassos, no máximo.', 'Toque olhando. Toque com um terço das notas escondidas. Com dois terços. Sem nada.', 'Volte a ele amanhã, em 2 dias e em 5. O app agenda isso.', 'Aprenda pontos de entrada: saiba começar de quatro lugares diferentes. Se cair, você levanta no próximo.']],
['d', 'Comece a decorar pelo fim. Assim a música vai ficando mais segura enquanto você avança, e não mais frágil.'] ] },
{ id: 'como3', m: 'como', t: 'Ler à primeira vista', s: 'Olho na frente, mão atrás, sem voltar.', b: [
['p', 'Leitura é uma habilidade separada, e se treina com música fácil e desconhecida, um pouquinho por vez.'],
['n', ['Trinta segundos olhando: tom, compasso, a figura mais rápida, o lugar mais agudo.', 'Escolha o andamento pela figura mais rápida, não pela primeira nota.', 'Olhe sempre um tempo à frente do que está tocando.', 'Errou? Siga. Voltar é o único erro proibido.']],
['p', 'A biblioteca tem mais de mil canções que você nunca viu. No sábado a agenda sorteia uma.'],
['d', 'O ritmo vale mais que a nota. Nota errada na hora certa passa; nota certa na hora errada derruba todo mundo.'] ] },
{ id: 'como4', m: 'como', t: 'Gravar e se ouvir', s: 'Como ler o relatório sem se machucar.', b: [
['p', 'Enquanto toca, a cabeça está ocupada demais para ouvir. A gravação é a primeira vez que você assiste à própria aula.'],
['l', ['Verde: afinado. Azul: baixo. Laranja: alto. Cinza riscado: não ouvi.', 'O número embaixo da nota é o desvio em centésimos de semitom. Até 12 ninguém percebe. De 25 em diante, incomoda.', 'O relatório desconta a afinação geral do violino. Se ele estiver todo 20 abaixo, as notas não são punidas, mas você recebe o aviso para afinar.']],
['n', ['Grave uma vez. Leia só o primeiro conselho.', 'Conserte essa coisa, e só ela.', 'Grave de novo.']],
['p', 'O app escuta uma nota por vez muito bem e corda dupla razoavelmente. Ele não sabe se você emocionou. Isso continua sendo com você e com quem te ouve.'],
['d', 'Lugar silencioso, aparelho a um metro, e sem o clique saindo pelo alto-falante. Se quiser clique, use fone.'] ] },
{ id: 'como5', m: 'como', t: 'O dia ruim', s: 'O programa mínimo de dez minutos.', b: [
['p', 'Todo mundo tem dia em que o violino pesa cinquenta quilos. Nesses dias o objetivo muda: não é melhorar, é não quebrar o fio.'],
['n', ['Na tela Hoje, escolha 10 minutos.', 'Uma escala lenta, um trecho que você já sabe, e uma música do começo ao fim, só por gosto.', 'Guarde o violino. Conta como dia tocado, igual aos outros.']],
['p', 'Não compense no dia seguinte. Faltou, faltou. O programa de amanhã já nasce ajustado e não cobra atrasados.'],
['d', 'Deixe o violino fora do estojo, num lugar seguro e à vista. Metade da preguiça é abrir o zíper.'] ] },
/* ================= leitura ================= */
{ id: 'ler1', m: 'ler', t: 'Tons, sustenidos e bemóis', s: 'A armadura diz o formato da mão.', b: [
['p', 'Os sustenidos entram sempre na mesma ordem: Fá, Dó, Sol, Ré, Lá, Mi, Si. Os bemóis entram na ordem contrária: Si, Mi, Lá, Ré, Sol, Dó, Fá.'],
['l', ['Tem sustenidos? Suba um degrau a partir do último. Último é Dó sustenido: Ré maior.', 'Tem bemóis? O penúltimo é o nome do tom. Si e Mi bemol: Si bemol maior.', 'O menor relativo mora três degraus abaixo: Si bemol maior e Sol menor têm a mesma armadura.']],
['tons'], ['d', 'No violino, Sol, Ré, Lá e Mi maior soam brilhantes porque as cordas soltas vibram junto. Tom com muito bemol soa mais velado. Compositor escolhe tom por isso.'] ] },
{ id: 'ler2', m: 'ler', t: 'Ritmo no papel', s: 'Ponto, tercina e síncope sem mistério.', b: [
['abc', 'M:4/4\nL:1/16\nQ:1/4=66\nK:D\n"^Ponto"A6 B2 c6 d2|"^Tercina"(3(A2B2c2) d4 (3(c2B2A2) A4|"^Síncope"A2 B4 c4 d4 A2|"^Colcheia pontuada"A3B c3d A3B A4|]', 'Ouça uma vez, depois bata palmas junto.'],
['l', ['O ponto soma metade: a mínima pontuada vale três, a semínima pontuada vale um e meio.', 'Tercina: três onde cabiam duas. Fale “vio-li-no”.', 'Síncope: a nota começa no contratempo e atravessa o tempo. O pé bate no meio dela.', 'Colcheia pontuada: três quartos e um quarto. A curta pertence à próxima nota.']],
['d', 'Antes de pôr o arco na corda, fale o ritmo com “tá”. Se a boca não consegue, a mão também não.'] ] },
{ id: 'ler3', m: 'ler', t: 'As palavras italianas', s: 'Dicionário de bolso.', b: [['p', 'O compositor deixou recados. A maioria é de andamento, de força ou de jeito.'], ['ital']] },
/* ================= corpo ================= */
{ id: 'corpo1', m: 'corpo', t: 'Aquecer e parar antes da dor', s: 'Violinista também é atleta, de coisas pequenas.', b: [
['n', ['Ombros: suba, segure dois segundos, solte. Cinco vezes.', 'Pescoço: olhe devagar para um lado e para o outro. Sem girar em círculo.', 'Mãos: abra bem os dedos, feche sem apertar. Dez vezes.', 'Um minuto de cordas soltas antes de qualquer coisa difícil.']],
['l', ['A cada 25 minutos, solte o violino por 5.', 'O violino mora na clavícula. O queixo só repousa; quem segura é o equilíbrio.', 'Se o ombro sobe até a orelha, a espaleira está baixa demais ou alta demais.']],
['p', 'Cansaço passa com descanso. Dor, formigamento ou dormência que voltam sempre no mesmo lugar são recado para procurar um médico ou fisioterapeuta, não para insistir.'],
['d', 'Respire. Muita gente prende o ar nos trechos difíceis e nem percebe.'] ] },
{ id: 'corpo2', m: 'corpo', t: 'Cuidar do violino no calor', s: 'Cordas, breu, cravelhas e estojo.', b: [
['l', ['Nunca deixe no carro. O sol derrete verniz e abre cola.', 'Passe um pano seco nas cordas e no tampo depois de tocar. Breu velho vira crosta.', 'Afrouxe o arco sempre. Aperte só até caber um lápis entre a crina e a madeira.', 'Breu: três ou quatro passadas por dia bastam. Se subir poeira branca, foi demais.', 'Cravelha que escorrega pede giz de cravelha ou um luthier; cola, jamais.', 'Cavalete em pé: ele se inclina para a frente a cada afinação. Confira e endireite com as duas mãos.']],
['p', 'Corda de aço ou sintética perde o brilho com meses de uso, mesmo sem arrebentar. Se a afinação não para e o som ficou opaco, troque uma de cada vez, nunca todas juntas: a alma pode cair.'],
['d', 'Clima seco racha madeira. Um umidificador simples no estojo evita isso.'] ] }
];
U.ITAL = [['Largo', 'muito lento, com amplidão'], ['Lento', 'lento'], ['Adagio', 'devagar, à vontade'], ['Andante', 'andando, passo calmo'], ['Moderato', 'moderado'], ['Allegretto', 'leve e animado'], ['Allegro', 'alegre, rápido'], ['Vivace', 'vivo'], ['Presto', 'muito rápido'], ['Ritardando, rit.', 'vá diminuindo o andamento'], ['Accelerando', 'vá acelerando'], ['A tempo', 'volte ao andamento'], ['Rubato', 'tempo flexível'], ['pp, p, mp', 'pianíssimo, piano, meio piano'], ['mf, f, ff', 'meio forte, forte, fortíssimo'], ['Crescendo', 'aumente a força'], ['Diminuendo', 'diminua a força'], ['Sforzando, sf', 'acento súbito'], ['Dolce', 'doce'], ['Cantabile', 'cantando'], ['Espressivo', 'com expressão'], ['Con fuoco', 'com fogo'], ['Maestoso', 'majestoso'], ['Tranquillo', 'tranquilo'], ['Legato', 'notas ligadas'], ['Tenuto', 'sustente a nota inteira'], ['Pizzicato, pizz.', 'belisque a corda com o dedo'], ['Arco', 'volte ao arco'], ['Con sordino', 'com surdina'], ['Sul G', 'tudo na corda Sol'], ['Da capo, D.C.', 'volte ao começo'], ['Fine', 'fim'], ['Attacca', 'emende no próximo movimento'], ['Tutti', 'todos'], ['Volti subito, V.S.', 'vire a página depressa']];
U.acha = function (id) { return O.acha(U.L, function (x) { return x.id === id; }); };
U.proximaPaz = function () { var f = O.D.aulas; return O.acha(U.L, function (x) { return x.m === 'paz' && !f[x.id]; }); };
U.proxima = function () { var f = O.D.aulas; return O.acha(U.L, function (x) { return !f[x.id]; }); };
})();
