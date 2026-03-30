import axios from "axios";

const MOMO_BASE_URL = "https://sandbox.momodeveloper.mtn.com";

export async function requestToPay(params: {
  phone: string;
  amount: number;
  currency: string;
  externalId: string;
  payerMessage: string;
}) {
  // TODO: Implement MTN MoMo Collections - Request to Pay
  console.log("MoMo requestToPay stub called", params);
  return { status: "stub", ...params };
}

export async function disbursement(params: {
  phone: string;
  amount: number;
  currency: string;
  externalId: string;
  payeeNote: string;
}) {
  // TODO: Implement MTN MoMo Disbursements
  console.log("MoMo disbursement stub called", params);
  return { status: "stub", ...params };
}
