# Shelf Proof

Can the same six storage bins fit on two shelves after a supplier changes two widths by just a millimetre? An agent that only compares total widths answers yes both times. A greedy packer can reject both. This small Knolo pack gives an agent the reasoning rules and a separate, testable witness.

Both shelves have **998 mm** of usable length. Leave **2 mm** between adjacent bins, with no edge margins. Widths are fixed. Stacking and rotating are out of scope.

| Order | Bin widths in mm | Total | Answer |
| --- | --- | ---: | --- |
| A | 598, 498, 298, 198, 198, 198 | 1988 | Fits exactly on two shelves |
| B | 599, 497, 298, 198, 198, 198 | 1988 | Cannot fit |

```text
A    [ 598 ][ 198 ][ 198 ]   994 + 4 = 998
     [ 498 ][ 298 ][ 198 ]   994 + 4 = 998

B    +2 per bin, +2 per shelf   target 1000 per row
     601, 499, 300, 200, 200, 200
     601 and 499 cannot share a row. Neither reaches 1000
     with the remaining multiples of 100. Best reachable sum is 999.
```

## Run the decision without dependencies

Node 20 or newer. Input is a single JSON object on stdin. The following works in Bash and PowerShell.

```sh
echo '{"length":998,"gap":2,"widths":[598,498,298,198,198,198]}' | node shelf.mjs
echo '{"length":998,"gap":2,"widths":[599,497,298,198,198,198]}' | node shelf.mjs
npm test
```

IDs are zero-based positions, so equal widths still identify distinct bins. A success lists every ID once, with occupied and spare millimetres for each shelf. If total capacity suffices but no partition fits, the interval and largest reachable sum use adjusted widths. See [gap accounting](gap.md), [the subset proof](proof.md) and [the twin orders](twins.md).

The exact solver uses O(n × (length + gap)) time and O(length + gap + n) space. Inputs are integral mm, each at most 20,000, with at most 60 bins. The tests compare every verdict and successful placement with a separate physical-gap model across 3,276 small jobs. They also check invalid inputs and the two orders above.

## Replay the pinned query

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
npm run build
node verify.mjs build
```

Installation needs the npm registry. The remaining steps are local. The first verification uses the shipped image and redacted bundle. It checks both outputs against the saved JSON and flips one bit in a temporary image to ensure both operations refuse it. The build requires a fresh output directory. For another run use `node pack.mjs another-folder`.

The build copies only the three authored notes into a temporary publisher home, exports the skills image, mounts it in a separate reader config and asks the real MCP server for **reachable subset certificate** over stdio. The script checks the first hit, exports the redacted query, verifies it and creates the citation. Keep the locally generated export report private because it contains a machine path. Use each build's own pin and receipt together.

| Shipped artifact | Value |
| --- | --- |
| SHA-256 | `a52c8e390381f7cbd5e4017e0f078c3786134ec43e242016efe327fba619222d` |
| State root | `sha256-79e03576ac38b60363dd30c616dcf842a48a2d71119a13d6e5c9840a63967029` |
| [Verify](verify.txt) | `ok=true`, `record-and-replay`, `allow` |
| [Cite](cite.txt) | `sha256-91b7bf2e360ea07fa2900652b461e7838b885510251480a3af3c0ca53e9aa171` |

The receipt authenticates the retrieval against the pin. It cannot validate physical measurements or solve a packing problem. Use the independent solver to check a proposed answer. Allow additional clearance in the inputs if the measurements are uncertain.

Original synthetic examples and implementation developed with OpenAI Codex. [Apache-2.0](LICENSE). Built for [Knolo challenge #294, lane 3](https://github.com/HiveForensics-AI/knolo-core/issues/294) using the project's [sharing](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [receipt](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md) workflows.
