// Store policies live on the main Shopify store (alofind.co.ke), so there is one official copy.
import { notFound, redirect } from "next/navigation";
const POLICIES = new Set(["privacy-policy", "refund-policy", "terms-of-service", "shipping-policy", "contact-information"]);
export default async function Policy({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params; if (!POLICIES.has(handle)) notFound();
  redirect(`https://alofind.co.ke/policies/${handle}`);
}
