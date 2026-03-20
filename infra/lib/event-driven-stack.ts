import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from "aws-cdk-lib/aws-sns-subscriptions";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as lambdaEventSources from "aws-cdk-lib/aws-lambda-event-sources";
import * as iam from "aws-cdk-lib/aws-iam";
import * as path from "path";

export class EventDrivenStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // --- Ingestion Queue ---
    const ingestionDlq = new sqs.Queue(this, "IngestionDLQ", {
      queueName: "ingestion-dlq",
      retentionPeriod: cdk.Duration.days(14),
    });

    const ingestionQueue = new sqs.Queue(this, "IngestionQueue", {
      queueName: "ingestion-queue",
      visibilityTimeout: cdk.Duration.seconds(30),
      deadLetterQueue: { queue: ingestionDlq, maxReceiveCount: 3 },
    });

    // --- API Gateway → SQS Integration ---
    const api = new apigateway.RestApi(this, "EventApi", {
      restApiName: "Event Ingestion API",
      description: "Accepts events and sends them to SQS",
    });

    const sqsIntegrationRole = new iam.Role(this, "ApiGwSqsRole", {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
    });
    ingestionQueue.grantSendMessages(sqsIntegrationRole);

    const sqsIntegration = new apigateway.AwsIntegration({
      service: "sqs",
      path: `${cdk.Aws.ACCOUNT_ID}/${ingestionQueue.queueName}`,
      integrationHttpMethod: "POST",
      options: {
        credentialsRole: sqsIntegrationRole,
        requestParameters: {
          "integration.request.header.Content-Type":
            "'application/x-www-form-urlencoded'",
        },
        requestTemplates: {
          "application/json": "Action=SendMessage&MessageBody=$input.body",
        },
        integrationResponses: [
          {
            statusCode: "200",
            responseTemplates: {
              "application/json": '{"message": "event accepted"}',
            },
          },
        ],
      },
    });

    api.root.addResource("events").addMethod("POST", sqsIntegration, {
      methodResponses: [{ statusCode: "200" }],
    });

    // --- SNS Topic (fan-out) ---
    const eventTopic = new sns.Topic(this, "EventTopic", {
      topicName: "event-notifications",
    });

    // --- Processor Lambda (SQS → Lambda → SNS) ---
    const processorFn = new NodejsFunction(this, "ProcessorFn", {
      functionName: "event-processor",
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(__dirname, "..", "lambda", "processor", "index.ts"),
      handler: "handler",
      timeout: cdk.Duration.seconds(15),
      bundling: { forceDockerBundling: false },
      environment: {
        TOPIC_ARN: eventTopic.topicArn,
      },
    });

    processorFn.addEventSource(
      new lambdaEventSources.SqsEventSource(ingestionQueue, { batchSize: 10 })
    );
    eventTopic.grantPublish(processorFn);

    // --- Notification Queue (SNS → SQS) ---
    const notificationDlq = new sqs.Queue(this, "NotificationDLQ", {
      queueName: "notification-dlq",
      retentionPeriod: cdk.Duration.days(14),
    });

    const notificationQueue = new sqs.Queue(this, "NotificationQueue", {
      queueName: "notification-queue",
      visibilityTimeout: cdk.Duration.seconds(30),
      deadLetterQueue: { queue: notificationDlq, maxReceiveCount: 3 },
    });

    eventTopic.addSubscription(
      new snsSubscriptions.SqsSubscription(notificationQueue)
    );

    // --- Notification Lambda (SQS → Lambda) ---
    const notifierFn = new NodejsFunction(this, "NotifierFn", {
      functionName: "event-notifier",
      runtime: lambda.Runtime.NODEJS_20_X,
      entry: path.join(__dirname, "..", "lambda", "notifier", "index.ts"),
      handler: "handler",
      timeout: cdk.Duration.seconds(15),
      bundling: { forceDockerBundling: false },
    });

    notifierFn.addEventSource(
      new lambdaEventSources.SqsEventSource(notificationQueue, {
        batchSize: 10,
      })
    );

    // --- Outputs ---
    new cdk.CfnOutput(this, "ApiUrl", { value: api.url });
    new cdk.CfnOutput(this, "TopicArn", { value: eventTopic.topicArn });
  }
}
