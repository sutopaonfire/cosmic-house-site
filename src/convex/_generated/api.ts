/* eslint-disable */
  /**
   * Generated `api` utility.
   *
   * THIS CODE IS AUTOMATICALLY GENERATED.
   *
   * To regenerate, run `npx convex dev`.
   * @module
   */
  
import type { ApiFromModules, FilterApi, FunctionReference } from "convex/server";
import { anyApi } from "convex/server";
import type * as auth from "../auth.js";
import type * as auth_emailOtp from "../auth/emailOtp.js";
import type * as bookings from "../bookings.js";
import type * as crons from "../crons.js";
import type * as googleReviews from "../googleReviews.js";
import type * as horoscopes from "../horoscopes.js";
import type * as listing from "../listing.js";
import type * as users from "../users.js";

const fullApi: ApiFromModules<{
  "auth": typeof auth,
"auth/emailOtp": typeof auth_emailOtp,
"bookings": typeof bookings,
"crons": typeof crons,
"googleReviews": typeof googleReviews,
"horoscopes": typeof horoscopes,
"listing": typeof listing,
"users": typeof users,
}> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export const api: FilterApi<typeof fullApi, FunctionReference<any, "public">> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export const internal: FilterApi<typeof fullApi, FunctionReference<any, "internal">> = anyApi as any;
