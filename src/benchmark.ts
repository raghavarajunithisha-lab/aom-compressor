import { captureRawAOM } from './snapshot';
import { compressAOM } from './compressor';
import { get_encoding } from 'tiktoken';

const sites = [
    'https://example.com',
    'https://news.ycombinator.com',
    'https://nithisha-portfolio.netlify.app/'
];

async function runBenchmarks() {
    console.log(`🚀 Starting Aethr Compressor Benchmarks...\n`);
    const encoder = get_encoding('cl100k_base');

    for (const url of sites) {
        try {
            console.log(`----------------------------------------`);
            console.log(`Testing: ${url}`);
            const rawAOM = await captureRawAOM(url);
            
            const compressedAOM = compressAOM(rawAOM);
            const normalizedAOM = Array.isArray(compressedAOM) 
                ? { role: 'root', children: compressedAOM } 
                : compressedAOM;
            
            const rawTokens = encoder.encode(JSON.stringify(rawAOM)).length;
            const compTokens = encoder.encode(JSON.stringify(normalizedAOM)).length;
            const savings = ((rawTokens - compTokens) / rawTokens * 100).toFixed(2);

            console.log(`Raw: ${rawTokens} -> Compressed: ${compTokens} (${savings}% reduction)\n`);
        } catch (e: any) {
            console.error(`Failed on ${url}: ${e.message}`);
        }
    }
    encoder.free();
    console.log(`✅ Benchmarks Complete!`);
}

runBenchmarks();
