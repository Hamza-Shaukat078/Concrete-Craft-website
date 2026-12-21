/** Strip HTML tags and control characters, then limit length. React escapes
 *  output anyway; this keeps raw markup out of the database and emails. */
export function sanitizeText(input: string, maxLength = 500): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}
