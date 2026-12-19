# Ingrid & Paul, site do casamento

Site estático em francês (HTML, CSS e JS puros), sem build e sem dependências.

```
index.html              conteúdo do site
assets/css/styles.css   estilos (cores e fontes nas variáveis do topo)
assets/js/main.js       menu, abas, contagem regressiva e formulário do RSVP
assets/img/             fotos (WebP responsivo + JPEG de fallback)
assets/fonts/           Imperial Script e EB Garamond (licença OFL)
apps-script/Code.gs     script que grava o RSVP na Google Sheet
.htaccess               cache, compressão e cabeçalhos de segurança (Hostinger)
```

## 1. Ligar o RSVP à Google Sheet

1. Crie uma planilha nova no Google Sheets (ex.: "RSVP Ingrid & Paul"), na conta que vai guardar as respostas.
2. Em **Extensões → Apps Script**, apague o código de exemplo, cole o conteúdo de `apps-script/Code.gs` e salve.
3. Escolha a função `setup` na barra superior e clique em **Executar**. Na autorização, se aparecer "O Google não verificou este app", clique em **Avançado → Acessar (não seguro) → Permitir**: é o aviso padrão para scripts próprios. Isso cria as abas **Responses** e **Summary** (totais de presentes, adultos e crianças).
4. Clique em **Implantar → Nova implantação**, tipo **App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Copie a URL que termina em `/exec`.
5. No `index.html`, troque `https://script.google.com/macros/s/COLE_AQUI_O_ID/exec` (atributo `action` do formulário) por essa URL.

Depois é só partilhar a planilha com a Ingrid e o António. Para receber um e-mail a cada resposta, use **Ferramentas → Configurações de notificação** na própria planilha.

Se alterar o `Code.gs` depois, publique em **Implantar → Gerenciar implantações → Editar → Nova versão**. Assim a URL continua a mesma.

## 2. Publicar (GitHub → Hostinger)

1. Crie um repositório no GitHub (privado) e envie o conteúdo desta pasta para a raiz do repositório, com o `index.html` na raiz. Inclua o `.htaccess`, que fica oculto no Finder e no Explorador de Arquivos.
2. No hPanel, abra o painel do site e vá em **Avançado → GIT**. Clique em **Connect with GitHub** (ou **Continue with GitHub**) e dê ao app da Hostinger acesso a esse repositório.
3. Selecione o repositório e confira: branch `main`, source directory na raiz (`./`), deploy directory `public_html`. Clique em **Deploy**.
4. O deploy automático já vem ligado: cada push na `main` atualiza o site. Se o cache da Hostinger estiver ativo, limpe-o para ver as mudanças na hora.
5. Na área de SSL do hPanel, confirme que o certificado está ativo e ligue o **Forçar HTTPS**.

Se aparecer a página padrão da Hostinger em vez do site, apague o `default.php` do `public_html` no Gerenciador de Arquivos.

## 3. Quando o domínio estiver validado

Troque `https://example.com` na tag `og:image` do `index.html` pelo domínio real. É ela que mostra a imagem do save the date quando o link é partilhado no WhatsApp.

## Bom saber

- O site está com `noindex`: não aparece no Google, só para quem tem o link. Para mudar, remova a meta `robots` do `index.html`.
- `seudominio/#rsvp` abre direto no formulário, útil para mandar aos convidados.
- Fotos, fontes e ícones ficam em cache por 1 ano. Se trocar uma foto, use um nome de arquivo novo.
- Sem cookies nem scripts de terceiros, então não precisa de banner de consentimento.
