# Database ownership

Flyway owns the relational schema and the migration role owns its objects. The runtime role has explicitly granted operations. The CDC role can read timesheets and write synchronization metadata. Work dates have no time zone. Timestamps use timestamptz. Positive integer durations are authoritative in PostgreSQL; display conversion uses total minutes divided by 60 and the remainder.
