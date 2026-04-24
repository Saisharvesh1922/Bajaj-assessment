const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

//app setup
app.use(cors());
app.use(express.json());

//api endpoint
app.post('/bfhl', (req, res) => {
    const { data } = req.body;
    const response = {
        user_id: "B Sai Sharvesh_19052005",
        email_id: "sb2259@srmist.edu.in",
        college_roll_number: "RA2311003020632",
        hierarchies: [],
        invalid_entries: [],
        duplicate_edges: [],
        summary: { total_trees: 0, total_cycles: 0, largest_tree_root: "" }
    };

    if (!data || !Array.isArray(data)) return res.status(400).json({ error: "Enter a valid input" });

    //function to check if an edge is valid or not
    const checkElement = (rawData) => {
        const edge = rawData.trim();
        const parts = edge.split('->');
        const u = parts[0];
        const v = parts[1];
        const isValid = parts.length === 2 && /^[A-Z]$/.test(u) && /^[A-Z]$/.test(v) && u !== v;
        return { edge, u, v, isValid };
    };

    const graphState = data.reduce((acc, raw) => {
        const { edge, u, v, isValid } = checkElement(raw);

        if (!isValid) {
            acc.invalid_entries.push(edge);
        } else if (acc.seenEdges.has(edge)) {
            if (!acc.duplicate_edges.includes(edge))
                acc.duplicate_edges.push(edge);
        } else if (acc.hasParent.has(v)) {
            acc.seenEdges.add(edge);
        } else {
            acc.adj[u] = [...(acc.adj[u] || []), v];
            acc.seenEdges.add(edge);
            acc.hasParent.add(v);
            acc.allNodes.add(u);
            acc.allNodes.add(v);
        }
        return acc;
    }, {
        adj: {}, seenEdges: new Set(), hasParent: new Set(),
        allNodes: new Set(), invalid_entries: response.invalid_entries,
        duplicate_edges: response.duplicate_edges
    });

    //tree building function
    const getTreeDetails = (node, adjMap) => {
        let tree = {};
        let maxDepth = 0;
        const children = adjMap[node] || [];
        children.forEach(child => {
            const result = getTreeDetails(child, adjMap);
            tree[child] = result.nodeTree;
            maxDepth = Math.max(maxDepth, result.depth);
        });
        return { nodeTree: tree, depth: 1 + maxDepth };
    };

    const isCyclic = (node, adjMap, visited, stack) => {
        visited.add(node);
        stack.add(node);
        for (const neighbor of (adjMap[node] || [])) {
            if (!visited.has(neighbor)) {
                if (isCyclic(neighbor, adjMap, visited, stack)) return true;
            } else if (stack.has(neighbor)) return true;
        }
        stack.delete(node);
        return false;
    };

    const visitedGlobal = new Set();
    const possibleRoots = [...graphState.allNodes].filter(n => !graphState.hasParent.has(n)).sort();

    let globalMaxDepth = -1;

    //processing trees and cycles
    possibleRoots.forEach(root => {
        const groupVisited = new Set();
        const recursionStack = new Set();

        if (isCyclic(root, graphState.adj, groupVisited, recursionStack)) {
            response.hierarchies.push({ root, tree: {}, has_cycle: true });
            response.summary.total_cycles++;
        } else {
            const { nodeTree, depth } = getTreeDetails(root, graphState.adj);
            response.hierarchies.push({ root, tree: { [root]: nodeTree }, depth });
            response.summary.total_trees++;

            // Largest Tree Logic
            if (depth > globalMaxDepth || (depth === globalMaxDepth && root < response.summary.largest_tree_root)) {
                globalMaxDepth = depth;
                response.summary.largest_tree_root = root;
            }
        }
        groupVisited.forEach(n => visitedGlobal.add(n));
    });

    //pure cycles
    const leftoverNodes = [...graphState.allNodes].filter(n => !visitedGlobal.has(n)).sort();
    if (leftoverNodes.length > 0) {
        const cycleRoot = leftoverNodes[0];
        response.hierarchies.push({ root: cycleRoot, tree: {}, has_cycle: true });
        response.summary.total_cycles++;
    }

    res.json(response);
});

app.listen(PORT, () => console.log(`Server live on port ${PORT}`));