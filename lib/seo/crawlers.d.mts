export const AI_CRAWLERS: string[];
export const BLOCKED_CRAWLERS: string[];
export const PRIVATE_PATHS: string[];
export const PUBLIC_API_PATHS: string[];
export function blockedCrawler(request: Request): string | null;
export function robotsTxt(site: string): string;
