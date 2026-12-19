// 收藏与取消收藏歌单
const createOption = require('../../util/option.js')
module.exports = (query, request) => {
  const path = query.t == 1 ? 'subscribe' : 'unsubscribe'
  const data = { id: query.id }
  return request(
    `/api/playlist/${path}`,
    data,
    createOption(query, 'eapi', 'android'),
  )
}
