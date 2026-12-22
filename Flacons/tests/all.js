// Lance les cinq parties du test en parallèle (environ 30 s).
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
fs.mkdirSync(path.join(__dirname, 'captures'), { recursive: true });
const run = j => new Promise(r => spawn(process.execPath, ['par.js', String(j)], { cwd: __dirname, stdio: 'inherit' }).on('exit', r));
Promise.all([0, 1, 2, 3, 4].map(run)).then(codes => {
  const ok = codes.every(c => c === 0);
  console.log(ok ? 'TOUT EST TERMINE (verifier que les listes "erreurs" sont vides)' : 'ECHEC');
  process.exit(ok ? 0 : 1);
});
