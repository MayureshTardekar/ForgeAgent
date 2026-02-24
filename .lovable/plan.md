

# Fix: Document Upload "Failed" — PDF Processing Crash

## Problem
Uploading "Owners_Manual.pdf" fails with **"Maximum call stack size exceeded"**. 

The root cause is on line 93-95 of `supabase/functions/process-document/index.ts`:
```ts
const base64Pdf = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
```
The spread operator (`...`) puts every byte of the PDF onto the JavaScript call stack. For any file larger than ~100KB, this exceeds the stack limit and crashes.

## Fix
Replace the single spread-based conversion with a **chunked base64 encoder** that processes the bytes in small batches (e.g., 8192 bytes at a time), avoiding any stack overflow.

**File:** `supabase/functions/process-document/index.ts`

Replace lines 92-95 with:
```ts
const arrayBuffer = await fileData.arrayBuffer();
const bytes = new Uint8Array(arrayBuffer);
let binary = "";
for (let i = 0; i < bytes.length; i += 8192) {
  binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
}
const base64Pdf = btoa(binary);
```

This processes the PDF in 8KB chunks — small enough to never blow the stack, but efficient enough to handle large files quickly.

## After the fix
The edge function will be redeployed. You can then re-upload "Owners_Manual.pdf" and it should process successfully (status should go from "pending" to "processing" to "ready").

