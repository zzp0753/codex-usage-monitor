# codex-usage-monitor

Local usage dashboard server (NestJS) that reads daily CSV logs and shows a simple Recharts chart.

## Data directory

Default artifacts directory (can be appended continuously):

`~/code/zzp/codex-usage-monitor/artifacts`

CSV file name:

`YYYY-MM-DD.csv`

CSV columns:

`timestamp,session_id,total,input,output,reasoning`

## Install

```bash
npm install
```

## Run

```bash
npm run start
```

Dev mode (watch):

```bash
npm run start:dev
```

Open:

`http://localhost:8787`

## API

- `GET /api/daily`
- `GET /api/daily?days=30`

Override artifacts directory:

```bash
ARTIFACTS_DIR=/path/to/artifacts npm run start
```
