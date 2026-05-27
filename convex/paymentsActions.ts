"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";

// Generate VNPay payment URL
export const generateVNPayUrl = action({
  args: {
    paymentId: v.id("payments"),
    returnUrl: v.string(),
  },
  handler: async (ctx, args) => {
    // Get payment details
    const payment = await ctx.runQuery(api.payments.getPayment, {
      paymentId: args.paymentId,
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    console.log(`[generateVNPayUrl] 💰 Payment details:`, {
      paymentId: payment._id,
      amount: payment.amount,
      currency: payment.currency,
      bookingId: payment.bookingId,
    });

    // Get VNPay config from environment (in production, use Convex environment variables)
    const vnp_TmnCode = process.env.VNPAY_TMN_CODE || "YOUR_TMN_CODE";
    const vnp_HashSecret = process.env.VNPAY_HASH_SECRET || "YOUR_HASH_SECRET";
    const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

    // Generate transaction reference from payment ID
    const vnp_TxnRef = payment.externalTransactionId || `TXN_${Date.now()}_${payment._id}`;

    // VNPay requires amount in cents (multiply by 100)
    const vnp_Amount = Math.round(payment.amount * 100).toString();

    console.log(`[generateVNPayUrl] 🔢 Amount conversion:`, {
      originalAmount: payment.amount,
      vnp_Amount,
      currency: payment.currency,
    });

    // Prepare parameters
    const params = new URLSearchParams({
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode: vnp_TmnCode,
      vnp_Amount: vnp_Amount, // VNPay requires amount in cents
      vnp_CurrCode: payment.currency || "VND",
      vnp_TxnRef: vnp_TxnRef,
      vnp_OrderInfo: `Payment for booking ${payment.bookingId}`,
      vnp_OrderType: "other",
      vnp_Locale: "vn",
      vnp_ReturnUrl: args.returnUrl,
      vnp_IpAddr: "127.0.0.1", // In production, get real IP
      vnp_CreateDate: new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, ""),
    });

    // Sort parameters for hash generation
    const entries = Array.from(params.entries()) as [string, string][];
    const sortedParams = entries
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    // Generate secure hash
    const crypto = require("crypto");
    const hmac = crypto.createHmac("sha512", vnp_HashSecret);
    hmac.update(sortedParams);
    const secureHash = hmac.digest("hex");

    // Add hash to parameters
    params.append("vnp_SecureHash", secureHash);

    // Update payment with transaction reference
    await ctx.runMutation(api.payments.updatePaymentStatus, {
      paymentId: args.paymentId,
      status: "processing",
      externalTransactionId: vnp_TxnRef,
    });

    const paymentUrl = `${vnp_Url}?${params.toString()}`;
    
    console.log(`[generateVNPayUrl] ✅ VNPay URL generated:`, {
      transactionId: vnp_TxnRef,
      amount: payment.amount,
      vnp_Amount,
      urlLength: paymentUrl.length,
    });

    return {
      paymentUrl,
      transactionId: vnp_TxnRef,
    };
  },
});

// Verify VNPay callback (action for client-side verification)
export const verifyVNPayCallback = action({
  args: {
    vnp_ResponseCode: v.string(),
    vnp_TransactionStatus: v.string(),
    vnp_TxnRef: v.string(),
    vnp_Amount: v.string(),
    vnp_SecureHash: v.string(),
    vnp_OrderInfo: v.string(),
  },
  handler: async (ctx, args) => {
    // Process the webhook mutation to update payment status
    const result = await ctx.runMutation(api.payments.processVNPayWebhook, {
      vnp_ResponseCode: args.vnp_ResponseCode,
      vnp_TransactionStatus: args.vnp_TransactionStatus,
      vnp_TxnRef: args.vnp_TxnRef,
      vnp_Amount: args.vnp_Amount,
      vnp_SecureHash: args.vnp_SecureHash,
      vnp_OrderInfo: args.vnp_OrderInfo,
    });

    return result;
  },
});

