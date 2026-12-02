# Graph Neural Networks: speaker notes
**Pranish Uprety · CS 420 Artificial Intelligence · target 9:00**

The slides are almost all pictures and numbers now. All of the explanation lives here and in your voice. Learn the **points**, not the sentences. If you can explain each picture to a friend without looking at this file, you're ready.

---

## Before you present
- Open `index.html` in Chrome or Edge. Press **F** for fullscreen.
- Press **T** to show a timer in the corner (it turns coral at 9:00). **R** resets it. Press **T** again to hide it before class.
- **→ / Space / click / clicker** = next. **←** restarts the current slide; press again to go back a slide. **B** blanks the screen.
- `(→ ×N)` below = how many clicks happen on that slide before it moves on. Practice the clicks; they are your cue cards.

| # | Slide | Time | Ends at |
|---|-------|------|---------|
| 1 | Title | 0:20 | 0:20 |
| 2 | Graphs quietly run your day | 0:45 | 1:05 |
| 3 | Grids vs. graphs | 0:55 | 2:00 |
| 4 | A graph as data | 0:40 | 2:40 |
| 5 | Message passing | 1:05 | 3:45 |
| 6 | Graph Convolutional Network | 1:05 | 4:50 |
| 7 | Live demo | 1:00 | 5:50 |
| 8 | Graph Attention Network | 1:05 | 6:55 |
| 9 | PyTorch Geometric | 0:45 | 7:40 |
| 10 | Limits & ethics | 0:55 | 8:35 |
| 11 | Takeaways + Questions | 0:25 | 9:00 |

**If you're running long:** shorten slide 9 (skip the code walk-through, just show the bars) and slide 4 (skip the 10^158 number).

---

## 1 · Title (0:20)
**On screen:** title, your name, critters connected by lines, little dots travelling between them.

**Say:**
- "Hi, I'm Pranish. Today's topic is Graph Neural Networks, or GNNs."
- "Most AI we've seen in this class works on tables, images, or text. But a lot of real data is a *web of connections*: friends, roads, molecules."
- "These little guys are nodes in a graph. The dots moving between them are *messages*. By the end you'll know exactly what those messages are."

**Transition:** "So where does this actually show up?"

---

## 2 · Graphs quietly run your day (0:45) `(→ ×1)`
**On screen:** four cards (a pin, a molecule, a cloud, a heart), each with a big number and a short phrase. Click: the handwritten line "none of these are grids."

**Say (one sentence per card, point at it):**
- **Pin, 50% (Maps):** Google Maps splits roads into segments connected like a graph. DeepMind's GNN improved arrival-time (ETA) accuracy by up to 50% in cities like Sydney, Tokyo and Berlin (2020).
- **Molecule, Halicin (Drugs):** a molecule *is* a graph: atoms are nodes and bonds are edges. MIT trained a message-passing network on molecules and discovered **Halicin**, a brand-new antibiotic that kills drug-resistant bacteria (Stokes et al., *Cell*, 2020).
- **Cloud, <1 min (Weather):** DeepMind's **GraphCast** represents the whole Earth's surface as a mesh graph and produces a 10-day global forecast in under one minute on a single chip, beating the traditional gold-standard system on about 90% of targets (*Science*, 2023).
- **Heart, 3B (Pinterest):** Pinterest's **PinSage** recommender runs on a graph of about 3 billion pins and boards with 18 billion edges (2018).

**Key line (click):** "Molecules, roads, friends, the planet: none of these are grids. So how do we feed them to a neural network?"

**Numbers to remember:** 50%, Halicin, under 1 minute, 3 billion.

---

## 3 · Grids vs. graphs (0:55) `(→ ×2)`
**On screen:** left, a pixel grid with a 3×3 box sliding over it, **8 neighbors, fixed order ✓**. Click: right, a graph whose badges show each node's neighbor count, **1–5 neighbors, no "up" or "left" ✗**. Click: a banner saying "We need a layer that works in **any order**."

