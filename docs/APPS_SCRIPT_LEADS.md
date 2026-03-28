# Integração Google Planilha – Leads do Chat

## 1. Colunas na planilha

Na **primeira aba** da planilha, preencha a **linha 1** com os cabeçalhos:

| A           | B    | C         | D          | E     |
|------------|------|-----------|------------|-------|
| Data/Hora  | Nome | Telefone  | Interesse  | Origem|

- **Data/Hora:** preenchida pelo script (data/hora do envio).
- **Nome:** nome informado no chat.
- **Telefone:** telefone com DDD.
- **Interesse:** opção escolhida (ex.: "Falar com um especialista").
- **Origem:** texto fixo "Landing Page - Chat".

## 2. Código do Apps Script

1. Abra a planilha:  
   https://docs.google.com/spreadsheets/d/1bFjTSI69mJ-7n1DyNhstxX_PIEfwc87auiZfFuC34-k/edit

2. No menu: **Extensões** > **Apps Script**.

3. Apague o conteúdo do arquivo `Code.gs` e cole o código abaixo:

```javascript
var SPREADSHEET_ID = '1bFjTSI69mJ-7n1DyNhstxX_PIEfwc87auiZfFuC34-k';

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: 'Use POST para enviar leads.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Sem dados no corpo da requisição.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var data = JSON.parse(e.postData.contents);
    var nome = (data.nome || '').toString().trim();
    var telefone = (data.telefone || '').toString().trim();
    var interesse = (data.interesse || '').toString().trim();
    var origem = (data.origem || 'Landing Page - Chat').toString().trim();

    var now = new Date();
    var dataHora = Utilities.formatDate(now, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');

    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, 5).setValues([['Data/Hora', 'Nome', 'Telefone', 'Interesse', 'Origem']]);
    }

    sheet.appendRow([dataHora, nome, telefone, interesse, origem]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

**Importante:** O site envia o body como JSON com `Content-Type: text/plain` para evitar bloqueio de CORS no navegador. O script continua recebendo e fazendo `JSON.parse` do corpo.

4. Salve o projeto (Ctrl+S).

## 3. Publicar como Web App

1. No editor do Apps Script: **Implantar** > **Nova implantação**.
2. Tipo: **Aplicativo da Web**.
3. **Descrição:** ex. "Receber leads do chat".
4. **Executar como:** Eu (seu e-mail).
5. **Quem pode acessar:** Qualquer pessoa.
6. Clique em **Implantar**.
7. Autorize o acesso quando pedido (conta Google da planilha).
8. Copie a **URL da implantação** (ex.: `https://script.google.com/macros/s/xxxxx/exec`).

## 4. Configurar no site

No arquivo **js/main.js**, localize a linha:

```javascript
const LEAD_WEB_APP_URL = '';
```

Cole a URL copiada entre as aspas, por exemplo:

```javascript
const LEAD_WEB_APP_URL = 'https://script.google.com/macros/s/SUA_ID_IMPLANTACAO/exec';
```

Salve o arquivo. Os leads do chat passarão a ser gravados na planilha.
