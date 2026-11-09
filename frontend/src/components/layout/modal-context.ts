import { createContext, useContext } from "react"

/** True bila halaman sedang dirender di dalam modal rute (detail / form). */
export const RouteModalContext = createContext(false)
export const useInRouteModal = () => useContext(RouteModalContext)
