# Shelf packing with clearance

Use this rule for two straight shelves of identical usable length L in integer millimetres. Each rigid bin has a positive width w. No rotation, stacking, overhang, edge margin or splitting. Allow at least g millimetres between adjacent bins on the same shelf. No clearance is needed against the ends. An empty shelf consumes zero.

A nonempty row of k bins needs sum(widths) + (k - 1) * g. For a subset search add g to each width and add g once to each shelf capacity. That transformation preserves feasibility. Never subtract just one global gap from the total order. Reject fractional units rather than rounding a fit into existence.
