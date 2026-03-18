import { captureRawAOM } from './snapshot';
import { compressAOM } from './compressor';
import { get_encoding } from 'tiktoken';

/**
 * Calculates Token Savings between Raw Aethr MCP output and our Compressor Extension.
 */
async function analyzeTokens(url: string) {
    console.log(`\n🔍 Analyzing Token Density for: ${url}\n`);
    
    // 1. Get Raw Data (Simulating Autify Aethr MCP Output)
    const rawAOM = await captureRawAOM(url);
    const rawJsonString = JSON.stringify(rawAOM);
    
    // 2. Compress the Data (Our Project)
    const compressedAOM = compressAOM(rawAOM);
    const normalizedAOM = Array.isArray(compressedAOM) 
        ? { role: 'root', children: compressedAOM } 
        : compressedAOM;
    const compressedJsonString = JSON.stringify(normalizedAOM);

    // 3. Calculate Tokens
    // We use cl100k_base which is what GPT-4 uses
    const encoder = get_encoding('cl100k_base');
    const rawTokenCount = encoder.encode(rawJsonString).length;
    const compressedTokenCount = encoder.encode(compressedJsonString).length;

    encoder.free();

    // 4. Calculate API Cost Savings (Assuming $10 per 1M input tokens - standard GPT-4 Turbo pricing)
    const rawCost = (rawTokenCount / 1000000) * 10;
    const compressedCost = (compressedTokenCount / 1000000) * 10;
    const savingsPercent = ((rawTokenCount - compressedTokenCount) / rawTokenCount) * 100;

    console.log('=' + '='.repeat(60) + '=');
    console.log('📊 Aethr Token Optimization Report');
    console.log('=' + '='.repeat(60) + '=');
    console.log(`[Raw AOM Tokens]        : ${rawTokenCount.toLocaleString()} tokens ($${rawCost.toFixed(4)})`);
    console.log(`[Compressed AOM Tokens] : ${compressedTokenCount.toLocaleString()} tokens ($${compressedCost.toFixed(4)})`);
    console.log(`[Total Reduction]       : ${savingsPercent.toFixed(2)}% Token Savings!`);
    console.log('=' + '='.repeat(60) + '=');
    console.log(`✅ This demonstrates the exact cost-optimization value you can add to Autify's Aethr MCP.`);
}

if (require.main === module) {
    const targetUrl = process.argv[2] || 'https://news.ycombinator.com';
    analyzeTokens(targetUrl).catch(console.error);
}
