// Android channel (r=5, a.k.a. v4): register a `dt` once, then sign locally.
const crypto = require('crypto')
const { APP_CONF } = require('../config.json')
const {
  androidNonce,
  androidSign,
  xorEncrypt,
  xorDecrypt,
  ANDROID_R_VERSION,
} = require('./common')
const { postForm } = require('./http')

const DT_TTL_MS = 20 * 3600 * 1000
const REGISTER_PATH = '/v2/m/d'

// Real 易盾 RSA-1024 public key (PKCS#1 RSAPublicKey), from the 9.6.22 app.
const RSA_DER_B64 =
  'MIGJAoGBALS9WZIVxbYuTv0Z7PU4D3s8Fv6AXi/MbKiNOCeAX36pEMYImFp4AZI0Ix3WSdiabr8NbwmAtM9FVLt1my8c59vjB1Ct7KVia9AkkeEgcIA6fKx09aWAU6sgJTOl4W/fgv0uJmmZkqJd7pG4355K7XEgrbOu/C0l+Vb8AB91P/6zAgMBAAE='

// 66 static report fields. Dynamic fields (I/d/4/5/6/7/8) are rewritten by
// buildReport(); the server does not check the I/d relationship.
const TEMPLATE = {
  0: '200',
  1: 'A4.4.7.16',
  10: '',
  2: '',
  3: '',
  9: 'YD00000558929251',
  A: 1796568879,
  ABS: '',
  B: 36,
  BD: 'missi-user 16 BP2A.250605.031.A3 OS3.0.308.0.WNNCNXM release-keys',
  BF: 'Redmi/rothko/rothko:16/BP2A.250605.031.A3/OS3.0.308.0.WNNCNXM:user/release-keys',
  BP: 'missi',
  C: '',
  D: '',
  F: 0,
  GSS: '',
  GVB: '',
  HW: 'mt6989',
  I: '',
  M: 24,
  P: '',
  PB: 'rothko',
  PD: 'rothko',
  PN: 'rothko',
  US: 'adb',
  VD: '',
  a: '2407FRK8EC',
  b: 'arm64-v8a',
  bl: 100,
  bn: '44',
  c: '',
  ch: 'netease',
  cp: 'Unknown',
  cs: 1,
  d: '',
  f: 12004,
  fd: '6',
  fm: '67160',
  g: '9.6.13',
  h: 729065590,
  h2: 1428224919,
  hf: 'android.os.BinderProxy',
  icp: 0,
  in: '',
  inf: 1,
  ll: 'zh',
  mf: 'Xiaomi',
  mo: 0,
  mr: 10610,
  n: -1,
  nt: -1,
  pn: 'com.netease.cloudmusic',
  psek: '',
  q: 1796568879,
  r: 0,
  rm: 0,
  sin: 'None',
  t: 5,
  ta: 'release-keys',
  td: '481',
  tm: '11447228',
  u: 0,
  v: '16',
  vp: '10.1.10.1',
  wp: '',
  y: 1796568879,
}

let seq = 0
let cache = null
let inflight = null

function dunDomain() {
  return (APP_CONF.dunDomain || 'https://ac.dun.163.com').replace(/\/+$/, '')
}

function nextSeq() {
  seq = (seq + 1) & 0xffff
  return String(seq)
}

function buildReport(overrides = {}) {
  const report = { ...TEMPLATE, ...overrides }
  report.I = crypto.randomBytes(8).toString('hex')
  report.d = crypto.randomBytes(16).toString('hex')
  report['4'] = crypto.randomUUID().replace(/-/g, '')
  report['5'] = String(Math.floor(Date.now() / 1000))
  report['6'] = nextSeq()
  report['7'] = ''
  report['8'] = ''
  return report
}

function buildAndroidTokenWith(dt, tsMs, uuid, withSig = true) {
  const b = androidNonce(tsMs, uuid)
  const payload = { r: ANDROID_R_VERSION, d: dt, b }
  if (withSig) payload.t = androidSign(dt, b)
  return xorEncrypt(Buffer.from(JSON.stringify(payload)))
}

function buildAndroidToken(dt) {
  return buildAndroidTokenWith(dt, Date.now(), crypto.randomBytes(8), true)
}

function decryptAndroidToken(token) {
  return xorDecrypt(token)
}

async function mintAndroidDt(overrides = {}) {
  const plain = Buffer.from(JSON.stringify(buildReport(overrides)))
  const key = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-128-ecb', key, null)
  const rdata = Buffer.concat([cipher.update(plain), cipher.final()])
  const rk = crypto.publicEncrypt(
    {
      key: Buffer.from(RSA_DER_B64, 'base64'),
      format: 'der',
      type: 'pkcs1',
      padding: crypto.constants.RSA_PKCS1_PADDING,
    },
    key,
  )
  const body =
    'd=' +
    encodeURIComponent(
      JSON.stringify({
        rdata: rdata.toString('base64'),
        rk: rk.toString('base64'),
      }),
    )
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'okhttp/3.12.13',
    'Content-Length': Buffer.byteLength(body),
  }

  const response = await postForm(dunDomain() + REGISTER_PATH, body, headers)
  if (response.status !== 200) {
    throw new Error(
      `android dt http ${response.status}: ${response.body.slice(0, 200)}`,
    )
  }
  let data
  try {
    data = JSON.parse(response.body)
  } catch (error) {
    throw new Error(`android dt json: ${error.message}`)
  }
  const dt = data && data.result && data.result.dt
  if (typeof dt !== 'string' || !dt) {
    throw new Error(
      `android dt: response has no dt (${response.body.slice(0, 200)})`,
    )
  }
  return dt
}

async function getAndroidDt({ force = false } = {}) {
  if (force) cache = null
  if (cache && Date.now() - cache.ts < DT_TTL_MS) return cache.dt
  if (!inflight) {
    inflight = mintAndroidDt()
      .then((dt) => {
        cache = { dt, ts: Date.now() }
        return dt
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

function invalidateAndroidDt() {
  cache = null
}

module.exports = {
  DT_TTL_MS,
  buildAndroidToken,
  buildAndroidTokenWith,
  decryptAndroidToken,
  mintAndroidDt,
  getAndroidDt,
  invalidateAndroidDt,
  buildReport,
}
