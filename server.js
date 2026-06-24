const express = require("express");
const crypto = require("crypto");
const mqtt = require("mqtt");

const app = express();

const MQTT_TOPIC = "vending/machine1";

const client = mqtt.connect("mqtts:bac52ee9268741faa10e325b47cbfb5f.s1.eu.hivemq.cloud:8883", {
    username:"dalusshaji",
    password:"Dalus@2002"
});

const WEBHOOK_SECRET = "iamdalus";

app.use(express.json());

app.post("/webhook", (req, res) => {

    const razorpaySignature =
        req.headers["x-razorpay-signature"];

    const body = JSON.stringify(req.body);

    const expectedSignature = crypto
        .createHmac("sha256", WEBHOOK_SECRET)
        .update(body)
        .digest("hex");

    if (expectedSignature !== razorpaySignature) {
        return res.status(400).send("Invalid Signature");
    }

    const event = req.body.event;

    if (event === "payment.captured") {

        const payment =
            req.body.payload.payment.entity;

        const amount = payment.amount;

        const payload = JSON.stringify({
            status: "paid",
            amount: amount,
            payment_id: payment.id
        });

        client.publish(MQTT_TOPIC, payload);

        console.log("Payment Received");
        console.log(payload);
    }

    res.status(200).send("OK");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});
