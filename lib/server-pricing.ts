// Binds the pricing rules to the real catalogue and delivery fee. Server-only.
import { catalogue } from "./catalogue";
import { site } from "@/data/site";
import { makePricer } from "./pricing";
export const pricer = makePricer(catalogue, site.deliveryFee);
