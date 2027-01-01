#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node -e "const v=Number(process.versions.node.split('.')[0]);if(v<20)process.exit(1)" || { echo 'Node.js 20 or newer is required.'; exit 1; }
if [ ! -f .env.local ]; then cp .env.example .env.local; echo 'Edit .env.local with the separate Job Portal Supabase URL and anon key, then rerun.'; exit 0; fi
if [ ! -d node_modules ]; then npm install; fi
npm run dev
