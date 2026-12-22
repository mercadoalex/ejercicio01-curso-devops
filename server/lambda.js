// Entrada de AWS Lambda: la misma API Express, con los datos en S3.
// Variables de entorno (las pone Terraform): DATA_BUCKET y DATA_KEY.
const serverless = require('serverless-http');
const { crearApp } = require('./server');
const { AlmacenS3 } = require('./almacenes');

const app = crearApp(new AlmacenS3(process.env.DATA_BUCKET, process.env.DATA_KEY || 'clientes.json'));

module.exports.handler = serverless(app);
