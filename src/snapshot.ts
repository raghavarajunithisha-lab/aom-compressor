import { chromium, BrowserContext, Page } from 'playwright';

/**
 * Builds a recursive tree from the flat array of CDP nodes in O(N) time.
 */
function buildTree(nodes: any[]): any {
    // Build a map for O(1) lookup
    const nodeMap = new Map(nodes.map(n => [n.nodeId, n]));
    
    // Find root — node that no other node claims as child
    const childIds = new Set(nodes.flatMap(n => n.childIds || []));
    const rootNode = nodes.find(n => !childIds.has(n.nodeId));
    
    if (!rootNode) return null;
    
    function buildNode(node: any): any {
        const children = (node.childIds || [])
            .map((id: string) => buildNode(nodeMap.get(id)))
            .filter(Boolean);
        return {
            role: node.role?.value,
            name: node.name?.value,
            value: node.value?.value,
            hidden: node.ignored,
            children
        };
    }
    
    return buildNode(rootNode);
}

/**
 * Captures the raw Accessibility Object Model (AOM) snapshot using Playwright.
 * This simulates the output of Autify's `aethr-playwright-mcp`.
 */
export async function captureRawAOM(url: string) {
    const browser = await chromium.launch({ headless: true });
    try {
        const context: BrowserContext = await browser.newContext();
        const page: Page = await context.newPage();

        console.log(`Navigating to ${url}...`);
        await page.goto(url, { waitUntil: 'networkidle' });

        console.log(`Extracting raw Accessibility Tree via Chrome DevTools Protocol...`);
        const client = await context.newCDPSession(page);
        await client.send('Accessibility.enable');
        const { nodes } = await client.send('Accessibility.getFullAXTree');

        // Convert the flat array into a hierarchical tree
        return buildTree(nodes);
    } finally {
        await browser.close();
    }
}

// If run directly
if (require.main === module) {
    const targetUrl = process.argv[2] || 'https://example.com';
    captureRawAOM(targetUrl).then(snapshot => {
        console.log(JSON.stringify(snapshot, null, 2));
    }).catch(console.error);
}
