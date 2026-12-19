// 易盾 Web SDK /v3/d body cipher (kb) and the 627-byte fingerprint payload.
//
// Ported from api-rs crates/ncm-flows/src/webr1_cipher.rs and webr1_payload.rs.
// The cipher is byte-oriented and deliberately mirrors the SDK's int8 math.
const crypto = require('crypto')
const { i8 } = require('./common')
const TEMPLATE = require('./webr1-template')

// Custom base64 alphabets and padding used by kb().
const RB = 'NiYht0P.fcLyE8RH2dZXj1GCMFpWqvlAQT/4sw7amebBk6nUxKIJr5zuOV+SogD9'
const PAD = '3'
const SALT = '77c41e1486ec4773a35957f68abc7e33'

const YC = [
  67, -110, -31, 34, 71, -86, 80, 113, -67, 59, -4, 105, 126, 122, -121, 30, 83,
  51, 7, -128, 13, -71, 74, 9, 5, -126, 76, -90, 29, 95, 62, -30, -29, -23,
  -125, -122, 86, -6, -25, 117, -34, -20, 19, -117, 2, 53, -19, 60, 124, 43, 24,
  41, -70, -109, -54, -87, -2, -14, -48, -57, -97, -124, 88, 15, -22, 97, 18,
  -27, 107, -10, 40, -17, -100, 120, 11, 94, -116, -93, 110, -98, -123, 72, -89,
  -35, 70, 54, 77, 16, 108, 46, 39, -46, 27, -43, 21, -60, 103, 102, -1, 78, 66,
  31, 6, -38, -115, 92, -21, 35, 119, 52, 85, 32, -41, -81, -83, -120, -77, 79,
  -118, 47, -107, 109, 14, 100, -36, -94, 116, 63, 12, 90, 58, 45, 104, 10, -5,
  -111, -24, -28, -44, -9, 33, -37, -106, 61, 22, -82, -11, -55, -114, -108,
  -39, -26, 56, -112, 57, -69, 23, 99, -32, 98, -113, -56, 49, -33, -13, -51,
  -73, -76, 112, -78, 111, -52, -66, -80, 81, -79, -58, 4, 1, -68, -101, 121,
  -65, -47, -84, -103, -75, 38, -104, 37, -91, 73, -105, 55, 69, -18, 28, 125,
  -96, -74, -40, 64, 123, 87, -53, -42, 65, -102, 44, 101, 3, -8, -64, 8, -7,
  17, 50, -119, 91, -92, 96, -95, 0, 106, 26, 68, -88, -62, 84, -127, 127, -45,
  -16, -50, -61, 25, 118, 42, 115, 93, 82, -99, 75, 20, -59, -3, 36, -63, 89,
  -12, 48, -49, -85, -72, 114, -15,
]

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36'
const UA_SUFFIX = UA.replace(/^Mozilla\//, '')

function crc32(data) {
  let c = 0xffffffff
  for (let i = 0; i < data.length; i++) {
    c = (c >>> 8) ^ CRC_TABLE[(c ^ (data[i] & 0xff)) & 0xff]
  }
  return (c ^ 0xffffffff) >>> 0
}

function g(value) {
  return i8(value)
}

function ub(a, b) {
  return i8(a + b)
}

function vb(a, b) {
  return i8(a ^ b)
}

// Zc: XOR with a decrementing key.
function zc(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = vb(x, b)
    b = i8(b - 1)
    return r
  })
}

// Zb: add with an incrementing key.
function zb(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = ub(x, b)
    b = i8(b + 1)
    return r
  })
}

// $c: add with a decrementing key.
function dc(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = ub(x, b)
    b = i8(b - 1)
    return r
  })
}

function ad(arr) {
  const a = zc(arr, 91)
  const b = dc(a, -127)
  const c = zb(b, 108)
  return zb(c, -51)
}

// Repeat/truncate to 64 bytes; an empty input becomes ten zero bytes.
function ib(arr) {
  if (!arr.length) return new Array(10).fill(0)
  if (arr.length >= 64) return arr.slice(0, 64)
  const out = new Array(64)
  for (let i = 0; i < 64; i++) out[i] = arr[i % arr.length]
  return out
}

function fb(a, b) {
  if (a.length !== b.length) return []
  return a.map((x, i) => vb(x, b[i]))
}

function yb(arr) {
  return arr.map((x) => YC[x & 0xff])
}

