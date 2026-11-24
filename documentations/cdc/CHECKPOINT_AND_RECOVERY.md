# Checkpoint and feedback

The MongoDB majority transaction updates all projected rows and the checkpoint together. Before acknowledging a projection-bearing transaction, the worker records the approved LSN in the PostgreSQL feedback guard. Psycopg can advance transport feedback through keepalives containing no additional changes. On restart the worker compares the durable projection checkpoint to the guard and checks lineage; a transport LSN ahead solely from keepalives is valid. The startup barrier gates readiness. Replayed transactions at or below the durable LSN are ignored.
