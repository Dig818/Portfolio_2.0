import { cookies } from "next/headers";
import { cache } from "react";
import { resolveTheme, themeCookieName } from "./themes";

export const getRequestTheme = cache(async () =>
  resolveTheme((await cookies()).get(themeCookieName)?.value),
);
