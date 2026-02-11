
import React, { useState, useEffect } from "react"

import { framer } from "framer-plugin"

interface Product {
    id: string
    name: string
    description?: string
    price?: number
    currency?: string
    type?: "one_time" | "subscription"
    image_url?: string
}

interface PluginState {
    apiKey: string
    testMode: boolean
    products: Product[]
    loading: boolean
    error: string | null
    step: number
    selectedIds: string[]
    selectedProductId: string | null
}

export default function CreemPlugin() {

    const [state, setState] = useState<PluginState>({
        apiKey: "",
        testMode: false,
        products: [],
        loading: false,
        error: null,
        step: 0,
        selectedIds: [],
        selectedProductId: null,
    })

    useEffect(() => {
        const saved = localStorage.getItem("creem_api_key")
        const savedTestMode = localStorage.getItem("creem_test_mode") === "true"
        if (saved) {
            setState((prev) => ({ ...prev, apiKey: saved, testMode: savedTestMode }))
        }
    }, [])

    useEffect(() => {
        if (typeof framer !== "undefined" && framer.showUI) {
            framer.showUI({
                width: 320,
                height: 540,
            })
        }
    }, [])

    const fetchProducts = async () => {
        if (!state.apiKey) {
            setState((prev) => ({ ...prev, error: "Please enter your API key" }))
            return
        }

        setState((prev) => ({ ...prev, loading: true, error: null }))

        try {
            const isDev = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"

            let baseUrl = ""
            if (state.testMode) {
                baseUrl = isDev ? "/api-proxy/test" : "https://test-api.creem.io"
            } else {
                baseUrl = isDev ? "/api-proxy/live" : "https://api.creem.io"
            }

            const response = await fetch(`${baseUrl}/v1/products/search`, {
                method: "GET",
                headers: {
                    "x-api-key": state.apiKey,
                },
            })

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? "Invalid API key. Please check your key and try again."
                        : `Failed to fetch products: ${response.statusText}`
                )
            }

            const data = await response.json()
            const products = Array.isArray(data) ? data : data.products || data.items || []

            setState((prev) => ({
                ...prev,
                products,
                loading: false,
                error: null,
                step: 1,
            }))

            localStorage.setItem("creem_api_key", state.apiKey)
            localStorage.setItem("creem_test_mode", String(state.testMode))
        } catch (err: any) {
            setState((prev) => ({
                ...prev,
                loading: false,
                error: err.message || "Failed to fetch products",
                products: [],
            }))
        }
    }

    const toggleProductSelection = (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        setState(prev => {
            const isSelected = prev.selectedIds.includes(id)
            if (isSelected) {
                return { ...prev, selectedIds: prev.selectedIds.filter(i => i !== id) }
            } else {
                return { ...prev, selectedIds: [...prev.selectedIds, id] }
            }
        })
    }

    const pricingTableComponentCode = `
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

export default function CreemPricingTable(props) {
    const { 
        tiers = [], 
        accentColor = "#A78BFA", 
        textColor = "#111827",
        backgroundColor = "#ffffff",
        borderRadius = 24,
        environment = "Live",
        gap = 24,
        style
    } = props

    const containerStyle = {
        display: "flex",
        flexDirection: "row",
        gap: \`\$\{gap\}px\`,
        padding: "40px 20px",
        justifyContent: "center",
        alignItems: "stretch",
        flexWrap: "wrap",
        width: "100%",
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        backgroundColor: backgroundColor,
        ...style
    }

    if (!tiers || tiers.length === 0) {
        return (
            <div style={{ ...containerStyle, border: "2px dashed rgba(0,0,0,0.1)", borderRadius: 12, height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <p style={{ color: "#666", fontWeight: 600 }}>Add tiers in the property panel</p>
            </div>
        )
    }

    return (
        <div style={containerStyle}>
            {tiers.map((tier, index) => (
                <PricingTier 
                    key={index} 
                    {...tier} 
                    accentColor={accentColor} 
                    environment={environment}
                    globalBorderRadius={borderRadius}
                    textColor={textColor}
                />
            ))}
        </div>
    )
}

function PricingTier({ 
    title, 
    price, 
    currency = "$", 
    billing = "/mo", 
    description, 
    features = [], 
    buttonText = "Get Started", 
    productId, 
    isPopular, 
    accentColor,
    environment,
    globalBorderRadius,
    textColor
}) {
    const isTest = environment === "Test"
    const baseUrl = isTest ? "https://creem.io/test/payment" : "https://creem.io/payment"
    const checkoutUrl = \`\$\{baseUrl\}/\$\{productId || ""\}\`

    const tierStyle = {
        flex: "1 1 300px",
        maxWidth: "380px",
        padding: "40px",
        borderRadius: \`\$\{globalBorderRadius\}px\`,
        border: isPopular ? \`2px solid \$\{accentColor\}\` : "1px solid rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        backgroundColor: "#fff",
        boxShadow: isPopular 
            ? "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
            : "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
        position: "relative",
        transform: isPopular ? "scale(1.02)" : "none",
        zIndex: isPopular ? 1 : 0,
        transition: "transform 0.2s ease",
        color: textColor,
    }

    const badgeStyle = {
        position: "absolute",
        top: "-14px",
        left: "50%",
        transform: "translateX(-50%)",
        background: accentColor,
        color: "#fff",
        padding: "6px 16px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    }

    const priceStyle = {
        fontSize: "48px",
        fontWeight: 800,
        display: "flex",
        alignItems: "baseline",
        gap: "4px",
        color: textColor,
    }

    const buttonStyle = {
        width: "100%",
        padding: "16px",
        borderRadius: "12px",
        border: "none",
        background: isPopular ? accentColor : "#000",
        color: "#fff",
        fontSize: "16px",
        fontWeight: 700,
        cursor: "pointer",
        marginTop: "auto",
        textAlign: "center",
        textDecoration: "none",
        transition: "filter 0.1s ease",
    }

    return (
        <div style={tierStyle}>
            {isPopular && <div style={badgeStyle}>Most Popular</div>}
            <div>
                <h3 style={{ margin: 0, fontSize: "22px", fontWeight: 800 }}>{title}</h3>
                <p style={{ margin: "8px 0 0 0", color: "rgba(0,0,0,0.6)", fontSize: "15px", lineHeight: 1.5 }}>{description}</p>
            </div>
            <div style={priceStyle}>
                <span style={{ fontSize: "24px", fontWeight: 600 }}>{currency}</span>
                {price}
                <span style={{ fontSize: "16px", color: "rgba(0,0,0,0.5)", fontWeight: 500 }}>{billing}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {features.map((f, i) => (
                    <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "15px" }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: "2px" }}>
                            <circle cx="10" cy="10" r="10" fill={accentColor} fillOpacity="0.15" />
                            <path d="M6 10L9 13L14 7" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span style={{ color: "rgba(0,0,0,0.7)", fontWeight: 500 }}>{f}</span>
                    </div>
                ))}
            </div>
            <a 
                href={checkoutUrl} 
                target="_blank" 
                style={buttonStyle}
                onMouseOver={(e) => e.currentTarget.style.filter = "brightness(1.1)"}
                onMouseOut={(e) => e.currentTarget.style.filter = "brightness(1)"}
            >
                {buttonText}
            </a>
        </div>
    )
}

addPropertyControls(CreemPricingTable, {
    accentColor: { type: ControlType.Color, title: "Accent Color", defaultValue: "#A78BFA" },
    textColor: { type: ControlType.Color, title: "Text Color", defaultValue: "#111827" },
    backgroundColor: { type: ControlType.Color, title: "Background", defaultValue: "transparent" },
    borderRadius: { type: ControlType.Number, title: "Radius", defaultValue: 24, min: 0, max: 100 },
    gap: { type: ControlType.Number, title: "Gap", defaultValue: 24, min: 0, max: 100 },
    environment: {
        type: ControlType.Enum,
        title: "Environment",
        options: ["Live", "Test"],
        defaultValue: "Live"
    },
    tiers: {
        type: ControlType.Array,
        title: "Tiers",
        control: {
            type: ControlType.Object,
            controls: {
                title: { type: ControlType.String, title: "Title", defaultValue: "Pro" },
                price: { type: ControlType.String, title: "Price", defaultValue: "29" },
                currency: { type: ControlType.String, title: "Currency", defaultValue: "$" },
                billing: { type: ControlType.String, title: "Billing", defaultValue: "/mo" },
                description: { type: ControlType.String, title: "Description", defaultValue: "Perfect for teams" },
                features: {
                    type: ControlType.Array,
                    title: "Features",
                    control: { type: ControlType.String },
                    defaultValue: ["Feature 1", "Feature 2", "Feature 3"]
                },
                buttonText: { type: ControlType.String, title: "Button", defaultValue: "Get Started" },
                productId: { type: ControlType.String, title: "Product ID" },
                isPopular: { type: ControlType.Boolean, title: "Popular", defaultValue: false },
            }
        },
        defaultValue: [
            { title: "Starter", price: "0", description: "Free forever", features: ["1 Project", "Basic analytics"], productId: "" },
            { title: "Pro", price: "29", description: "Most popular choice", features: ["Unlimited projects", "Advanced analytics", "24/7 Support"], productId: "", isPopular: true },
        ]
    }
})
`

    const insertPricingTable = async () => {
        try {
            framer.isAllowedTo("createCodeFile", "addComponentInstance")

            let componentUrl: string | null = null
            try {
                const codeFiles = await framer.getCodeFiles()
                let targetFile = codeFiles.find(f => f.name === "CreemPricingTable.tsx" || f.name === "CreemPricingTable")

                if (!targetFile) {
                    targetFile = await framer.createCodeFile("CreemPricingTable.tsx", pricingTableComponentCode)
                }

                if (targetFile) {
                    const componentExport = targetFile.exports.find(e => e.type === "component")
                    if (componentExport && "insertURL" in componentExport) {
                        componentUrl = componentExport.insertURL
                    }
                }
            } catch (e) {
            }

            if (!componentUrl) {
                const canvasComponents = await framer.getNodesWithType("ComponentNode")
                const target = canvasComponents.find(c => c.name === "CreemPricingTable" || (c.componentName && c.componentName.includes("CreemPricingTable")))
                if (target && target.insertURL) componentUrl = target.insertURL
            }

            if (!componentUrl) {
                await navigator.clipboard.writeText(pricingTableComponentCode)
                framer.notify("📋 Pricing Table code copied! Create 'CreemPricingTable.tsx' and paste it.", { durationMs: 5000 })
                return
            }

            const selectedProducts = state.products.filter(p => state.selectedIds.includes(p.id))
            const tiers = selectedProducts.map((p, i) => ({
                title: p.name,
                price: p.price ? (p.price / 100).toFixed(0) : "0",
                currency: p.currency || "$",
                billing: p.type === "subscription" ? "/mo" : "",
                description: p.description || "",
                features: ["Access to " + p.name, "Support included"],
                productId: p.id,
                isPopular: i === 1 || selectedProducts.length === 1,
                buttonText: "Buy " + p.name
            }))

            const finalTiers = tiers.length > 0 ? tiers : undefined

            await framer.addComponentInstance({
                url: componentUrl,
                attributes: {
                    controls: finalTiers ? {
                        tiers: finalTiers,
                        environment: state.testMode ? "Test" : "Live"
                    } : {
                        environment: state.testMode ? "Test" : "Live"
                    }
                } as any,
                width: 1200,
                height: 600,
            } as any)

            setState(prev => ({ ...prev, selectedIds: [] }))

        } catch (err: any) {
            setState((prev) => ({ ...prev, error: err.message || "Failed to insert pricing table" }))
        }
    }

    const insertCheckoutButton = async (product: Product) => {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(product.id)
            }

            if (typeof framer === "undefined") {
                const message = `Product ID "${product.id}" copied to clipboard!\n\n` +
                    `This plugin is running in browser mode outside Framer.\n` +
                    `The component insertion logic only works inside Framer.`
                alert(message)
                return
            }

            const componentCode = `
import * as React from "react"
import { useState, useEffect } from "react"
import { addPropertyControls, ControlType, Font } from "framer"

export default function CreemButton(props) {
    const { 
        type = "Popup",
        label = "Buy Now", 
        productId, 
        returnUrl = "",
        environment = "Live",
        theme = "Light",
        fontSize = 16,
        font,
        units = 1,
        discountCode = "",
        linkTarget = "_blank",
        buttonStyle = {
            background: "#FFBE98",
            color: "#000000",
            borderRadius: 8,
            padding: 12,
            fontSize: 16,
        },
        style,
    } = props

    const [isOpen, setIsOpen] = useState(false)

    const isTest = environment === "Test"
    const baseUrl = isTest 
        ? "https://creem.io/test/payment" 
        : "https://creem.io/payment"
        
    const finalUrl = new URL(\`\$\{baseUrl\}/\$\{productId || ""\}\`)
    if (returnUrl) finalUrl.searchParams.set("success_url", returnUrl)
    finalUrl.searchParams.set("theme", theme.toLowerCase())
    if (units > 1) finalUrl.searchParams.set("units", units.toString())
    if (discountCode) finalUrl.searchParams.set("discount_code", discountCode)

    const handleCheckout = (e) => {
        if (e) e.preventDefault()
        
        if (!productId) {
            alert("Please set a Product ID in the component properties")
            return
        }

        if (type === "Hosted") {
            window.open(finalUrl.toString(), linkTarget)
        } else {
            const width = 450
            const height = 700
            const left = window.screenX + (window.outerWidth - width) / 2
            const top = window.screenY + (window.outerHeight - height) / 2
            
            const popup = window.open(
                finalUrl.toString(),
                "CreemCheckout",
                \`width=\$\{width\},height=\$\{height\},left=\$\{left\},top=\$\{top\},status=no,menubar=no,toolbar=no\`
            )
            
            if (popup) popup.focus()
        }
    }

    const containerStyle = {
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontWeight: 600,
        textDecoration: "none",
        border: "none",
        cursor: "pointer",
        background: buttonStyle.background,
        color: buttonStyle.color,
        borderRadius: \`\$\{buttonStyle.borderRadius\}px\`,
        padding: \`\$\{buttonStyle.padding\}px\`,
        fontSize: \`\$\{buttonStyle.fontSize\}px\`,
        fontFamily: font ? font.family : "Inter, sans-serif",
        transition: "transform 0.1s ease, filter 0.1s ease",
        ...style
    }

    const overlayStyle = {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        backdropFilter: "blur(4px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 99999,
        padding: "20px",
    }

    const modalStyle = {
        width: "100%",
        maxWidth: "450px",
        height: "80vh",
        maxHeight: "700px",
        backgroundColor: theme === "Dark" ? "#1a1a1a" : "#fff",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
    }

    const closeButtonStyle = {
        position: "absolute",
        top: "12px",
        right: "12px",
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        backgroundColor: "rgba(0,0,0,0.1)",
        border: "none",
        cursor: "pointer",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "20px",
        zIndex: 10,
        color: theme === "Dark" ? "#fff" : "#000",
    }

    return (
        <button
            style={containerStyle}
            onClick={handleCheckout}
            onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
            onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.05)")}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)"
                e.currentTarget.style.filter = "brightness(1)"
            }}
        >
            {label}
        </button>
    )
}

addPropertyControls(CreemButton, {
    type: {
        type: ControlType.Enum,
        title: "Type",
        options: ["Popup", "Hosted"],
        optionTitles: ["Popup", "Hosted"],
        displaySegmentedControl: true,
        defaultValue: "Popup",
    },
    label: {
        type: ControlType.String,
        title: "Label",
        defaultValue: "Buy Now",
    },
    productId: {
        type: ControlType.String,
        title: "Product ID",
        defaultValue: "",
        placeholder: "Enter Product ID...",
    },
    returnUrl: {
        type: ControlType.String,
        title: "Return URL",
        defaultValue: "",
        placeholder: "https://your-site.com/success",
    },
    environment: {
        type: ControlType.Enum,
        title: "Environment",
        options: ["Live", "Test"],
        optionTitles: ["Live", "Test"],
        displaySegmentedControl: true,
        defaultValue: "Live",
    },
    theme: {
        type: ControlType.Enum,
        title: "Checkout Theme",
        options: ["Light", "Dark"],
        optionTitles: ["Light", "Dark"],
        displaySegmentedControl: true,
        defaultValue: "Light",
    },
    linkTarget: {
        type: ControlType.Enum,
        title: "Link Target",
        options: ["_blank", "_self"],
        optionTitles: ["New Tab", "Same Tab"],
        defaultValue: "_blank",
        hidden: (props) => props.type !== "Hosted",
    },
    buttonStyle: {
        type: ControlType.Object,
        title: "Style",
        controls: {
            background: {
                type: ControlType.Color,
                title: "Background",
                defaultValue: "#FFBE98",
            },
            color: {
                type: ControlType.Color,
                title: "Color",
                defaultValue: "#000000",
            },
            borderRadius: {
                type: ControlType.Number,
                title: "Radius",
                defaultValue: 8,
                min: 0,
                max: 100,
                display: "number",
            },
            padding: {
                type: ControlType.Number,
                title: "Padding",
                defaultValue: 12,
                min: 0,
                max: 100,
                display: "number",
            },
            fontSize: {
                type: ControlType.Number,
                title: "Font Size",
                defaultValue: 16,
                min: 10,
                max: 100,
                display: "number",
            },
        },
    },
    font: {
        type: ControlType.Font,
        title: "Font Style",
    },
    units: {
        type: ControlType.Number,
        title: "Units",
        defaultValue: 1,
        min: 1,
        display: "number",
    },
    discountCode: {
        type: ControlType.String,
        title: "Discount Code",
        defaultValue: "",
    },
})
`


            framer.isAllowedTo("createCodeFile", "addComponentInstance")

            let componentUrl: string | null = null
            try {
                const codeFiles = await framer.getCodeFiles()
                let targetFile = codeFiles.find(f => f.name === "CreemButton.tsx" || f.name === "CreemButton")

                if (!targetFile) {
                    try {
                        targetFile = await framer.createCodeFile("CreemButton.tsx", componentCode)
                    } catch (createErr) {

                    }
                }

                if (targetFile) {
                    const componentExport = targetFile.exports.find(e => e.type === "component")
                    if (componentExport && "insertURL" in componentExport) {
                        componentUrl = componentExport.insertURL
                    }
                }
            } catch (e) {

            }

            if (!componentUrl) {
                try {
                    const canvasComponents = await framer.getNodesWithType("ComponentNode")
                    const target = canvasComponents.find(c =>
                        c.name === "CreemButton" ||
                        c.name === "CreemCheckoutButton" ||
                        (c.componentName && (c.componentName.includes("CreemButton") || c.componentName.includes("CreemCheckoutButton")))
                    )
                    if (target && target.insertURL) {
                        componentUrl = target.insertURL
                    }
                } catch (e) {
                }
            }

            try {
                if (!componentUrl) {
                    throw new Error("Could not find or create CreemButton component URL")
                }

                await framer.addComponentInstance({
                    url: componentUrl,
                    attributes: {
                        controls: {
                            productId: product.id,
                            label: `Buy ${product.name}`,
                            environment: state.testMode ? "Test" : "Live",
                        }
                    } as any,
                } as any)
            } catch (err) {
                await navigator.clipboard.writeText(componentCode)
                framer.notify("📋 Component code copied! Create 'CreemButton.tsx' in the Code section and paste it, then click product again.", { durationMs: 5000 })
            }

        } catch (err: any) {
            setState((prev) => ({
                ...prev,
                error: err.message || "Failed to insert button",
            }))
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("creem_api_key")
        setState(prev => ({ ...prev, apiKey: "", products: [], step: 0, selectedIds: [], selectedProductId: null }))
    }

    return (
        <div style={{
            width: "100%",
            height: "100%",
            padding: "12px",
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif",
            background: "#A78BFA",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            boxSizing: "border-box",
            overflowX: "hidden",
            overflowY: "auto",
        }}>
            <div style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "#fff",
                padding: "10px 12px",
                border: "2px solid #000",
                borderRadius: "12px",
                boxShadow: "3px 3px 0px 0px #000",
                flexShrink: 0,
            }}>
                <img
                    src="creemlogo_black_full.svg"
                    alt="Creem Logo"
                    style={{ height: "18px", display: "block" }}
                />
                {state.step > 0 && (
                    <button
                        onClick={handleLogout}
                        style={{
                            marginLeft: "auto",
                            background: "#000",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            width: "32px",
                            height: "32px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "transform 0.1s",
                        }}
                        onMouseDown={(e) => e.currentTarget.style.transform = "scale(0.9)"}
                        onMouseUp={(e) => e.currentTarget.style.transform = "scale(1)"}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    </button>
                )}
            </div>

            {state.step === 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                    <div style={{
                        background: "#fff",
                        padding: "16px",
                        border: "2px solid #000",
                        borderRadius: "16px",
                        boxShadow: "4px 4px 0px 0px #000",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                    }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 900, letterSpacing: "-0.5px", lineHeight: 1.1 }}>Connect Account</h2>
                            <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#555", fontWeight: 600 }}>Enter your API key from the dashboard.</p>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            <label style={{ fontSize: "12px", fontWeight: 900 }}>Creem API Key</label>
                            <input
                                type="password"
                                value={state.apiKey}
                                onChange={(e) => setState((prev) => ({ ...prev, apiKey: e.target.value }))}
                                placeholder="creem_live_..."
                                style={{
                                    padding: "10px",
                                    border: "2px solid #000",
                                    borderRadius: "10px",
                                    fontSize: "13px",
                                    fontWeight: 700,
                                    outline: "none",
                                    boxShadow: "inset 2px 2px 0px rgba(0,0,0,0.05)",
                                    width: "100%",
                                    boxSizing: "border-box",
                                }}
                            />
                        </div>

                        <div
                            style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
                            onClick={() => setState(p => ({ ...p, testMode: !p.testMode }))}
                        >
                            <div
                                style={{
                                    width: "40px",
                                    height: "22px",
                                    background: state.testMode ? "#000" : "#fff",
                                    border: "2px solid #000",
                                    borderRadius: "11px",
                                    position: "relative",
                                    transition: "background 0.2s",
                                }}
                            >
                                <div style={{
                                    width: "12px",
                                    height: "12px",
                                    background: state.testMode ? "#fff" : "#000",
                                    borderRadius: "50%",
                                    position: "absolute",
                                    top: "3px",
                                    left: state.testMode ? "21px" : "3px",
                                    transition: "left 0.2s",
                                }} />
                            </div>
                            <span style={{ fontSize: "12px", fontWeight: 800 }}>Use Test Mode</span>
                        </div>

                        <button
                            onClick={fetchProducts}
                            disabled={state.loading || !state.apiKey}
                            style={{
                                padding: "14px",
                                background: state.loading || !state.apiKey ? "#ccc" : "#000",
                                color: "#fff",
                                border: "2px solid #000",
                                borderRadius: "12px",
                                fontSize: "14px",
                                fontWeight: 900,
                                cursor: state.loading || !state.apiKey ? "not-allowed" : "pointer",
                                boxShadow: state.loading || !state.apiKey ? "none" : "3px 3px 0px 0px #A78BFA",
                                transition: "all 0.1s",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: "8px",
                                marginTop: "4px",
                            }}
                        >
                            {state.loading ? "Fetching..." : "Fetch Products"}
                            {!state.loading && state.apiKey && <span style={{ fontSize: "16px" }}>→</span>}
                        </button>

                        {state.error && (
                            <div style={{
                                padding: "10px",
                                background: "#FF8A8A",
                                border: "2px solid #000",
                                borderRadius: "10px",
                                color: "#000",
                                fontSize: "12px",
                                fontWeight: 800,
                                boxShadow: "2px 2px 0px 0px #000",
                            }}>
                                ⚠️ ERROR: {state.error}
                            </div>
                        )}
                    </div>
                </div>
            ) : state.step === 1 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>

                    <div style={{
                        background: "#fff",
                        padding: "16px",
                        border: "2px solid #000",
                        borderRadius: "16px",
                        boxShadow: "4px 4px 0px 0px #000",
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                        flex: 1,
                        minHeight: 0,
                    }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 900, letterSpacing: "-0.5px" }}>Products</h3>
                            <div style={{ background: "#A78BFA", border: "1.5px solid #000", borderRadius: "6px", padding: "1px 6px", fontSize: "11px", fontWeight: 900 }}>{state.products.length}</div>
                        </div>

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            overflowY: "auto",
                            padding: "4px 6px 8px 4px", // Added 4px top/left padding to prevent hover translation clipping
                            flex: 1,
                        }}>
                            {state.products.map((product) => (
                                <div
                                    key={product.id}
                                    onClick={() => setState(prev => ({ ...prev, selectedProductId: product.id, step: 2 }))}
                                    style={{
                                        padding: "12px",
                                        background: "#fff",
                                        border: "2px solid #000",
                                        borderRadius: "16px",
                                        cursor: "pointer",
                                        transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
                                        boxShadow: "3px 3px 0px 0px #000",
                                        display: "flex",
                                        gap: "12px",
                                        alignItems: "center",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = "translate(-2px, -2px)";
                                        e.currentTarget.style.boxShadow = "5px 5px 0px 0px #000";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = "translate(0, 0)";
                                        e.currentTarget.style.boxShadow = "3px 3px 0px 0px #000";
                                    }}
                                >
                                    <div
                                        onClick={(e) => toggleProductSelection(product.id, e)}
                                        style={{
                                            width: "20px",
                                            height: "20px",
                                            borderRadius: "6px",
                                            border: "2px solid #000",
                                            background: state.selectedIds.includes(product.id) ? "#000" : "#fff",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            flexShrink: 0,
                                            transition: "background 0.2s",
                                        }}
                                    >
                                        {state.selectedIds.includes(product.id) && (
                                            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </div>

                                    <div style={{
                                        width: "48px",
                                        height: "48px",
                                        background: "#f0f0f0",
                                        borderRadius: "8px",
                                        border: "2px solid #000",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        overflow: "hidden",
                                        flexShrink: 0,
                                    }}>
                                        {product.image_url ? (
                                            <img src={product.image_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                        ) : (
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <polyline points="21 15 16 10 5 21" />
                                            </svg>
                                        )}
                                    </div>

                                    <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 900, fontSize: "14px", lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{product.name}</div>
                                        {product.price && (
                                            <div style={{
                                                fontSize: "12px",
                                                fontWeight: 800,
                                                color: "#555"
                                            }}>
                                                {product.currency || "$"}{(product.price / 100).toFixed(2)}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ color: "#000", fontWeight: 900 }}>→</div>
                                </div>
                            ))}

                            {state.products.length === 0 && (
                                <div style={{ textAlign: "center", padding: "30px 10px", fontSize: "13px", fontWeight: 700, color: "#666" }}>
                                    No products found.
                                </div>
                            )}
                        </div>
                        {state.selectedIds.length > 0 && (
                            <div style={{
                                marginTop: "auto",
                                paddingTop: "12px",
                                borderTop: "2px solid #000",
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                            }}>
                                <button
                                    onClick={insertPricingTable}
                                    style={{
                                        padding: "12px",
                                        background: "#A78BFA",
                                        color: "#000",
                                        border: "2px solid #000",
                                        borderRadius: "12px",
                                        fontSize: "13px",
                                        fontWeight: 900,
                                        cursor: "pointer",
                                        boxShadow: "3px 3px 0px 0px #000",
                                        transition: "all 0.1s",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        gap: "8px",
                                    }}
                                >
                                    Insert Pricing Table ({state.selectedIds.length})
                                </button>
                                <div
                                    onClick={() => setState(p => ({ ...p, selectedIds: [] }))}
                                    style={{ fontSize: "11px", textAlign: "center", fontWeight: 800, cursor: "pointer", textDecoration: "underline" }}
                                >
                                    Clear Selection
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : state.step === 2 && state.selectedProductId ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                    <button
                        onClick={() => setState(prev => ({ ...prev, step: 1, selectedProductId: null }))}
                        style={{
                            alignSelf: "flex-start",
                            background: "#fff",
                            border: "2px solid #000",
                            borderRadius: "8px",
                            padding: "6px 12px",
                            fontWeight: 900,
                            fontSize: "12px",
                            cursor: "pointer",
                            boxShadow: "3px 3px 0px 0px #000",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                        }}
                    >
                        <span>←</span> BACK
                    </button>

                    <div style={{
                        background: "#fff",
                        padding: "16px",
                        border: "2px solid #000",
                        borderRadius: "16px",
                        boxShadow: "4px 4px 0px 0px #000",
                        display: "flex",
                        flexDirection: "column",
                        gap: "16px",
                        flex: 1,
                    }}>
                        {(() => {
                            const product = state.products.find(p => p.id === state.selectedProductId)
                            if (!product) return null
                            return (
                                <>
                                    <div style={{
                                        width: "100%",
                                        aspectRatio: "1/1",
                                        background: "#f9f9f9",
                                        borderRadius: "12px",
                                        border: "2px solid #000",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        overflow: "hidden"
                                    }}>
                                        {product.image_url ? (
                                            <img src={product.image_url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                        ) : (
                                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ddd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <polyline points="21 15 16 10 5 21" />
                                            </svg>
                                        )}
                                    </div>

                                    <div>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                                            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 900, lineHeight: 1.1 }}>{product.name}</h2>
                                            <div style={{
                                                background: "#000",
                                                color: "#fff",
                                                padding: "4px 8px",
                                                borderRadius: "8px",
                                                fontSize: "14px",
                                                fontWeight: 900,
                                                whiteSpace: "nowrap"
                                            }}>
                                                {product.currency || "$"}{(product.price ? product.price / 100 : 0).toFixed(2)}
                                            </div>
                                        </div>
                                        {product.description && (
                                            <p style={{ margin: "12px 0 0 0", fontSize: "14px", color: "#555", fontWeight: 600, lineHeight: 1.5 }}>
                                                {product.description}
                                            </p>
                                        )}
                                    </div>

                                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
                                        <button
                                            onClick={() => insertCheckoutButton(product)}
                                            style={{
                                                padding: "16px",
                                                background: "#A78BFA",
                                                color: "#000",
                                                border: "2px solid #000",
                                                borderRadius: "12px",
                                                fontSize: "15px",
                                                fontWeight: 900,
                                                cursor: "pointer",
                                                boxShadow: "4px 4px 0px 0px #000",
                                                transition: "all 0.1s",
                                                textAlign: "center",
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = "translate(-2px, -2px)"}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = "translate(0, 0)"}
                                        >
                                            Add Buy Button
                                        </button>
                                        <div style={{ fontSize: "10px", textAlign: "center", color: "#999", fontWeight: 700 }}>
                                            PRODUCT ID: {product.id}
                                        </div>
                                    </div>
                                </>
                            )
                        })()}
                    </div>
                </div>
            ) : null}
        </div>
    )
}

