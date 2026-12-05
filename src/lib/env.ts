export function apiBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_URL;
  if (!value) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }
  if (value.endsWith("/")) {
    return value.slice(0, -1);
  }
  return value;
}
