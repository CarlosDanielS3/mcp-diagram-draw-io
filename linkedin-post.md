🔧 Building Event-Driven Architectures with AWS CDK — and diagramming them with AI

I just built a simple event-driven system on AWS using CDK and had my architecture diagram auto-generated using the Draw.io MCP server — all from my IDE.

𝗧𝗵𝗲 𝗔𝗿𝗰𝗵𝗶𝘁𝗲𝗰𝘁𝘂𝗿𝗲:

Client → API Gateway → SQS → Lambda → SNS → SQS → Lambda

A clean, decoupled pipeline:
• API Gateway receives HTTP events and pushes directly to SQS (no Lambda proxy!)
• A processor Lambda picks up messages, processes them, and publishes to SNS
• SNS fans out to a notification SQS queue
• A second Lambda handles downstream notifications
• Dead-letter queues on both SQS queues for resilience

All defined in ~100 lines of CDK TypeScript. No ClickOps. Fully reproducible.

𝗧𝗵𝗲 𝗗𝗶𝗮𝗴𝗿𝗮𝗺:

Here's where it gets interesting. I used the Draw.io MCP (Model Context Protocol) server integrated with my AI coding assistant to generate a professional AWS architecture diagram — complete with:
✅ Proper AWS4 service icons (API Gateway, SQS, SNS, Lambda)
✅ Color-coded service groups (Ingestion, Processing, Notification)
✅ Correct edge routing with labeled arrows
✅ DLQ indicators for fault tolerance visibility

No Lucidchart. No manual dragging. Just a prompt and a diagram that opens in Draw.io ready to export.

𝗪𝗵𝘆 𝘁𝗵𝗶𝘀 𝗺𝗮𝘁𝘁𝗲𝗿𝘀:

MCP is changing how developers interact with tools. Instead of context-switching between your IDE, a diagramming tool, and documentation — everything happens in one flow.

Write the CDK → generate the diagram → share the architecture. All in the same session.

This is what "developer experience" looks like in 2026.

#AWS #CDK #EventDriven #MCP #DrawIO #Architecture #DevEx #CloudEngineering #Serverless #InfrastructureAsCode
