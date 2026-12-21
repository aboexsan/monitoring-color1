const { handle } = require('./core.js');
module.exports = async (req, res) => {
  const cookies = {};
  (req.headers.cookie || '').split(';').forEach(kv => {
    const i = kv.indexOf('=');
    if(i > 0) cookies[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
  });
  const out = await handle(req.method, '/api/backup', {}, cookies);
  if(out.setCookie) res.setHeader('Set-Cookie', out.setCookie);
  if(out.filename){
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="' + out.filename + '"');
    res.status(out.status).send(out.text);
  }else{
    res.status(out.status).json(out.json);
  }
};
