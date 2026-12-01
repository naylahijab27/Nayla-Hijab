/**
 * lib/pushSender.ts
 * Kirim Web Push Notification ke subscriber menggunakan native Node crypto.
 * Tidak membutuhkan library eksternal (web-push, dll).
 */

import { webcrypto } from "crypto";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY!;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:naylahijab27@gmail.com";

export interface PushSubscription {
  endpoint: string;
  p256dh: string;
  auth_key: string;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  image?: string;
  notificationId?: string;
  requireInteraction?: boolean;
}

// ── VAPID JWT ────────────────────────────────────────────────
function base64urlDecode(str: string): Uint8Array {
  const pad = str.length % 4;
  const padded = pad ? str + "=".repeat(4 - pad) : str;
  const b64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

function base64urlEncode(buf: ArrayBuffer): string {
  return Buffer.from(buf).toString("base64url");
}

async function buildVapidJwt(endpoint: string): Promise<string> {
  const origin = new URL(endpoint).origin;
  const now = Math.floor(Date.now() / 1000);

  const header = { alg: "ES256", typ: "JWT" };
  const payload = {
    aud: origin,
    exp: now + 12 * 3600,
    sub: VAPID_SUBJECT,
  };

  const headerB64 = Buffer.from(JSON.stringify(header)).toString("base64url");
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signingInput = `${headerB64}.${payloadB64}`;

  // Import VAPID private key (PKCS8)
  const privKeyBytes = base64urlDecode(VAPID_PRIVATE_KEY);
  const cryptoKey = await webcrypto.subtle.importKey(
    "pkcs8",
    privKeyBytes,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );

  const signature = await webcrypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    cryptoKey,
    Buffer.from(signingInput)
  );

  return `${signingInput}.${base64urlEncode(signature)}`;
}

// ── Enkripsi pesan untuk Web Push (aes128gcm) ────────────────
async function encryptPayload(
  subscription: PushSubscription,
  payloadStr: string
): Promise<{ ciphertext: Buffer; salt: Buffer; serverPublicKey: Buffer }> {
  const { p256dh, auth_key } = subscription;

  // Decode keys dari subscriber
  const clientPublicKeyBytes = base64urlDecode(p256dh);
  const authBytes = base64urlDecode(auth_key);

  // Generate ephemeral server ECDH key pair
  const serverKeyPair = await webcrypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"]
  );

  const serverPublicKeyRaw = await webcrypto.subtle.exportKey(
    "raw",
    serverKeyPair.publicKey
  );

  // Import client public key
  const clientPublicKey = await webcrypto.subtle.importKey(
    "raw",
    clientPublicKeyBytes,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  // ECDH shared secret
  const sharedSecretBits = await webcrypto.subtle.deriveBits(
    { name: "ECDH", public: clientPublicKey },
    serverKeyPair.privateKey,
    256
  );

  // Salt (16 bytes random)
  const salt = webcrypto.getRandomValues(new Uint8Array(16));

  // PRK via HKDF-like (pseudo_random_key = HMAC-SHA256(auth, sharedSecret))
  const authKey = await webcrypto.subtle.importKey(
    "raw",
    authBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const prk = await webcrypto.subtle.sign(
    "HMAC",
    authKey,
    new Uint8Array([
      ...Buffer.from("WebPush: info\0"),
      ...clientPublicKeyBytes,
      ...new Uint8Array(serverPublicKeyRaw),
    ])
  );

  // IKM = HMAC-SHA256(salt, prk)
  const saltKey = await webcrypto.subtle.importKey(
    "raw",
    salt,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const ikm = await webcrypto.subtle.sign("HMAC", saltKey, prk);

  // Content encryption key (CEK) + nonce
  const ikmKey = await webcrypto.subtle.importKey(
    "raw",
    ikm,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const cekInfo = Buffer.from("Content-Encoding: aes128gcm\0");
  const cekFull = await webcrypto.subtle.sign(
    "HMAC",
    ikmKey,
    new Uint8Array([...cekInfo, 1])
  );
  const cek = new Uint8Array(cekFull).slice(0, 16);

  const nonceInfo = Buffer.from("Content-Encoding: nonce\0");
  const nonceFull = await webcrypto.subtle.sign(
    "HMAC",
    ikmKey,
    new Uint8Array([...nonceInfo, 1])
  );
  const nonce = new Uint8Array(nonceFull).slice(0, 12);

  // Import CEK for AES-GCM
  const aesKey = await webcrypto.subtle.importKey(
    "raw",
    cek,
    { name: "AES-GCM" },
    false,
    ["encrypt"]
  );

  // Payload dengan padding (record size 4096)
  const plaintext = Buffer.from(payloadStr, "utf8");
  const rs = 4096;
  const paddedLen = rs - 16 - 1;
  if (plaintext.length > paddedLen) throw new Error("Payload terlalu besar");
  const record = new Uint8Array(plaintext.length + 1);
  record.set(plaintext);
  record[plaintext.length] = 2; // padding delimiter

  const encrypted = await webcrypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce },
    aesKey,
    record
  );

  // Build aes128gcm content (salt 16B + rs 4B + keyid_len 1B + serverPubKey 65B + ciphertext)
  const serverPubKeyBuf = new Uint8Array(serverPublicKeyRaw);
  const rsBuf = new Uint8Array(4);
  new DataView(rsBuf.buffer).setUint32(0, rs, false);

  const output = new Uint8Array(
    16 + 4 + 1 + serverPubKeyBuf.length + encrypted.byteLength
  );
  let offset = 0;
  output.set(salt, offset); offset += 16;
  output.set(rsBuf, offset); offset += 4;
  output[offset] = serverPubKeyBuf.length; offset += 1;
  output.set(serverPubKeyBuf, offset); offset += serverPubKeyBuf.length;
  output.set(new Uint8Array(encrypted), offset);

  return {
    ciphertext: Buffer.from(output),
    salt: Buffer.from(salt),
    serverPublicKey: Buffer.from(serverPublicKeyRaw),
  };
}

// ── Main: kirim push ke satu subscriber ─────────────────────
export async function sendPushNotification(
  subscription: PushSubscription,
  payload: PushPayload
): Promise<{ ok: boolean; status?: number; error?: string }> {
  try {
    const payloadStr = JSON.stringify(payload);
    const { ciphertext } = await encryptPayload(subscription, payloadStr);
    const jwt = await buildVapidJwt(subscription.endpoint);

    const pubKeyBytes = base64urlDecode(VAPID_PUBLIC_KEY);
    const vapidAuth = `vapid t=${jwt},k=${Buffer.from(pubKeyBytes).toString("base64url")}`;

    const res = await fetch(subscription.endpoint, {
      method: "POST",
      headers: {
        "Authorization": vapidAuth,
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "aes128gcm",
        "TTL": "86400",
      },
      body: new Uint8Array(ciphertext),
    });

    if (res.status === 410 || res.status === 404) {
      return { ok: false, status: res.status, error: "subscription_expired" };
    }

    return { ok: res.ok, status: res.status };
  } catch (err) {
    console.error("sendPushNotification error:", err);
    return { ok: false, error: String(err) };
  }
}
