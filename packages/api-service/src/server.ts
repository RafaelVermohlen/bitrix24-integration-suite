import app from './app';
import https from 'https';
import fs from 'fs';
import path from 'path';

// Carrega as opções do certificado SSL
const httpsOptions = {
  key: fs.readFileSync(path.join(__dirname, '../bitrix-dev.local-key.pem')),
  cert: fs.readFileSync(path.join(__dirname, '../bitrix-dev.local.pem')),
};

const PORT = process.env.PORT || 3000;

// Cria e inicia o servidor HTTPS em vez do servidor HTTP
https.createServer(httpsOptions, app).listen(PORT, () => {
  console.log(`Servidor HTTPS rodando em https://bitrix-dev.local:${PORT}`);
});