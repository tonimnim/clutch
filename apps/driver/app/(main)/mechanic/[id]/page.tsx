import { redirect, notFound } from "next/navigation";
import { auth } from "@clutch/auth";
import { getMechanicDetail, getDriverVehiclesForRequest } from "./actions";
import MechanicDetailClient from "./mechanic-detail-client";

export default async function MechanicDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const { id } = await params;

  const [mechanicResult, vehiclesResult] = await Promise.all([
    getMechanicDetail(id),
    getDriverVehiclesForRequest(),
  ]);

  if (mechanicResult.error || !mechanicResult.mechanic) {
    notFound();
  }

  return (
    <MechanicDetailClient
      mechanic={mechanicResult.mechanic}
      vehicles={vehiclesResult.vehicles}
    />
  );
}
