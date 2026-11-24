# Reconciliation

Run `python3 main.py reconcile` after the worker is healthy and business writes have stopped. The utility compares IDs and reporting fields, counts mismatches and emits counts and minute totals as JSON. It samples the PostgreSQL WAL boundary before and after comparison. A moving source boundary or checkpoint invalidates the comparison and returns a nonzero exit. Repeat during a quiet interval. The comparator merges primary-key-ordered server-side cursors in batches and checks that the checkpoint and source boundary stayed stable.
