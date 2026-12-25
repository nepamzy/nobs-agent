/**
 * Sends a file straight from the browser to Cloudinary. `signEndpoint` is the
 * route on this site that gives permission for it, and `folder` the place to
 * keep it, for the routes that let us choose. Answers with the address of the
 * file, or throws an Error with words the person can read.
 */
export async function uploadFile(file: File, signEndpoint: string, folder?: string): Promise<string> {
  const failed = "The file did not upload. Check your internet and try again.";
  const permission = await fetch(signEndpoint, { method: "POST", body: JSON.stringify({ folder }) }).catch(() => null);
  const signed = await permission?.json().catch(() => null);
  if (!permission?.ok || !signed) throw new Error(signed?.error ?? failed);

  const { signature, timestamp, apiKey, cloudName } = signed;
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("folder", signed.folder);

  const answer = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body: form,
  }).catch(() => null);
  const uploaded = await answer?.json().catch(() => null);
  if (!answer?.ok || !uploaded?.secure_url) {
    const tooBig = /too large/i.test(uploaded?.error?.message ?? "");
    throw new Error(tooBig ? "That file is too big. Send one under 10 MB." : failed);
  }
  return uploaded.secure_url;
}
