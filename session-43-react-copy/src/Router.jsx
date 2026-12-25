import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import App from "./App.jsx";
import About from "./About.jsx";
import Roster from "./Roster.jsx";
import NotFound from "./NotFound.jsx";
import PokemonPage from "./PokemonPage.jsx";
import TeamPage from "./TeamPage.jsx";
import ComparePage from "./ComparePage.jsx";
import QuizPage from "./QuizPage.jsx";
import { TeamProvider } from "./TeamContext.jsx";
import Shell from "./Shell.jsx";


const router = createBrowserRouter([
  { path: "/", element: <Shell />, children: [
    { index: true, element: <App /> },
    { path: "about", element: <About /> },
    { path: "pokemon", element: <Roster /> },
    { path: "pokemon/:id", element: <PokemonPage /> },
    { path: "team", element: <TeamPage /> },
    { path: "compare", element: <ComparePage /> },
    { path: "quiz", element: <QuizPage /> },
    { path: "*", element: <NotFound /> }
    // .{ path: "browse", element: <}
  ]}
]);
export default function AppRouter() { return <TeamProvider><RouterProvider router={router} /></TeamProvider>; }
