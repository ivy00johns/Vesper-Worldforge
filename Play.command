#!/bin/zsh
set -e
cd "${0:A:h}"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null && [[ -s "$HOME/.nvm/nvm.sh" ]];then source "$HOME/.nvm/nvm.sh";fi
if ! command -v node >/dev/null || ! node -e 'process.exit(+process.versions.node.split(".")[0]<22?1:0)';then
 echo "Install Node.js 22 LTS or newer from https://nodejs.org/ then open Play.command again."
 exit 1
fi
url="http://127.0.0.1:${VAULT_PORT:-4219}/"
if curl -fsS "$url" 2>/dev/null|grep -q src/client/vault;then open "${url}";exit 0;fi
if [[ ! -f node_modules/three/package.json ]];then npm ci --omit=dev --no-audit --no-fund;fi
( for i in {1..30};do
 if curl -fsS "$url" 2>/dev/null |grep -q src/client/vault;then open "${url}";exit;fi
 sleep .3
done ) &
echo "Keep this window open. Press Control-C to stop Vesper."
exec node src/server/server.js
