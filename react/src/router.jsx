import { createBrowserRouter } from "react-router-dom";
import Login from "./views/login";
import Register from "./views/register";
import NotFound from "./views/notfound";
import Home from "./views/home";
import Detail from "./views/detail";

const router = createBrowserRouter([
    {
        path: "/",
    element: <Home />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    { path: "/home", element: <Home /> },
    { path: "/detail/:id", element: <Detail /> },
    {
        path: "*",
        element: <NotFound />
    }

])

export default router;
