const isProd = process.env.NODE_ENV === "production";

export const APP_URLS = {
  driver: isProd
    ? "https://driver.clutch.africa"
    : `http://localhost:3000`,
  mechanic: isProd
    ? "https://mechanic.clutch.africa"
    : `http://localhost:3001`,
  fleet: isProd
    ? "https://fleet.clutch.africa"
    : `http://localhost:3002`,
} as const;

export const SIGNUP_URLS = {
  driver: `${APP_URLS.driver}/signup`,
  mechanic: `${APP_URLS.mechanic}/signup`,
  fleet: `${APP_URLS.fleet}/signup`,
} as const;
