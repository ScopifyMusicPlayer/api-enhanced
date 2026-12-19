// 指定ID的热搜列表

const createOption = require('../util/option.js')
module.exports = (query, request) => {
  const data = {
    id: query.id,
  }
  return request(
    `/api/search/pc/chart/detail`,
    data,
    createOption(query, 'xeapi'),
  )
}
