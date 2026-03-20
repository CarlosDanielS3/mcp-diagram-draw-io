# mcp-diagram-draw-io

Event-driven architecture showcase using **AWS CDK** with diagrams auto-generated via the **Draw.io MCP server**.

## Architecture

```
Client → API Gateway → SQS → Lambda → SNS → SQS → Lambda
```

- **API Gateway** — REST endpoint that pushes events directly to SQS (no Lambda proxy)
- **SQS (Ingestion)** — Buffers incoming events with DLQ for failed messages
- **Lambda (Processor)** — Processes events and publishes to SNS
- **SNS (Event Topic)** — Fan-out to downstream subscribers
- **SQS (Notification)** — Receives SNS messages with DLQ for resilience
- **Lambda (Notifier)** — Handles downstream notifications

## Prerequisites

- Node.js 20+
- AWS CDK CLI (`npm install -g aws-cdk`)
- AWS credentials configured

## Getting Started

```bash
cd infra
npm install
cdk synth   # validate the stack
cdk deploy  # deploy to AWS
```

## Draw.io MCP

This project includes a VS Code MCP configuration (`.vscode/mcp.json`) for the [Draw.io MCP server](https://www.npmjs.com/package/@drawio/mcp). It enables AI-assisted generation of professional AWS architecture diagrams directly from the IDE.

## Project Structure

```
infra/
├── bin/app.ts                    # CDK app entry point
├── lib/event-driven-stack.ts     # Stack definition
├── lambda/
│   ├── processor/index.js        # Event processor handler
│   └── notifier/index.js         # Notification handler
├── cdk.json
├── package.json
└── tsconfig.json
.vscode/mcp.json                  # Draw.io MCP server config
.github/skills/                   # Copilot skills for diagram generation
```
