import React from "react"
import ReactDOM from "react-dom/client"
import CreemPlugin from "./code"

const root = document.getElementById("root")

if (root) {
    try {
        ReactDOM.createRoot(root).render(
            <React.StrictMode>
                <CreemPlugin />
            </React.StrictMode>
        )
    } catch (err) {
        // Silent fail
    }
}
