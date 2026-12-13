# Reachable subset certificate

For two equal shelves let C be the capacity after adding one gap and T be the total of the adjusted bin widths. Compute all subset sums at most C, starting with zero. Snapshot the sums before processing each bin so the same bin cannot be taken twice. Keep the input indices of a witness, even for equal widths.

A reachable subset in [max(0,T-C), C] gives the first row. Its complement fits the second row. Check both rows in physical units, counting only interior gaps. Otherwise show the required interval and the largest reachable sum below it, or state that the total exceeds two capacities. A greedy failure alone is inconclusive. If the dimensions or placement rules are incomplete, request them before giving a verdict.
