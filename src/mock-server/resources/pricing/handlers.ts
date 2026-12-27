import { apiPaths } from '@/contracts/http'
import { quoteSchema } from '@/contracts/quotes'
import type { MockRuntime } from '../../runtime'
import { contractJson } from '../../network/responses'
import { bearerToken, findSession, sessionError } from '../identity/handlers'
import { issueQuote } from './service'

export function pricingHandlers({ db, route }: MockRuntime) {
  return [
    route('POST', apiPaths.quotes, ({ request }) => {
      const auth = db.read((state) => findSession(state, bearerToken(request)))
      if (auth.status !== 'active') return sessionError(auth.status)
      return contractJson(
        quoteSchema,
        db.write((draft) => issueQuote(draft, auth.user.id)),
      )
    }),
  ]
}
