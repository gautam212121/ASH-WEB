import { createContext, useContext, useState, useEffect } from "react"

const RouterContext = createContext()

function getCleanPath() {
  if (typeof window === "undefined") return "/"
  // Support both hash routing (/#/services) and browser path routing (/services)
  if (window.location.hash.startsWith("#/")) {
    return window.location.hash.slice(1).split("?")[0] || "/"
  }
  const path = window.location.pathname
  return path || "/"
}

export function RouterProvider({ children }) {
  const [currentPath, setCurrentPath] = useState(getCleanPath)

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(getCleanPath())
      window.scrollTo({ top: 0, behavior: "smooth" })
    }

    window.addEventListener("popstate", handlePopState)
    window.addEventListener("hashchange", handlePopState)

    return () => {
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener("hashchange", handlePopState)
    }
  }, [])

  const navigate = (toPath) => {
    // If it's an on-page hash anchor on the same page, let it scroll
    if (toPath.startsWith("#") && !toPath.startsWith("#/")) {
      const element = document.querySelector(toPath)
      if (element) {
        element.scrollIntoView({ behavior: "smooth" })
      }
      return
    }

    // Clean destination
    const cleanTo = toPath.startsWith("/") ? toPath : `/${toPath}`
    
    // Update browser history and hash for universal compatibility
    try {
      window.history.pushState({}, "", cleanTo)
    } catch {
      window.location.hash = `#${cleanTo}`
    }

    setCurrentPath(cleanTo)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <RouterContext.Provider value={{ currentPath, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export const useRouter = () => {
  const ctx = useContext(RouterContext)
  if (!ctx) {
    throw new Error("useRouter must be used within RouterProvider")
  }
  return ctx
}

export function Link({ to, children, className = "", ...props }) {
  const { navigate } = useRouter()

  const handleClick = (e) => {
    // Let browser handle special clicks (Cmd, Ctrl, Shift, middle click)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  )
}