**Say:**
- **Left:** "An image is a grid. Every pixel has exactly 8 neighbors, and they're always in the same order: up-left, up, up-right, and so on. That's why a CNN can take one 3×3 filter and slide it everywhere. That moving box *is* a CNN filter."
- Click, **right:** "A graph is different. Look at the badges: this node has 5 neighbors, that one has 1. There's no 'up' or 'left', and no coordinates, only connections."
- "Math people call grid data **Euclidean** (it lives on a flat, regular space) and graph data **non-Euclidean**. Meshes and spheres count too, like GraphCast's Earth."
- Click, **banner:** "So the goal: we need a layer that works for any number of neighbors, where the **order doesn't matter**."

**Definition to have ready:** *Non-Euclidean data* = data without a regular grid structure or global coordinate system; its structure is defined by connections (graphs) or curved surfaces (manifolds).

---

## 4 · A graph as data (0:40) `(→ ×2)`
**On screen:** four critters (Ada, Bo, Cy, Dot) with number badges, and an adjacency matrix. Click: they get renumbered, the matrix scrambles, and "Same graph, new matrix → **permutation invariance**" appears. Click: **10^158 orderings for 100 nodes!**

**Say:**
- "A graph is G = (V, E): a set of nodes and a set of edges. In code we store it as an **adjacency matrix A**: row i, column j is 1 if i and j are connected."
- "Each node also has a **feature vector** (a person's age and interests, an atom's type). Stack those and you get a feature matrix **X**."
- Click: "Watch: I just renumbered the nodes. Same people, same friendships, but the matrix looks totally different."
- "A good model must give the **same answer** no matter how we number the nodes. That property is called **permutation invariance**."
- Click: "And you can't just train on every numbering. With 100 nodes there are 100! ≈ 10^158 orderings, more than the atoms in the universe (~10^80). It has to be built into the architecture."

---

## 5 · Message passing (1:05) `(→ ×4)`
**On screen:** the quote in handwriting, a gray "you" critter with four colorful friends, and three step boxes, each with a short hint. At the end, the formula and "K layers = K hops."

