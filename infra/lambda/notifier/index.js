exports.handler = async (event) => {
  for (const record of event.Records) {
    const message = JSON.parse(record.body);
    const payload = JSON.parse(message.Message);
    console.log("Notification received:", JSON.stringify(payload));
  }

  return { statusCode: 200 };
};
