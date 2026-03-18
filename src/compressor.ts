export interface CompressedAOMNode {
    role: string;
    name?: string;
    value?: string;
    disabled?: boolean;
    checked?: boolean | 'mixed';
    children?: CompressedAOMNode[];
}

/**
 * Prunes a raw Playwright Accessibility Node by stripping non-semantic layout wrappers,
 * hidden elements, and empty groups, radically reducing token count for LLMs.
 */
export function compressAOM(node: any): CompressedAOMNode | null | CompressedAOMNode[] {
    if (!node) return null;

    // 1. Strip out elements definitively hidden from screen readers / LLMs
    if (node.hidden) return null;

    // 2. Identify layout-only or purely structural wrappers
    const isRedundantWrapper = ['generic', 'presentation', 'none', 'Iframe'].includes(node.role);
    
    // 3. Groups are only redundant if they don't have a semantic name
    const shouldFlatten = isRedundantWrapper || (node.role === 'group' && !node.name);

    // Recursively compress children
    const compressedChildren: CompressedAOMNode[] = [];
    if (node.children && Array.isArray(node.children)) {
        for (const child of node.children) {
            const result = compressAOM(child);
            if (result) {
                // Handle the case where a child returned an array of hoisted children
                if (Array.isArray(result)) {
                    compressedChildren.push(...result);
                } else {
                    compressedChildren.push(result);
                }
            }
        }
    }

    // 4. If it's a redundant wrapper, just Hoist its valid children up the tree
    // meaning we delete the wrapper but keep its meaning.
    if (shouldFlatten) {
        return compressedChildren.length > 0 ? compressedChildren : null;
    }

    // 5. If an element has no name/value and no children, it's essentially dead space for an LLM
    if (!node.name && !node.value && compressedChildren.length === 0) {
        return null;
    }

    // 6. Construct the optimized semantic node
    const optimized: CompressedAOMNode = {
        role: node.role
    };

    if (node.name) optimized.name = node.name;
    if (node.value) optimized.value = node.value;
    if (node.disabled) optimized.disabled = node.disabled;
    if (node.checked !== undefined) optimized.checked = node.checked;

    if (compressedChildren.length > 0) {
        optimized.children = compressedChildren;
    }

    return optimized;
}
