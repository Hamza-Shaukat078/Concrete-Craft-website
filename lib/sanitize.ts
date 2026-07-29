/** Strip HTML tags and limit length. React escapes output anyway, but this
 *  prevents raw tags from ever reaching the database. */
export function sanitizeText(input: string, maxLength = 500): string {
  return input.replace(/<[^>]*>/g, "").trim().slice(0, maxLength);
}
