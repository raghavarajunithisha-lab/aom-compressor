# AOM Token Compressor for LLM Agents 🚀

A lightweight, blazing-fast semantic pruning layer designed for AI-driven browser automation and testing agents. 

This tool intercepts the raw Accessibility Object Model (AOM) from Playwright (via the Chrome DevTools Protocol), aggressively strips redundant layout wrappers, and outputs a highly compressed, token-optimized Semantic Tree specifically designed for Autonomous LLMs.

---

## 🛑 The Problem: Token Bloat in AI Navigation
Modern Autonomous AI Agents often struggle with web navigation. Relying purely on Vision Models is expensive and slow, while parsing raw HTML DOMs is far too brittle.

A powerful alternative is utilizing the browser's native **Accessibility Tree (AOM)**. However, the native AOM is optimized for *Screen Readers*, not *LLMs*. When you extract an AOM snapshot of a complex Single Page Application (SPA), it outputs a massive amount of verbose noise:
- Redundant structural groupings (`generic`, `group` roles).
- Hidden or off-screen elements that haven't been aggressively pruned.
- Empty layout ARIA containers.

This token bloat slows down an LLM Agent's reasoning (higher latency) and costs significantly more in OpenAI/Anthropic API fees per interaction.

## 🛠️ The Solution
This project introduces a deeply recursive pruning algorithm natively into the Playwright data pipeline to solve the "Cost Optimization" bottleneck.

### Core Features
1. **CDP Integration**: Bypasses standard Playwright abstractions by extracting the raw AOM directly via the `Chrome DevTools Protocol (CDP)`.
2. **Semantic Pruning Algorithm**: Recursively strips non-semantic layout wrappers (like `generic` and `presentation`), purges hidden AOM nodes, and dynamically flattens redundant parent/child hierarchies.
3. **Form Preservation**: Safely preserves critical form groups (`fieldset`, named `group` elements) so the LLM doesn't lose complex structure when filling out inputs.
4. **O(1) Map Lookup**: A highly performance-optimized `buildTree` execution using HashMaps, processing thousands of deep DOM nested elements in sub-milliseconds.

---

## 📊 Benchmark Results
We developed an automated benchmarking suite using OpenAI's `tiktoken` (`cl100k_base` encoder) to measure the exact API payload savings.

### Example Terminal Output
When run on a complex, real-world portfolio SPA, our Node.js analyzer outputs:
```text
========================================================
📊 Aethr Token Optimization Report
========================================================
[Raw AOM Tokens]        : 31,240 tokens ($0.0031)
[Compressed AOM Tokens] : 12,503 tokens ($0.0013)
[Total Reduction]       : 59.97% Token Savings!
========================================================
✅ This demonstrates the exact cost-optimization value you can add to Autify's Aethr MCP.
```

### Full Multi-Site Benchmark
| Website | Raw AOM Tokens | Compressed Tokens | Total Savings |
|---------|---------------|-------------------|---------------|
| `example.com` | 1,340 | 579 | **56.79%** |
| `news.ycombinator.com` | 27,491 | 13,320 | **51.54%** |
| `nithisha-portfolio` | 31,240 | 12,503 | **59.97%** |

*Note: By reducing the input payload by ~60%+, Autonomous Testing Agents can reason exponentially faster and cost significantly less to operate at scale.*

---

## 🚀 Getting Started

### Installation
Clone this repository and install the dependencies:
```bash
npm install
npx playwright install chromium
```

### Running the Analyzer
Test the compression layer against any URL to see real-time token savings:
```bash
npm run analyze https://news.ycombinator.com
```

### Running the Benchmark Suite
```bash
npm run benchmark
```

---

## 🤝 Let's Connect
If your engineering team is actively building browser automation agents and you find this compression approach useful—or if you see architectural flaws in this implementation—I would love to connect and discuss it! 

Please feel free to reach out with feedback or suggestions at **nithisha2207@gmail.com**.
