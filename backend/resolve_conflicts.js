const fs = require('fs');
const path = require('path');

const filePath = process.argv[2];

if (!filePath) {
    console.error("Please provide a file path");
    process.exit(1);
}

const fullPath = path.resolve(filePath);
console.log(`Processing ${fullPath}...`);

try {
    const content = fs.readFileSync(fullPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const newLines = [];
    let state = 'NORMAL'; // NORMAL, HEAD, THEIR

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (line.startsWith('<<<<<<< HEAD')) {
            state = 'HEAD';
            continue; // Skip the marker
        } else if (line.startsWith('=======')) {
            if (state === 'HEAD') {
                state = 'THEIR';
            } else {
                // Unexpected ======= without HEAD
                // Treat as normal line if we are not in HEAD block? 
                // Git conflicts are usually strict. 
                // But let's assume valid conflict structure.
                state = 'THEIR';
            }
            continue; // Skip the marker
        } else if (line.startsWith('>>>>>>>')) {
            state = 'NORMAL';
            continue; // Skip the marker
        }

        if (state === 'NORMAL' || state === 'HEAD') {
            newLines.push(line);
        }
        // If state is THEIR, we skip the line
    }

    fs.writeFileSync(fullPath, newLines.join('\n'));
    console.log(`Resolved conflicts in ${fullPath}`);

} catch (err) {
    console.error("Error processing file:", err);
    process.exit(1);
}