**Say:**
- "Here's the one idea behind every GNN, and it's basically this old saying." (Gesture at the quote; say it in your own voice, don't read it.)
- Click 1, **Message:** "Each neighbor sends its feature vector, its 'message', along the edge." (dots fly in)
- Click 2, **Aggregate:** "We combine all incoming messages into one, using **sum, mean, or max**. Why those three? Because they don't care about order: 1+2+3 = 3+1+2. That's how we get permutation invariance for free."
- Click 3, **Update:** "We combine that summary with your *own* features and pass it through a small neural network. Now the gray 'you' carries information from its friends." (center changes color)
- Click 4, **formula:** "In symbols: new h of v = UPDATE(old h of v, AGGREGATE over neighbors). Every GNN you'll read about is a variation of this line."
- "**One layer = one hop.** Stack 2 layers and each node hears from friends-of-friends. Stack K layers and it sees K hops away."

**Name to drop:** Gilmer et al. 2017 called this framework the *Message Passing Neural Network (MPNN)*.

---

## 6 · Graph Convolutional Network (1:05) `(→ ×4)`
**On screen:** the title "GCN: average your neighbors, *politely*" and the formula. Each click boxes one part and shows a picture with a short caption. (The "politely" is the joke: it's the degree normalization, so nobody shouts.)

**Say:**
- "The most famous GNN is the **GCN**, from Kipf and Welling in 2017. It's message passing where the aggregation is a *degree-weighted average*, written as one matrix multiplication."
- Click, **Ã = A + I (critter with a loop):** "First, add a **self-loop** to every node, meaning add the identity matrix. Otherwise a node would average its friends and *forget itself*."
- Click, **D̃^-½ (the busy hub):** "D is the degree matrix, meaning how many neighbors each node has. Multiplying by D^-½ on both sides **normalizes** the average. Without it, this popular node with eight friends gets a giant sum and drowns everyone out. Each message gets scaled by 1/√(degree_i · degree_j)."
- Click, **W (same W on everyone):** "W is the learned weight matrix, and it's **shared by every node**. That's exactly why it's called a 'convolution': a CNN shares one filter across all pixels; a GCN shares one W across all nodes."
- Click, **σ (ReLU graph):** "Finally a non-linearity, usually ReLU: zero for negatives, identity for positives. In practice you stack just **two** of these layers."

**One-sentence summary:** "A GCN layer = average yourself and your friends (fairly weighted by popularity), multiply by a learned matrix, apply ReLU."

**Per-node version, if asked:** h_i' = σ( Σ over j in N(i) ∪ {i} of (1/√(d_i·d_j)) · W·h_j ).

---

## 7 · Live demo (1:00) `(→ ×4)`
**On screen:** 12 critters in two friend groups. Only two have dashed rings (known labels). A big layer counter.

**Say:**
- "This is running live in the browser, with the real GCN propagation matrix from the last slide. I set the weights to identity so we can *see* information spread."
- "Twelve people, two teams. We only know the team of **two** of them. This is called **semi-supervised node classification**, the exact task GCN was invented for."
- Click, **1 layer:** "After one layer, direct friends pick up a hint of color."
- Click, **2 layers:** "After two, both teams are found. The two bridge nodes in the middle are purple: they have friends on both sides, so the model is honestly unsure. **This is why GCNs use 2 layers.**"
- Click, **8 layers:** "Keep going and the teams start to blur…"
- Click, **64 layers:** "…until everyone is the same purple. This is **over-smoothing**: repeated averaging washes out all differences. So deeper is *not* better for basic GNNs, unlike CNNs."

**Q&A trick:** click any critter to change its label (unknown → coral → blue) and it recomputes instantly.

---

## 8 · Graph Attention Network (1:05) `(→ ×3)`
**On screen:** "you" plus four neighbors (best friend, lab partner, gym buddy, spam bot). The edges start equal at 0.25 each. Click: the weights change and the formulas appear.

**Say:**
- "One problem with GCN: the weights come only from the graph structure, the degrees. Your best friend and a spam bot count exactly the same."
- Click: "A **Graph Attention Network** (Veličković et al., 2018) *learns* how much to listen to each neighbor. Watch the edges: best friend gets 0.55, spam bot drops to 0.05."
  - **Score:** "For each pair, transform both feature vectors with W, glue them together (that's the ‖), and take a dot product with a small learned vector **a**, then apply LeakyReLU. That's a relevance score: how useful is j to me?"
  - **Normalize:** "Softmax over the neighbors, so the weights are positive and sum to 1."
- Click, **combine + multi-head box:** "Then the same weighted sum as GCN, but with *learned* α instead of fixed 1/√degree. **Multi-head** means running, say, 8 attentions in parallel and concatenating them, which makes training more stable."
- Click, **handwritten Transformer line:** "If this sounds familiar, it's the same attention idea as Transformers and ChatGPT. A Transformer is basically a GAT on a graph where every word is connected to every other word."

---

## 9 · PyTorch Geometric (0:45) `(→ ×2)`
**On screen:** "Build one in ~15 lines", the Python code, **2,708 papers / 140 labeled**, and accuracy bars. The first click also shows the handwritten "the graph is worth +26 points!"

**Say:**
- "You don't have to build this from scratch. **PyTorch Geometric** is the standard library: `pip install torch_geometric`. DGL is the main alternative."
- "Cora is the 'MNIST of graphs': 2,708 research papers (nodes) linked by citations (edges). Each paper has 1,433 word features, and there are 7 topic classes. Only 140 papers are labeled, about 5%."
- "The whole model is two GCNConv layers: 1,433 → 16 → 7. Two lines."
- Click, **bars:** "An MLP that only reads each paper's words and ignores citations gets **55%**. A GCN that uses the citation graph gets **81.5%**. The connections alone are worth about 26 points."
- Click: "Swap GCNConv for GATConv with 8 attention heads (watch it retype) and you get **83%**."

**Source:** accuracies from Table 2 of the GAT paper (Veličković et al., 2018).

---

## 10 · Limits & ethics (0:55) `(→ ×2)`
**On screen:** a technical row of three pictures, each with a one-line hint. Click: the ethical row. Click: the handwritten homophily line.

**Technical row (point at each picture):**
- **Over-smoothing (four identical purple critters):** "You saw it in the demo. Too many layers and every node looks the same. Fixes include skip connections, fewer layers, or tricks like DropEdge and PairNorm."
- **Scale (the exploding starburst):** "Each layer multiplies how many nodes you touch: 10 friends, then 100 friends-of-friends, then 1,000. On Pinterest's 3-billion-node graph you can't do that, so systems like **GraphSAGE** and PinSage *sample* a few neighbors instead of using all of them."
- **Heterophily (coral ≠ blue):** "GNNs assume connected nodes are similar. That's called homophily. But in fraud detection, fraudsters connect to *victims*, and in dating networks opposites connect. Averaging neighbors then actively misleads the model."

Click, **ethical row:**
- **Privacy (gray critter with a "?"):** "Your friends leak your secrets. In 2009, two MIT students predicted Facebook users' sexual orientation just from their friend lists, without the users ever disclosing it (the 'Gaydar' study). Exactly what a GNN does: infer a hidden label from neighbors."
- **Guilt by association (red flag spreading):** "If one person in your network is flagged for fraud or bad credit, a graph model can lower *your* score too, punishing people for who they know rather than what they did."
- **Echo chambers (a closed ring of identical critters):** "Recommenders built on 'people like you liked this' keep showing you more of the same, which can amplify bias and polarization."

**Key line (click):** "*Like connects to like* is what makes GNNs work, and it's exactly what makes them risky."

---

## 11 · Takeaways + Questions (0:25) `(→ ×1)`
**On screen:** "Three things to remember", each a small picture plus one short line. Click: **Questions?** with a bouncing critter crowd.

**Say, expanding each picture:**
1. **No order:** "Graphs are non-Euclidean: no grid and no fixed order, so GNN layers must be permutation invariant."
2. **Pass messages:** "Every GNN layer is message → aggregate → update. Two layers is usually enough."
3. **Learn attention:** "GCN averages neighbors by degree; GAT *learns* which neighbors matter, the same attention behind Transformers."
- Click: "Thank you! Questions?"

Slide 12 (References) is an appendix; don't present it. Press **End** if someone asks for sources.

---

## Q&A prep

**Why is it called a "convolution"?** Same two ideas as a CNN: look only at your local neighborhood, and share the same weights everywhere. Formally, GCN is a first-order approximation of *spectral* graph convolution (filtering a signal using the eigenvectors of the graph Laplacian).

**Why not just use a normal MLP on node features?** It ignores the connections. On Cora that's 55% vs 81.5% for GCN.

**Why the square root (D^-½ A D^-½) instead of dividing by degree once?** It's symmetric and keeps the eigenvalues at most 1, so stacking layers doesn't blow up or vanish numerically. Kipf called it the "renormalization trick."

**How do you fix over-smoothing?** Use fewer layers, add residual/skip connections, use jumping-knowledge networks, or try PairNorm or DropEdge.

**What kinds of tasks can GNNs do?** Node-level: classify a paper or a user. Edge-level: predict missing links (friend suggestions, drug–target interactions). Graph-level: pool all nodes into one vector and classify the whole graph (e.g. "is this molecule toxic?").

**Is GAT always better than GCN?** No. With good tuning they're often close. GATv2 (2022) fixed a weakness where the original GAT's attention ranking is "static."

**Transductive vs inductive?** The original GCN trains and predicts on one fixed graph (transductive). GraphSAGE and GAT can generalize to brand-new nodes or graphs (inductive).

**What about edge features or different node types?** Edge features can be fed into the message function (MPNN). Different node and edge types use heterogeneous GNNs, like R-GCN for knowledge graphs.

**Is AlphaFold a GNN?** Not a pure one, but DeepMind describes it as reasoning over a protein as a "spatial graph" with attention, so it's a close cousin.

**Where do I start?** The PyTorch Geometric "Introduction by Example" tutorial on Google Colab. DGL is the main alternative library.

---

## Mini glossary
- **Node / edge:** a thing / a connection between two things.
- **Degree:** the number of edges a node has.
- **Adjacency matrix A:** an n×n table; 1 if two nodes are connected, else 0.
- **Feature vector h:** the numbers describing one node.
- **Permutation invariance:** the output doesn't change if you renumber the nodes.
- **Homophily:** connected nodes tend to be similar. **Heterophily:** connected nodes tend to be different.
- **Over-smoothing:** with too many layers, all node features become the same.
- **Semi-supervised:** only a few labels are known; the model fills in the rest.
- **Transductive / inductive:** predicts only within the training graph / generalizes to new graphs.
