import { BrowserRouter } from "react-router";
import { Slide, ToastContainer } from "react-toastify";
import { Provider as ReduxProvider } from "react-redux";
import { ApolloProvider } from "@apollo/client/react";
import RouterController from "./routes/RouterController";
import BaseRouter from "./routes/BaseRouter";
import AppRoutes from "./routes/routes";
import { getInterfaceName, getProjectSlug } from "./utils/index";
import { store } from "./redux/store";
import apolloClient from "./apollo/client";
import MissionClock from "./components/MissionClock";

function ConnectedApp() {
  return (
    <BrowserRouter basename={`/${getProjectSlug()}/${getInterfaceName()}`}>
      <RouterController>
        <ToastContainer
          transition={Slide}
          position="bottom-center"
          theme="light"
          limit={2}
          stacked
          draggable
          draggablePercent={50}
          pauseOnFocusLoss={false}
        />
        <MissionClock />
        {/* No login in this dashboard: every page is open, as the backend's auth is for the demo. */}
        <BaseRouter authenticated={true} userRole="ADMIN" appRoutes={AppRoutes} />
      </RouterController>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ReduxProvider store={store}>
      <ApolloProvider client={apolloClient}>
        <ConnectedApp />
      </ApolloProvider>
    </ReduxProvider>
  );
}
