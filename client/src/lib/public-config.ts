const DEFAULT_APP_NAME = "CrimsonChat";
const DEFAULT_GITHUB_URL = "https://github.com/SaurabhPandey016";
const DEFAULT_LINKEDIN_URL = "https://www.linkedin.com/in/saurabhpandey-/";

export const APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME?.trim() || DEFAULT_APP_NAME;
export const DEMO_VIDEO_URL =
  process.env.NEXT_PUBLIC_DEMO_VIDEO_URL?.trim() || null;
export const GITHUB_URL =
  process.env.NEXT_PUBLIC_GITHUB_URL?.trim() || DEFAULT_GITHUB_URL;
export const LINKEDIN_URL =
  process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() || DEFAULT_LINKEDIN_URL;
