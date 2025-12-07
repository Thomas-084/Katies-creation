import React from "react";
import axios from "axios";

const RazorpayButton = () => {

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePay = async () => {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      alert("Razorpay SDK failed to load. Check your internet connection.");
      return;
    }

    try {
      // 1. Create order from backend
      const orderResponse = await axios.post("http://localhost:5000/create-order", {
        amount: 200, // Test with ₹200
      });

      const order = orderResponse.data;
      console.log("Order Created:", order);

      // 2. Razorpay options
      const options = {
        key: "rzp_test_RoiUStH1u6dFTd", // Enter your Razorpay Key ID here
        amount: order.amount,
        currency: order.currency,
        name: "Test Store",
        description: "Test Payment",
        order_id: order.id,

        handler: async function (response) {
          console.log("Payment Success:", response);

          // 3. Verify payment by sending to backend
          const verifyResponse = await axios.post(
            "http://localhost:5000/verify-payment",
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,

              // Optional metadata
              email: "test1101@example.com",
              contact: "9876543210",
              method: "NA",
              amount: order.amount,
            }
          );

          if (verifyResponse.data.success) {
            alert("🎉 Payment Verified Successfully!");
          } else {
            alert("❌ Payment verification failed");
          }
        },

        prefill: {
          name: "Test User",
          email: "test@example.com",
          contact: "9876543210",
        },

        theme: {
          color: "#3399cc",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error("Payment Error:", error);
      alert("Failed to initiate payment.");
    }
  };

  return (
    <button
      onClick={handlePay}
      style={{
        padding: "12px 20px",
        background: "#3399cc",
        color: "white",
        fontSize: "18px",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer"
      }}
    >
      Pay ₹200 with Razorpay
    </button>
  );
};

export default RazorpayButton;