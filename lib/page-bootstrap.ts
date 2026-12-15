/** Account, reading, rankings, scholarships and SEO guide routes load their own
 * data directly and render without the root-layout discovery cards.
 * This is a loading hint, never an authentication or authorization decision.
 */
export function defersPublicCatalogue(pathname: string): boolean {
  return (
    /^\/(?:auth|staff|admin|dashboard|articles|rankings|scholarships|guides|uz|ru|university)(?:\/|$)/.test(pathname) ||
    ["/dashboard", "/profile", "/saved"].includes(pathname)
  );
}
