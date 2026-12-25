import { createSchema, createYoga } from 'graphql-yoga'
import { getI18n } from '@/i18n/server'
import type { GraphQLContext } from '@/server/graphql/context'
import { resolvers } from '@/server/graphql/resolvers'
import { typeDefs } from '@/server/graphql/schema'
import { getCurrentUser } from '@/server/session'
import { loadVisitorStore } from '@/server/visitor-store'

const { handleRequest } = createYoga<object, GraphQLContext>({
  schema: createSchema<GraphQLContext>({ typeDefs, resolvers }),
  graphqlEndpoint: '/api/graphql',
  // The query editor is useful for exploring the API while developing.
  graphiql: process.env.NODE_ENV === 'development',
  landingPage: false,
  // Yoga must return the Response class that Next.js knows.
  fetchAPI: { Response },
  context: async () => {
    const now = new Date().toISOString()
    return {
      currentUser: await getCurrentUser(),
      locale: (await getI18n()).locale,
      store: await loadVisitorStore(now.slice(0, 10)),
      now,
    }
  },
})

const handler = (request: Request) => handleRequest(request, {})

export { handler as GET, handler as POST }
