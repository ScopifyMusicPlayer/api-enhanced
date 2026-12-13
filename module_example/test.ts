import { banner, lyric } from '@mf-creations/neteasecloudmusicapi'
import type { Response } from '@mf-creations/neteasecloudmusicapi'
import logger from '../util/logger.js'
banner({ type: 0 }).then((res: Response) => {
  logger.info(res)
})
lyric({
  id: '33894312',
}).then((res: Response) => {
  logger.info(res)
})
