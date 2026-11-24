FROM postgres:16.16-bookworm@sha256:ce3efec6bc404f6b15ebf5d9bed6b45a9d4655aea238d7dacc3467ccb05a1175
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get -y upgrade && apt-get install -y --no-install-recommends postgresql-16-wal2json=2.7-1.pgdg12+2 && rm -rf /var/lib/apt/lists/* && rm /usr/local/bin/gosu
COPY init.sh /docker-entrypoint-initdb.d/10-roles.sh
USER postgres