function hex8(value) {
  return (value >>> 0).toString(16).padStart(8, '0')
}

function u32be(value) {
  const out = Buffer.alloc(4)
  out.writeUInt32BE(value >>> 0)
  return Array.from(out, (b) => i8(b))
}

function readU32be(arr, offset) {
  return (
    (((arr[offset] & 0xff) << 24) |
      ((arr[offset + 1] & 0xff) << 16) |
      ((arr[offset + 2] & 0xff) << 8) |
      (arr[offset + 3] & 0xff)) >>>
    0
  )
}

// URL-decode into i8 bytes. The salt is plain ASCII, but the SDK's own
// decoder also accepts %XX escapes.
function aa(s) {
  const bytes = Buffer.from(s, 'latin1')
  const out = []
  let i = 0
  while (i < bytes.length) {
    if (bytes[i] === 0x25 && i + 2 < bytes.length) {
      const h =
        bytes[i + 1] >= 0x30 && bytes[i + 1] <= 0x39
          ? bytes[i + 1] - 0x30
          : (bytes[i + 1] | 0x20) - 0x61 + 10
      const l =
        bytes[i + 2] >= 0x30 && bytes[i + 2] <= 0x39
          ? bytes[i + 2] - 0x30
          : (bytes[i + 2] | 0x20) - 0x61 + 10
      out.push(i8((h * 16 + l) & 0xff))
      i += 3
    } else {
      out.push(i8(bytes[i]))
      i += 1
    }
  }
  return out
}

function sb(bytes, alphabet) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const chunk = bytes.slice(i, i + 3)
    const b0 = chunk[0] & 0xff
    const b1 = chunk.length > 1 ? chunk[1] & 0xff : 0
    const b2 = chunk.length > 2 ? chunk[2] & 0xff : 0
    out += alphabet[(b0 >> 2) & 63]
    out += alphabet[((b0 << 4) & 48) | ((b1 >> 4) & 15)]
    out += chunk.length > 1 ? alphabet[((b1 << 2) & 60) | ((b2 >> 6) & 3)] : PAD
    out += chunk.length > 2 ? alphabet[b2 & 63] : PAD
  }
  return out
}

function encryptBody(payload, rand4) {
  const crc = crc32(payload)
  const d = payload.slice()
  for (const byte of Buffer.from(hex8(crc), 'ascii')) d.push(i8(byte))

  let c = ib(aa(SALT))
  c = fb(c, ib(rand4))
  let e = ib(c)

  const p = d.length
  const pad = p % 64 <= 60 ? 64 - (p % 64) - 4 : 128 - (p % 64) - 4
  const dd = d.slice()
  for (let i = 0; i < pad; i++) dd.push(0)
  dd.push(...u32be(p))

  const out = rand4.slice()
  for (let offset = 0; offset < dd.length; offset += 64) {
    const block = dd.slice(offset, offset + 64)
    let m = ad(block)
    m = fb(m, c)
    const h = m.map((x, q) => i8(x + e[q % e.length]))
    m = fb(h, e)
    e = yb(m)
    e = yb(e)
    out.push(...e)
  }

  return sb(out, RB)
}

// ---------------------------------------------------------------------------
// Reverse direction, used by tests and debugging tools.
// ---------------------------------------------------------------------------

function zcInv(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = vb(x, b)
    b = i8(b - 1)
    return r
  })
}

function zbInv(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = i8(x - b)
    b = i8(b + 1)
    return r
  })
}

function dcInv(arr, k) {
  let b = g(k)
  return arr.map((x) => {
    const r = i8(x - b)
    b = i8(b - 1)
    return r
  })
}

function adInv(arr) {
  const a = zbInv(arr, -51)
  const b = zbInv(a, 108)
  const c = dcInv(b, -127)
  return zcInv(c, 91)
}

function ybInv(arr) {
  const inv = new Array(256)
  for (let i = 0; i < YC.length; i++) inv[YC[i] & 0xff] = i8(i)
  return arr.map((x) => inv[x & 0xff])
}

