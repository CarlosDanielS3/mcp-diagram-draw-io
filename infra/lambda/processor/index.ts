import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import type { SQSEvent } from "aws-lambda";

const sns = new SNSClient();
const TOPIC_ARN = process.env.TOPIC_ARN!;

export const handler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    const body = JSON.parse(record.body);
    console.log("Processing event:", JSON.stringify(body));

    await sns.send(
      new PublishCommand({
        TopicArn: TOPIC_ARN,
        Message: JSON.stringify({
          source: "event-processor",
          detail: body,
          processedAt: new Date().toISOString(),
        }),
      })
    );
  }
};
