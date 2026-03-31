"use server";

import { auth } from "@clutch/auth";
import {
  db,
  eq,
  desc,
  mechanicProfiles,
  mechanicSubscriptions,
  users,
} from "@clutch/db";
import { stkPush } from "@clutch/payments";
import { requestToPay } from "@clutch/payments";
import { redirect } from "next/navigation";

async function requireMechanic() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "mechanic") {
    redirect("/login");
  }
  return session.user;
}

export async function getSubscriptionInfo() {
  const sessionUser = await requireMechanic();

  const [row] = await db
    .select({
      // mechanic profile columns
      id: mechanicProfiles.id,
      userId: mechanicProfiles.userId,
      mechanicType: mechanicProfiles.mechanicType,
      businessName: mechanicProfiles.businessName,
      businessAddress: mechanicProfiles.businessAddress,
      isOnline: mechanicProfiles.isOnline,
      lastLat: mechanicProfiles.lastLat,
      lastLng: mechanicProfiles.lastLng,
      locationUpdatedAt: mechanicProfiles.locationUpdatedAt,
      verificationStatus: mechanicProfiles.verificationStatus,
      idDocumentUrl: mechanicProfiles.idDocumentUrl,
      specializations: mechanicProfiles.specializations,
      carBrands: mechanicProfiles.carBrands,
      ratingAvg: mechanicProfiles.ratingAvg,
      totalJobs: mechanicProfiles.totalJobs,
      walletBalance: mechanicProfiles.walletBalance,
      subscriptionStatus: mechanicProfiles.subscriptionStatus,
      subscriptionExpiresAt: mechanicProfiles.subscriptionExpiresAt,
      profileCreatedAt: mechanicProfiles.createdAt,
      // user phone
      userPhone: users.phone,
    })
    .from(mechanicProfiles)
    .innerJoin(users, eq(users.id, mechanicProfiles.userId))
    .where(eq(mechanicProfiles.userId, sessionUser.id))
    .limit(1);

  if (!row) {
    return { profile: null, history: [], user: null };
  }

  const { userPhone, profileCreatedAt, ...profileFields } = row;
  const profile = { ...profileFields, createdAt: profileCreatedAt };
  const user = { phone: userPhone };

  const history = await db
    .select()
    .from(mechanicSubscriptions)
    .where(eq(mechanicSubscriptions.mechanicProfileId, profile.id))
    .orderBy(desc(mechanicSubscriptions.createdAt))
    .limit(20);

  return { profile, history, user };
}

export type SubscribeState = {
  error?: string;
  success?: boolean;
};

export async function subscribe(
  _prev: SubscribeState,
  formData: FormData
): Promise<SubscribeState> {
  const sessionUser = await requireMechanic();

  const paymentMethod = formData.get("paymentMethod") as string;
  const phone = formData.get("phone") as string;

  if (!paymentMethod || !["mpesa", "momo"].includes(paymentMethod)) {
    return { error: "Please select a valid payment method." };
  }

  if (!phone || phone.trim().length < 8) {
    return { error: "Please enter a valid phone number." };
  }

  const [profile] = await db
    .select()
    .from(mechanicProfiles)
    .where(eq(mechanicProfiles.userId, sessionUser.id))
    .limit(1);

  if (!profile) {
    return { error: "Mechanic profile not found." };
  }

  const amount = 200; // $2.00 in cents, or 200 in smallest currency unit
  const reference = `SUB-${profile.id}-${Date.now()}`;

  try {
    if (paymentMethod === "mpesa") {
      await stkPush({
        phone: phone.trim(),
        amount,
        accountRef: reference,
        description: "Clutch Mechanic Monthly Subscription",
      });
    } else {
      await requestToPay({
        phone: phone.trim(),
        amount,
        currency: "USD",
        externalId: reference,
        payerMessage: "Clutch Mechanic Monthly Subscription",
      });
    }
  } catch {
    return { error: "Payment initiation failed. Please try again." };
  }

  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + 30);

  // Create subscription record
  await db.insert(mechanicSubscriptions).values({
    mechanicProfileId: profile.id,
    amount,
    currency: "USD",
    paymentMethod: paymentMethod as "mpesa" | "momo",
    paymentReference: reference,
    startsAt: now,
    expiresAt,
  });

  // Update mechanic profile
  await db
    .update(mechanicProfiles)
    .set({
      subscriptionStatus: "active",
      subscriptionExpiresAt: expiresAt,
    })
    .where(eq(mechanicProfiles.id, profile.id));

  return { success: true };
}
