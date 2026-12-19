// 喜欢歌曲

const createOption = require('../../util/option.js')
module.exports = (query, request) => {
  const data = {
    like: !['false', false, '0', 0].includes(query.like),
    trackId: query.id,
  }
  if (query.uid !== undefined) data.userid = query.uid
  if (query.userActionMap) data.userActionMap = query.userActionMap
  if (query.sceneParams) data.sceneParams = query.sceneParams
  return request(`/api/song/like`, data, createOption(query, 'eapi', 'android'))
}
