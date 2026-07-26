require("dotenv").config();
const axios = require("axios");
const { getQikinkHeaders } = require("./utils/qikinkConfig");

const QIKINK_ORDER_CREATE_URL = "https://sandbox.qikink.com/api/order/create";

async function testQikinkOrderWithNoPrints() {
    try {
        const headers = await getQikinkHeaders(); // Get auth headers

        const orderNumber = `TEST${Date.now().toString().slice(-6)}`; // Max 10 chars + 6 digits = 16 chars. Shorten prefix to fit 15.
        // Let's use "TNP" (Test No Print) + last 6 digits of timestamp
        // e.g., "TNP123456" which is 9 characters long.
        const shortTimestamp = Date.now().toString().slice(-6);
        const finalOrderNumber = `TNP${shortTimestamp}`;
        // Using a dummy SKU and price. In a real scenario, these would come from a Product.
        const sampleSku = "UOSsMRnHs-Bk-M"; 
        const samplePrice = "750"; 

        const lineItems = [
            {
                search_from_my_products: 0,
                quantity: 1,
                print_type_id: 1,
                price: samplePrice,
                sku: sampleSku,
                designs: [
                    {
                        design_code: `ORD_PROD12_fr`, // Simulating real format: ORD_Last6CharsOfProductId_fr
                        width_inches: "10",
                        height_inches: "12",
                        placement_sku: "fr", // Corresponds to 'front' placement
                        design_link: "https://example.com/test_front_design.png", // Placeholder URL
                        mockup_link: "https://example.com/test_front_mockup.jpg" // Placeholder URL
                    }
                    // No back design entry here as backPlacement is "none"
                ]
            }
        ];

        const payload = {
            order_number: orderNumber,
            qikink_shipping: "1",
            gateway: "Prepaid",
            total_order_value: samplePrice, // Total amount for this test order
            line_items: lineItems,
            shipping_address: {
                first_name: "Test",
                last_name: "User",
                address1: "123 Test Street",
                phone: "9876543210",
                email: "test@example.com",
                city: "Bengaluru",
                zip: "560001",
                province: "Karnataka",
                country_code: "IN"
            }
        };

        console.log("Sending test order with payload:", JSON.stringify(payload, null, 2));

        const qikinkResponse = await axios.post(
            QIKINK_ORDER_CREATE_URL,
            payload,
            { headers }
        );

        console.log("\n✅ Qikink Order Creation Success:");
        console.log(JSON.stringify(qikinkResponse.data, null, 2));
    } catch (error) {
        console.error("\n❌ Qikink Order Creation Failed:");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Headers:", error.response.headers);
            console.error("Data:", JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error("No response received:", error.request);
        } else {
            console.error("Error message:", error.message);
        }
        process.exit(1);
    }
}

testQikinkOrderWithNoPrints();
