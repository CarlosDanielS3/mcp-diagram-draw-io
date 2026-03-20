const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");

const sns = new SNSClient();
const TOPIC_ARN = process.env.TOPIC_ARN;

exports.handler = async (event) => {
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

  return { statusCode: 200 };
};
