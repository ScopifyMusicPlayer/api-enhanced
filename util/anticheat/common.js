// Shared primitives for 易盾 checkToken (web r=1 and Android r=5).
//
// Both channels use the same bit-interleaved nonce layout and the same
// obfuscation; only the md5 salt and the JSON fields differ.
const crypto = require('crypto')

// a[82], a[277], a[41], a[143], a[84], a[117] in the web SDK / q.b() in the app.
const XOR_KEY = Buffer.from([31, 125, 0xf4, 60, 32, 0x30])

// bc() in watchman 2.7.5; t.a() in com.netease.mobsec.h.t.
const WEB_SALT_NONCE = 'dAWsBhCqtOaNLLJ25hBzWbqWXwiK99Wd'
const ANDROID_SALT_NONCE = '7pNRBg3m2HgFFIuxSjcxnlGvyRGAnrBY'
// p.a() signs r + d + b with a different salt than the nonce.
const ANDROID_SALT_SIGN = 'mvcgwOjB5yIpKyKGbqbmp7w3PBjknDGx'

const WEB_R_VERSION = 1
const ANDROID_R_VERSION = 5

// The original code narrows every arithmetic step to a signed byte.
const i8 = (value) => (value << 24) >> 24

function u64be(value) {
  const out = Buffer.alloc(8)
  let x = BigInt.asUintN(64, BigInt(value))
  for (let i = 7; i >= 0; i--) {
    out[i] = Number(x & 0xffn)
    x >>= 8n
  }
  return out
}

// even = t7u7 t6u6 t5u5 t4u4, odd = t3u3 t2u2 t1u1 t0u0.
function interleave(ts8, uuid8) {
  const out = Buffer.allocUnsafe(16)
  for (let k = 0; k < 8; k++) {
    const t = ts8[k]
    const x = uuid8[k]
    out[2 * k] =
      (((t >> 4) & 1) << 1) |
      (((t >> 5) & 1) << 3) |
      (((t >> 6) & 1) << 5) |
      (((t >> 7) & 1) << 7) |
      ((x >> 4) & 1) |
      (((x >> 5) & 1) << 2) |
      (((x >> 6) & 1) << 4) |
      (((x >> 7) & 1) << 6)
    out[2 * k + 1] =
      ((t & 1) << 1) |
      (((t >> 1) & 1) << 3) |
      (((t >> 2) & 1) << 5) |
      (((t >> 3) & 1) << 7) |
      (x & 1) |
      (((x >> 1) & 1) << 2) |
      (((x >> 2) & 1) << 4) |
      (((x >> 3) & 1) << 6)
  }
  return out
}

// bc(): md5(hex(payload) + salt)[0..8] + payload.
function webNonce(tsMs, uuid) {
  const payload = interleave(u64be(tsMs), uuid)
  const head = crypto
    .createHash('md5')
    .update(payload.toString('hex') + WEB_SALT_NONCE)
    .digest()
    .subarray(0, 8)
  return Buffer.concat([head, payload]).toString('base64')
}

// t.a(): md5(payload + salt)[0..8] + payload, hashing the raw payload here.
function androidNonce(tsMs, uuid) {
  const payload = interleave(u64be(tsMs), uuid)
  const head = crypto
    .createHash('md5')
    .update(Buffer.concat([payload, Buffer.from(ANDROID_SALT_NONCE)]))
    .digest()
    .subarray(0, 8)
  return Buffer.concat([head, payload]).toString('base64')
}

// p.a(r, d, b): md5(r + d + b + salt), base64.
function androidSign(dt, nonceB64, r = ANDROID_R_VERSION) {
  return crypto
    .createHash('md5')
    .update(Buffer.from(String(r) + dt + nonceB64 + ANDROID_SALT_SIGN))
    .digest()
    .toString('base64')
}

// La() / q.b(): hex(0 - (key ^ byte)).
function xorEncrypt(plain) {
  const out = Buffer.allocUnsafe(plain.length)
  for (let i = 0; i < plain.length; i++) {
    out[i] = (256 - ((XOR_KEY[i % XOR_KEY.length] ^ plain[i]) & 0xff)) & 0xff
  }
  return out.toString('hex')
}

function xorDecrypt(encoded) {
  const buf = Buffer.from(encoded, 'hex')
  const out = Buffer.allocUnsafe(buf.length)
  for (let i = 0; i < buf.length; i++) {
    out[i] = ((256 - buf[i]) & 0xff) ^ XOR_KEY[i % XOR_KEY.length]
  }
  return out.toString('utf8')
}

module.exports = {
  XOR_KEY,
  WEB_SALT_NONCE,
  ANDROID_SALT_NONCE,
  ANDROID_SALT_SIGN,
  WEB_R_VERSION,
  ANDROID_R_VERSION,
  i8,
  u64be,
  interleave,
  webNonce,
  androidNonce,
  androidSign,
  xorEncrypt,
  xorDecrypt,
}
