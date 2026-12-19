// 易盾 Android 渠道 token（r=5，a.k.a. v4）
//
// GET|POST /register/checktoken/android
// 返回 {code, r:5, dt, checkToken}；dt 在进程内缓存 20 小时。
const { android } = require('../util/anticheat')

module.exports = async (query) => {
  try {
    const force = ['true', '1'].includes(String(query.refresh))
    const dt = await android.getAndroidDt({ force })
    return {
      status: 200,
      body: { code: 200, r: 5, dt, checkToken: android.buildAndroidToken(dt) },
    }
  } catch (error) {
    return {
      status: 502,
      body: { code: 502, msg: error.message || String(error) },
    }
  }
}
