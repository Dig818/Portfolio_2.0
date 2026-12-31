import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminClient } from "./client";

export async function sessionClient(write = false) {
  const jar = await cookies();
  return adminClient({
    getAll: () => jar.getAll(),
    setAll(updates) {
      if (write) for (const { name, value, options } of updates) jar.set(name, value, options);
    },
  });
}

export async function ownerState(client: Awaited<ReturnType<typeof sessionClient>>) {
  if (!client) return null;
  const { data } = await client.auth.getClaims();
  if (!data || data.claims.sub !== process.env.ADMIN_USER_ID) return null;
  const { data: { user } } = await client.auth.getUser();
  if (!user || user.id !== process.env.ADMIN_USER_ID) return null;
  const factors = user.factors ?? [];
  const verified = factors.filter(f => f.status === "verified");
  return {
    authorized: data.claims.aal === "aal2" && verified.length > 0,
    enrolled: verified.length > 0,
    factors,
  };
}

// Share verified reads only within one server render. Mutations always recheck.
const readOwner = cache(() => verifyOwner(false));
export function requireOwner(write = false) {
  return write ? verifyOwner(true) : readOwner();
}

async function verifyOwner(write:boolean) {
  const client = await sessionClient(write);
  const owner = await ownerState(client);
  if (!client || !owner) redirect("/admin/login?expired=1");
  if (!owner.authorized) redirect("/admin/login");
  return client;
}
