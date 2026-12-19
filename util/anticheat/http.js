// Minimal HTTP/1.1 form POST used by the 易盾 registration endpoints.
//
// The /v3/d endpoint looks at the HTTP client shape (header order, ALPN,
// Connection handling), so this deliberately avoids axios defaults and
// keep-alive.
const https = require('https')
const { URL } = require('url')

function postForm(url, body, headers = {}, { timeout = 15000 } = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url)
    const finalHeaders = { ...headers }
    const hasLength = Object.keys(finalHeaders).some(
      (name) => name.toLowerCase() === 'content-length',
    )
    if (!hasLength) finalHeaders['Content-Length'] = Buffer.byteLength(body)

    const request = https.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || 443,
        path: target.pathname + target.search,
        method: 'POST',
        headers: finalHeaders,
        agent: false,
        ALPNProtocols: ['http/1.1'],
        timeout,
      },
      (response) => {
        const chunks = []
        response.on('data', (chunk) => chunks.push(chunk))
        response.on('end', () => {
          resolve({
            status: response.statusCode,
            body: Buffer.concat(chunks).toString('utf8'),
          })
        })
      },
    )

    request.on('error', reject)
    request.on('timeout', () => {
      request.destroy(new Error('anticheat registration timeout'))
    })
    request.end(body)
  })
}

module.exports = { postForm }
