// The web app and the API are separate origins, so a browser loading a photo needs the
// API's own origin rather than the page's. Built from the incoming request.
export function photoUrl(request: Request, key: string | null): string | null {
  if (!key) return null
  return new URL(`/api/photos/${key}`, request.url).href
}
