// Login for the online version: one shared password, set as APP_PASSWORD.
// A signed cookie remembers the login, so nothing has to be stored on the server.
const crypto = require("crypto");

const COOKIE = "mock_dsa_login";
const DAYS = 30;
const MIN_LENGTH = 12;
const MAX_FAILURES = 30; // per minute, for all visitors together

function createLogin(password) {
  if (!password || password.length < MIN_LENGTH) {
    throw new Error(`Set the environment variable APP_PASSWORD to a password with at least ${MIN_LENGTH} characters.`);
  }
  // The key depends on the password, so changing the password ends every login.
  const key = crypto.scryptSync(password, "mock-dsa-round login", 32);
  const mac = (text) => crypto.createHmac("sha256", key).update(text).digest();
  const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
  const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;
  const secret = mac(`password:${password}`);
  let failures = [];

  return {
    // True if the request carries a valid cookie.
    isLoggedIn(req) {
      const found = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
      const [expires, signature] = found ? found.slice(COOKIE.length + 1).split(".") : [];
      return Boolean(signature) && Number(expires) > Date.now() && same(Buffer.from(signature, "base64url"), mac(`login:${expires}`));
    },

    // Returns {status, error} or {status, cookie}.
    attempt(input) {
      const now = Date.now();
      failures = failures.filter((t) => now - t < 60000);
      if (failures.length >= MAX_FAILURES) return { status: 429, error: "Too many wrong passwords. Wait a minute and try again." };
      if (typeof input !== "string" || !same(mac(`password:${input}`), secret)) {
        failures.push(now);
        return { status: 401, error: "This password is not correct." };
      }
      const expires = now + DAYS * 86400000;
      return { status: 200, cookie: cookie(`${expires}.${mac(`login:${expires}`).toString("base64url")}`, DAYS * 86400) };
    },

    logoutCookie: cookie("", 0),
  };
}

module.exports = { createLogin };
