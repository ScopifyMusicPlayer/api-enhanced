// 私人 FM 喜欢/不喜欢（POST /api/v1/radio/like）
//
// 上游 w6.l.b7(...) 会返回新的 songs 列表和 playlistId，和歌曲红心
// /api/song/like（w6.l.F2）不是一个接口。
const createOption = require('../util/option.js')
module.exports = (query, request) => {
  const data = {
    alg: query.alg || 'itembased',
    trackId: query.id,
    like: !['false', false, '0', 0].includes(query.like),
    time: query.time || '3',
    source: query.source || 'userfm',
  }
  return request(`/api/v1/radio/like`, data, createOption(query, 'xeapi'))
}
