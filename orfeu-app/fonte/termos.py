"""Afinacao em portugues: grave e agudo. "Alto" e "baixo" sao volume. Aplicado ao app.js ja montado; o motor pessoal nao muda."""
T=[
('O quarto dedo sai baixo porque','O quarto dedo sai grave porque'),
('um tiquinho mais alto ou mais baixo do que você imagina','um tiquinho mais aguda ou mais grave do que você imagina'),
('o ouvido guarda o ponto mais alto como sendo a nota','o ouvido guarda o ponto mais agudo como sendo a nota'),
('Verde: afinado. Azul: baixo. Laranja: alto.','Verde: afinado. Azul: grave. Laranja: agudo.'),
('Se ele estiver todo 20 abaixo','Se ele estiver todo 20 centésimos mais grave'),
('<span class="baixa">baixa</span><span class="alta">alta</span>','<span class="baixa">grave</span><span class="alta">aguda</span>'),
('º dedo está "+(f<0?"baixo":"alto")+" quase','º dedo está "+(f<0?"grave":"agudo")+" quase'),
('" centésimos "+(v.c<0?"baixa":"alta")','" centésimos "+(v.c<0?"grave":"aguda")'),
('quais notas saíram baixas ou altas','quais notas saíram graves ou agudas demais'),
('+(o<0?" baixa":" alta"))','+(o<0?" grave":" aguda"))'),
('+(i<0?" baixo":" alto"))','+(i<0?" grave":" agudo"))'),
('(s<0?" centésimos baixa":" centésimos alta")','(s<0?" centésimos grave":" centésimos aguda")'),
('"começou baixo":"começou alto"','"começou grave":"começou agudo"'),
('está ${l<0?"baixa":"alta"}. Confira','está ${l<0?"grave":"aguda"}. Confira'),
('Um pouco baixo. Suba o dedo um fio.','Um pouco grave. Suba o dedo um fio.'),
('Um pouco alto. Desça o dedo um fio.','Um pouco agudo. Desça o dedo um fio.'),
]
def aplica(s):
    for a,b in T:
        assert a in s or b in s,a; s=s.replace(a,b)
    return s
