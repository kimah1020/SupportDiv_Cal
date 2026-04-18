
const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const scriptStart = content.indexOf('<script type="text/babel">');
const scriptEnd = content.lastIndexOf('</script>');
const script = content.substring(scriptStart, scriptEnd);

let balance = 0;
let lines = script.split('\n');
lines.forEach((line, i) => {
  let open = (line.match(/{/g) || []).length;
  let close = (line.match(/}/g) || []).length;
  balance += open - close;
  if (balance < 0) {
    console.log(`Line ${i + 81}: Negative balance! (${balance}) - ${line}`);
    balance = 0; // Reset to continue searching
  }
});
console.log(`Final balance: ${balance}`);
