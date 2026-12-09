# Novo site · Casa de Repouso Parque da Mooca

Site completo, pronto para publicar. É um site estático (HTML, CSS e JavaScript):
não precisa de banco de dados, WordPress nem instalação de programas.

## Conteúdo do pacote

| Arquivo | O que é |
|---|---|
| `index.html` | A página do site (todo o conteúdo e os textos) |
| `styles.css` | O visual: cores, fontes, layout e efeitos |
| `app.js` | Interações: quiz, agendamento, galeria, depoimentos, acessibilidade e efeitos de rolagem |
| `assets/logo-crpm.jpg` | Logo completo |
| `assets/logo-mark.jpg`, `assets/logo-house.jpg` | Versões compactas do logo (cabeçalho e selo) |
| `assets/favicon.png` | Ícone da aba do navegador |
| `assets/fotos/` | As 5 fotos do site (quintal, oficina de pintura, fisioterapia, festa junina e Natal) |

## Como publicar

1. Acesse o painel da hospedagem do domínio `casaderepousoparquedamooca.com.br`
   (cPanel/Gerenciador de Arquivos, FTP ou o painel da empresa de hospedagem).
2. Faça um backup do site atual.
3. Envie **todos** os arquivos deste pacote para a pasta principal do site
   (normalmente `public_html` ou `www`), **mantendo a pasta `assets`**.
4. Abra o domínio no navegador e confira. Use HTTPS (cadeado).

Funciona em qualquer hospedagem que sirva arquivos estáticos.

## Antes de publicar: confira

- **Fotos:** já estão incluídas na pasta `assets/fotos/`. Para trocar uma foto, substitua
  o arquivo mantendo o mesmo nome.
- **WhatsApp:** o botão flutuante e o quiz usam o link `wa.me/message/GXI3B45JQPGKN1`.
  O formulário de visita envia a mensagem para (11) 2528-9318
  (linha `WHATSAPP_NUMBER` no início do `app.js`).
- **Rotina diária:** os horários da seção "Um dia na casa" são um exemplo.
  Ajuste no `index.html` para a rotina real.
- **Endereço e e-mail:** confirme `Rua Emboaçava, 613` e
  `casaderepousoparquedamooca613@gmail.com`.

## Recursos do site

- Botões de acessibilidade: aumentar o texto e alto contraste
- Quiz "Qual o cuidado ideal?", com envio das respostas pelo WhatsApp
- Agendamento de visita direto pelo WhatsApp
- Seções com efeitos de rolagem (pilares fixos e galeria horizontal)
- Rotina diária em abas, depoimentos do Google, perguntas frequentes, vídeo e mapa
- Botão flutuante do WhatsApp
- Adaptado para celular, tablet e computador
- Respeita a configuração "reduzir movimento" do aparelho
