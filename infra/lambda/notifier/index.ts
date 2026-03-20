import type { SQSEvent } from "aws-lambda";

interface SnsNotification {
  Message: string;
}

export const handler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    const message: SnsNotification = JSON.parse(record.body);
    const payload = JSON.parse(message.Message);
    console.log("Notification received:", JSON.stringify(payload));
  }
};
