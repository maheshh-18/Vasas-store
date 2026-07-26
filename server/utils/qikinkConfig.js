const axios = require("axios");
require("dotenv").config();

let cachedToken = null;
let cachedExpiry = 0;

const QIKINK_TOKEN_URL = "https://sandbox.qikink.com/api/token";

async function getQikinkToken() {
    const now = Date.now();

    if (cachedToken && cachedExpiry && now < cachedExpiry) {
        return cachedToken;
    }

    const clientId = process.env.QIKINK_API_ID;
    const clientSecret = process.env.QIKINK_API_TOKEN;

    if (!clientId || !clientSecret) {
        throw new Error("QIKINK_API_ID / QIKINK_API_TOKEN are not set");
    }

    const params = new URLSearchParams();
    params.append("ClientId", clientId);
    params.append("client_secret", clientSecret);

    const response = await axios.post(QIKINK_TOKEN_URL, params, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });

    const accessToken = response.data?.Accesstoken;
    const expiresIn = response.data?.expires_in || 3600; // seconds

    if (!accessToken) {
        throw new Error(`Qikink token missing Accesstoken. Response: ${JSON.stringify(response.data)}`);
    }

    cachedToken = accessToken;
    cachedExpiry = now + expiresIn * 1000 - 10 * 1000; // refresh 10s early

    return accessToken;
}

async function getQikinkHeaders() {
    return {
        ClientId: process.env.QIKINK_API_ID,
        Accesstoken: await getQikinkToken(),
    };
}

module.exports = {
    getQikinkToken,
    getQikinkHeaders,
};

