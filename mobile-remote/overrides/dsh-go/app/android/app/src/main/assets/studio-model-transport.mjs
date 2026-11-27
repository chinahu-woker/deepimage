// The Android engine is Node in a guest. Android's HTTP policy does not
// constrain its fetch client, so enforce the model policy before loading DSH.
const fetchModel = globalThis.fetch.bind(globalThis);
const debug = process.env.DSH_STUDIO_TRANSPORT_DEBUG === "1";
const modelPaths = ["/chat/completions", "/responses", "/messages"];

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!modelPaths.some((path) => url.pathname.endsWith(path))) {
    return fetchModel(input, init);
  }

  const loopback = url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  if (url.username || url.password || (url.protocol !== "https:" && !(debug && loopback && url.protocol === "http:"))) {
    throw new TypeError("The Studio model endpoint requires HTTPS.");
  }

  // A 307/308 can resend the whole prompt to an untrusted endpoint, even
  // when the SDK no longer carries an Authorization header.
  return fetchModel(input, { ...init, redirect: "error" });
};
