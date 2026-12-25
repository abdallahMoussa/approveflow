import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { ErrorLink } from '@apollo/client/link/error'
import { getErrorCode } from './errors'

export function createCache(): InMemoryCache {
  // These lists have no ids of their own, so a new list always replaces the old one.
  const replace = { merge: false }
  return new InMemoryCache({
    typePolicies: {
      PurchaseRequest: {
        fields: {
          items: replace,
          activity: replace,
          approvalProgress: replace,
          allowedActions: replace,
        },
      },
    },
  })
}

export function createClient(onSessionEnd: () => void): ApolloClient {
  const sessionLink = new ErrorLink(({ error }) => {
    if (getErrorCode(error) === 'UNAUTHENTICATED') onSessionEnd()
  })
  return new ApolloClient({
    link: ApolloLink.from([sessionLink, new HttpLink({ uri: '/api/graphql' })]),
    cache: createCache(),
  })
}
