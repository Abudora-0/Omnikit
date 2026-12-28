#!/usr/bin/env bash
# Run on your server: sets the access password, then rebuilds and restarts OmniKit.
set -euo pipefail
cd "$(dirname "$0")/.."

read -rsp "New access password (12 or more characters): " password
echo
read -rsp "Type it again: " again
echo
[[ "$password" == "$again" ]] || { echo "The passwords don't match."; exit 1; }
[[ ${#password} -ge 12 && "$password" != *"'"* ]] || { echo "Use at least 12 characters and no single quotes."; exit 1; }

touch .env
chmod 600 .env
sed -i '/^ACCESS_PASSWORD=/d' .env
[[ -z "$(tail -c 1 .env)" ]] || echo >>.env
printf "ACCESS_PASSWORD='%s'\n" "$password" >>.env

# Docker would create a directory here if the file were missing.
[[ -e services/worker/cookies.txt ]] || touch services/worker/cookies.txt

docker compose up -d --build
echo "Done. The downloaders now ask for your password."