function sbDecode(s, alphabet) {
  const vals = Array.from(s, (c) => {
    const pos = alphabet.indexOf(c)
    return pos >= 0 ? pos : null
  })
  const out = []
  for (let i = 0; i < vals.length; i += 4) {
    const group = vals.slice(i, i + 4)
    const v0 = group[0] ?? 0
    const v1 = group[1] ?? 0
    out.push(i8(((v0 << 2) | (v1 >> 4)) & 0xff))
    if (group.length > 2 && group[2] !== null) {
      const v2 = group[2]
      out.push(i8((((v1 & 15) << 4) | (v2 >> 2)) & 0xff))
      if (group.length > 3 && group[3] !== null) {
        const v3 = group[3]
        out.push(i8((((v2 & 3) << 6) | v3) & 0xff))
      }
    }
  }
  return out
}

function decryptBody(encoded) {
  const raw = sbDecode(encoded, RB)
  if (raw.length < 68 || (raw.length - 4) % 64 !== 0) {
    throw new Error(`bad length ${raw.length}`)
  }
  const rand4 = raw.slice(0, 4)
  let c = ib(aa(SALT))
  c = fb(c, ib(rand4))
  let e = ib(c)

  const plain = []
  for (let offset = 4; offset < raw.length; offset += 64) {
    const block = raw.slice(offset, offset + 64)
    const m = ybInv(ybInv(block))
    const h = fb(m, e)
    const m2 = h.map((x, q) => i8(x - e[q % e.length]))
    const m3 = fb(m2, c)
    plain.push(...adInv(m3))
    e = block
  }

  const p = plain.length
  if (p < 4) throw new Error('short')
  const len = readU32be(plain, p - 4)
  if (len < 8 || len > p - 4) {
    throw new Error(`bad plain len ${len} (max ${p - 4})`)
  }
  const dataLen = len - 8
  const expected = hex8(crc32(plain.slice(0, dataLen)))
  const embedded = Buffer.from(plain.slice(dataLen, len)).toString('ascii')
  if (embedded !== expected) {
    throw new Error(`crc mismatch: ${embedded} vs ${expected}`)
  }
  return plain.slice(0, dataLen)
}

// ---------------------------------------------------------------------------
// Fingerprint payload.
// ---------------------------------------------------------------------------

function freshPayload() {
  const bytes = TEMPLATE.map((value) => value & 0xff)
  const fields = []
  let i = 0
  while (i + 4 <= bytes.length) {
    const tag = bytes[i]
    const id = bytes[i + 1]
    const len = (bytes[i + 2] << 8) | bytes[i + 3]
    fields.push([tag, id, bytes.slice(i + 4, i + 4 + len)])
    i += 4 + len
  }
  if (i !== bytes.length) throw new Error('template TLV trailing bytes')

  const now = Math.floor(Date.now() / 1000) >>> 0
  const rnd = crypto.randomBytes(16).toString('hex')
  const out = []
  for (let [tag, id, value] of fields) {
    if (tag === 0) {
      if (id === 0x05 && value.length === 4) value = u32be(now)
      else if (id === 0x04 && value.length === 32) {
        value = Array.from(Buffer.from(rnd, 'ascii'), (b) => b & 0xff)
      } else if (id === 0xc8) {
        value = Array.from(Buffer.from(UA, 'ascii'), (b) => b & 0xff)
      } else if (id === 0xe9) {
        value = Array.from(Buffer.from(UA_SUFFIX, 'ascii'), (b) => b & 0xff)
      } else if (id === 0xd5) {
        value = Array.from(Buffer.from('Win32', 'ascii'), (b) => b & 0xff)
      }
    }
    out.push(tag, id, (value.length >> 8) & 0xff, value.length & 0xff)
    for (const b of value) out.push(b & 0xff)
  }
  if (out.length !== 627) {
    throw new Error(`v3/d payload must stay 627 bytes, got ${out.length}`)
  }
  return Buffer.from(out)
}

function urlencode(s) {
  let out = ''
  for (const byte of Buffer.from(s, 'ascii')) {
    if (
      (byte >= 0x30 && byte <= 0x39) ||
      (byte >= 0x41 && byte <= 0x5a) ||
      (byte >= 0x61 && byte <= 0x7a) ||
      byte === 0x2d ||
      byte === 0x5f ||
      byte === 0x2e ||
      byte === 0x7e
    ) {
      out += String.fromCharCode(byte)
    } else {
      out += '%' + byte.toString(16).toUpperCase().padStart(2, '0')
    }
  }
  return out
}

module.exports = {
  UA,
  UA_SUFFIX,
  crc32,
  encryptBody,
  decryptBody,
  freshPayload,
  urlencode,
}
