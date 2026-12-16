// Only the PC boot script includes the manifest. Start four transfers while
// the main bundle downloads; consume the WebP files in their original form.
import type { OpeningPack } from './opening.ts'
import { openPictures } from './opening.ts'
import { isOffline } from './edition.ts'
declare const __START_PICTURES__: OpeningPack[]
if (!isOffline() && (location.protocol === 'https:' || location.protocol === 'http:')) {
  openPictures(__START_PICTURES__)
}
