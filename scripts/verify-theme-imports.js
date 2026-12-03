const fs = require('node:fs');
const path = require('node:path');

const { config, root } = require('./build');

const flavorsDir = path.join(path.dirname(config.baseFile), 'flavors');
const entryPoints = [
    config.baseFile,
    ...fs.readdirSync(path.join(root, flavorsDir))
        .filter((file) => file.endsWith('.theme.css'))
        .sort()
        .map((file) => path.join(flavorsDir, file)),
];

for (const file of entryPoints) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const css = source.replace(/\/\*[\s\S]*?\*\//g, ' ').trimStart();
    const imports = css.match(/@import\b/gi) || [];
    if (!css.startsWith(config.buildImport) || imports.length !== 1 || source.split(config.buildImport).length !== 2) {
        console.error(`${file} must start with exactly one build import: ${config.buildImport}`);
        process.exitCode = 1;
    }
}

if (!process.exitCode) {
    console.log(`Verified the build import in ${entryPoints.length} theme entry points.`);
}
