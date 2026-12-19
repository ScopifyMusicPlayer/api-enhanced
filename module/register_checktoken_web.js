// 易盾 Web 渠道 token（r=1）
//
// GET|POST /register/checktoken/web
// 返回 {code, r:1, d, checkToken}；d 在进程内缓存 20 小时。
const { web } = require('../util/anticheat')

module.exports = async (query) => {
  try {
    const force = ['true', '1'].includes(String(query.refresh))
    const d = await web.getWebD({ force })
    return {
      status: 200,
      body: { code: 200, r: 1, d, checkToken: web.buildWebToken(d) },
    }
  } catch (error) {
    return {
      status: 502,
      body: { code: 502, msg: error.message || String(error) },
    }
  }
}
