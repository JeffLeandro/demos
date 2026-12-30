# Orfeu, estante de violino

App estático de treino de violino: agenda, partituras, gravação com análise de afinação e ritmo, metrônomo, aulas e métodos. Roda em qualquer navegador, inclusive no Safari do iOS 9 (iPad 2).

## Pastas

- `../index.html`, `../orfeu.js`, `../orfeu.css`, `../sw.js`, `../orfeu.appcache`, `../app.webmanifest`: gerados. Não editar à mão.
- `../dados/`, `../letras/`, `../som/`, `../icones/`: arquivos fixos. `dados/indice.json` é a lista das músicas; `p*.json`, os pacotes com as notas; `m_*.json`, os livros de estudos.
- `js/`, `css/`, `pagina/`: o código que se edita.
- `conv/`: os conversores usados para montar a biblioteca a partir das fontes abertas. `testes/`: as provas do ouvido e das telas.

## Mudar e publicar

    python3 orfeu/fonte/monta.py

Depois é só mandar para o `main`: a Vercel publica sozinha em `/orfeu/`.

## Pôr uma música nova

    node orfeu/fonte/poe.js musica.abc --cat classico --apelidos "outros nomes para a busca"
    python3 orfeu/fonte/monta.py

O `.abc` leva `T:`, `C:`, `M:`, `L:`, `Q:`, `K:` e as notas, uma voz só, um compasso por barra. O script avisa quando um compasso não fecha a conta. Só entra música de domínio público ou de licença aberta: o endereço é público. Música protegida vai pelo próprio app, em Músicas, Trazer de fora, e fica só no aparelho.

## A busca que sai para a internet

`js/rede.js` procura em dois lugares: a coleção de cellist no GitHub, por meio do índice `dados/rede.json` (só peças de autores em domínio público, já conferidas nota por nota contra a partitura), e o Wikimedia Commons, ao vivo. O arquivo MIDI vai da fonte direto para o aparelho e vira partitura ali mesmo. Aparelho antigo que não consegue conectar na fonte passa pela ponte `/api/orfeu.js`, na raiz do repositório, que só aceita esses endereços.

## Refazer a biblioteca inteira

Só é preciso se mudar um conversor. As fontes não estão no repositório, e os caminhos dentro de `conv/` apontam para onde elas foram baixadas. A ordem é: `modo.py` (tom maior ou menor das canções), `cel_lote.py` e `verdade.py` (coleção de cellist), `bruto.py`, `tons.js`, `empacota.js`, `rede.js` e, para conferir, `valida.js`. O `empacota.js` apaga `dados/` antes de escrever.

## Regras do iPad 2

- JavaScript ES5, sem `fetch`, sem módulos. O `monta.py` já encolhe em ES5.
- CSS sem grid, sem `gap`, sem variáveis.
- Fontes em WOFF. Som em MP3.
- O Safari antigo não abre o microfone para páginas: ali a gravação entra pela câmera e o som é tirado do vídeo em `js/ouvido.js`.
- Ordem dos livros e das músicas: os códigos (`m12`, `l6389103`) ficam gravados no aparelho de quem usa. Nunca renumerar.

## Licenças

Partituras de OpenScore Lieder (CC0), Mutopia (CC0, CC BY e CC BY-SA), da coleção Lilypond-Sheet-Music de cellist (livre para usar e compartilhar) e de outras fontes abertas; a lista completa está na tela Créditos do app e na ficha de cada música. Símbolos da fonte Bravura e letras League Gothic e Atkinson Hyperlegible sob a SIL Open Font License.
