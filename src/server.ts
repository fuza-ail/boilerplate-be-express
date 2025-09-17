import express from 'express';

const app = express();

app.get('/', (_req, res) => {
  res.send('Hello world');
});

app.listen(3000, () => {
  // eslint-disable-next-line no-console
  console.log('Listening');
});
