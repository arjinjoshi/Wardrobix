require("dotenv").config();
const key = process.env.KHALTI_SECRET_KEY;
if (!key) throw new Error("KHALTI_SECRET_KEY missing in server/.env");
const payload = {
  return_url: "http://localhost:5173",
  website_url: "http://localhost:5173",
  amount: 1000,
  purchase_order_id: "test",
  purchase_order_name: "test",
  customer_info: { name: "Test", email: "test@test.com" }
};

async function testEndpoint(url) {
  console.log(`\nTesting Endpoint: ${url}`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Authorization": `Key ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.text();
  console.log(`Status: ${res.status}`);
  console.log(`Response: ${data}`);
}

async function run() {
  await testEndpoint("https://khalti.com/api/v2/epayment/initiate/");
  await testEndpoint("https://dev.khalti.com/api/v2/epayment/initiate/");
}
run();
