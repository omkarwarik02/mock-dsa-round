# The online version: Node.js, Python and Java, with a login (see "Online" in README.md).
FROM node:24-trixie-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends openjdk-21-jdk-headless python3 procps tini \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin runner

WORKDIR /app
COPY . .

# ONLINE turns on the login. Submitted code runs as the user "runner", which cannot read the
# server's memory or settings. That needs a server with root rights inside the container.
ENV ONLINE=1 RUNNER_UID=10001 RUN_MEMORY_MB=200 TIME_FACTOR=5
EXPOSE 10000
# tini cleans up after programs that submitted code leaves behind.
ENTRYPOINT ["tini", "--"]
CMD ["node", "server.js"]
