// Web channel (r=1): register a WEB_DID (`d`) once, then sign tokens locally.
const crypto = require('crypto')
const { APP_CONF } = require('../config.json')
const {
  i8,
  webNonce,
  xorEncrypt,
  xorDecrypt,
  WEB_R_VERSION,
} = require('./common')
const { postForm } = require('./http')
const { UA, freshPayload, encryptBody, urlencode } = require('./webr1')

const DID_TTL_MS = 20 * 3600 * 1000
const REGISTER_PATH = '/v3/d?v=602a5ad7&cb=__wmjsonp_webr1'

let cache = null
let inflight = null

function dunDomain() {
  return (APP_CONF.dunDomain || 'https://ac.dun.163.com').replace(/\/+$/, '')
}

function buildWebTokenWith(did, tsMs, uuid) {
  const b = webNonce(tsMs, uuid)
  const plain = Buffer.from(JSON.stringify({ r: WEB_R_VERSION, d: did, b }))
  return xorEncrypt(plain)
}

function buildWebToken(did) {
  return buildWebTokenWith(did, Date.now(), crypto.randomBytes(8))
}

function decryptWebToken(token) {
  return xorDecrypt(token)
}

async function mintWebD() {
  const payload = freshPayload()
  const plain = Array.from(payload, (byte) => i8(byte))
  const rand4 = Array.from(crypto.randomBytes(4), (byte) => i8(byte))
  const form = 'd=' + urlencode(encryptBody(plain, rand4))
  const headers = {
    'User-Agent': UA,
    'sec-ch-ua':
      '"Google Chrome";v="149", "Chromium";v="149", "Not)A;Brand";v="24"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    Accept: '*/*',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    'Content-Type': 'application/x-www-form-urlencoded',
    Origin: 'https://music.163.com',
    Referer: 'https://music.163.com/',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-site',
    'Content-Length': Buffer.byteLength(form),
    Connection: 'close',
  }

  const response = await postForm(dunDomain() + REGISTER_PATH, form, headers)
  if (response.status !== 200) {
    throw new Error(
      `web d http ${response.status}: ${response.body.slice(0, 200)}`,
    )
  }

  const start = response.body.indexOf('[')
  const end = response.body.lastIndexOf(']')
  if (start < 0 || end <= start) {
    throw new Error('web d: no JSONP array in response')
  }
  let array
  try {
    array = JSON.parse(response.body.slice(start, end + 1))
  } catch (error) {
    throw new Error(`web d json: ${error.message}`)
  }
  if (array[0] !== 200) {
    throw new Error(`web d server: ${response.body.slice(0, 200)}`)
  }
  const d = array[3]
  if (typeof d !== 'string' || !d) {
    throw new Error('web d: response has no d')
  }
  return d
}

async function getWebD({ force = false } = {}) {
  if (force) cache = null
  if (cache && Date.now() - cache.ts < DID_TTL_MS) return cache.d
  if (!inflight) {
    inflight = mintWebD()
      .then((d) => {
        cache = { d, ts: Date.now() }
        return d
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

function invalidateWebD() {
  cache = null
}

module.exports = {
  DID_TTL_MS,
  buildWebToken,
  buildWebTokenWith,
  decryptWebToken,
  mintWebD,
  getWebD,
  invalidateWebD,
}
