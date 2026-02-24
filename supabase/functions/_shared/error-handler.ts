/**
 * Sanitizes errors before sending to clients.
 * Detailed errors are logged server-side only.
 */
export function sanitizeError(
  error: unknown,
  context: string,
): { message: string; status: number } {
  console.error(`[${context}] Error:`, error);

  if (error instanceof Error) {
    const msg = error.message;

    if (msg === "Unauthorized" || msg.includes("not authenticated")) {
      return { message: "Authentication required", status: 401 };
    }
    if (msg.includes("not found") || msg.includes("does not exist")) {
      return { message: "Resource not found", status: 404 };
    }
    if (msg.includes("rate limit") || msg.includes("429")) {
      return { message: "Rate limit exceeded. Please try again later.", status: 429 };
    }
    if (msg.includes("violates")) {
      return { message: "Invalid data provided", status: 400 };
    }
    if (msg.includes("Missing") || msg.includes("required") || msg.includes("Invalid")) {
      return { message: msg, status: 400 };
    }
  }

  return { message: "An unexpected error occurred. Please try again.", status: 500 };
}

export function errorResponse(
  message: string,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify({ error: message }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });
}
