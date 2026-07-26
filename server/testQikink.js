require("dotenv").config();
const axios = require("axios");

const url = "https://sandbox.qikink.com/api/token";

const params = new URLSearchParams();
params.append("ClientId", process.env.QIKINK_API_ID || "");
params.append("client_secret", process.env.QIKINK_API_TOKEN || "");

axios
    .post(url, params, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    })
    .then((res) => {
        const token = res.data?.Accesstoken;
        if (token) {
            console.log("✅ Qikink Auth Working! Accesstoken:", token);
        } else {
            console.log("✅ Qikink Auth Working! Response:", JSON.stringify(res.data, null, 2));
        }
    })
    .catch((err) => {
        const message = err.response?.data?.message || err.message || String(err);
        console.log("❌ Auth Failed:", message);
        if (err.response?.data) {
            console.log("Response:", JSON.stringify(err.response.data, null, 2));
        }
        process.exit(1);
    });
