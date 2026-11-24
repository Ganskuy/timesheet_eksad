#!/bin/bash
set -eu
umask 077
if [ ! -s /data/db/replica.key ]; then openssl rand -base64 512 > /data/db/replica.key; fi
chown mongodb:mongodb /data/db/replica.key
exec docker-entrypoint.sh mongod --replSet rs0 --bind_ip_all --keyFile /data/db/replica.key
