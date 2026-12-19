// 热搜列表ID获取

const createOption = require('../util/option.js')
module.exports = (query, request) => {
  const data = {}
  return request(
    `/api/search/pc/chart/list`,
    data,
    createOption(query, 'xeapi'),
  )
}
