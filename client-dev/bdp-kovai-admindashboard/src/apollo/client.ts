import { ApolloClient, InMemoryCache, HttpLink, from } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { ACTOR_NAME, GRAPHQL_URL } from "@app/api/config";

const httpLink = new HttpLink({ uri: GRAPHQL_URL });

// Auth is open for the demo; the backend names the caller from x-actor.
const actorLink = setContext((_, { headers }) => ({
  headers: { ...headers, "x-actor": ACTOR_NAME },
}));

const applicationClient = new ApolloClient({
  link: from([actorLink, httpLink]),
  cache: new InMemoryCache({ addTypename: false } as any),
});

export default applicationClient;
