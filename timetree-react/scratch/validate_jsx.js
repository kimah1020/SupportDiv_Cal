
const fs = require('fs');
const babel = require('@babel/standalone');

try {
    const html = fs.readFileSync('index.html', 'utf8');
    const scriptMatch = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
    if (!scriptMatch) {
        console.log("No Babel script found");
        process.exit(0);
    }
    const code = scriptMatch[1];
    babel.transform(code, { presets: ['react'] });
    console.log("SUCCESS: Babel script is valid JSX!");
} catch (err) {
    console.error("BABEL ERROR FOUND:");
    console.error(err.message);
    process.exit(1);
}
