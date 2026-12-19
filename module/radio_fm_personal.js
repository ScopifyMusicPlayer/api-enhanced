// 私人 FM（POST /api/v1/radio/get）

const createOption = require('../util/option.js')
module.exports = (query, request) => {
  return request(`/api/v1/radio/get`, {}, createOption(query, 'weapi'))
}
