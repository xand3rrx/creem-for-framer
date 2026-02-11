# Creem for Framer

This is an unofficial Creem.io payment gateway plugin for Framer. Automatically fetch your products and insert checkout buttons or pricing tables with a single click.

## 🚀 Key Features

- **Automated Fetching**: Connect your Creem account via API key to see all your products in real-time.
- **Horizontal Pricing Tables**: Select multiple products and instantly insert a responsive, horizontal pricing tier table into your canvas.
- **Smart Component Insertion**: The plugin automatically generates and inserts customized `CreemButton.tsx` and `CreemPricingTable.tsx` components.
- **Popup & Hosted Checkout**: Choose between a centered popup window or a direct hosted checkout experience.
- **Advanced Customization**: Every inserted component comes with full property controls for colors, border radius, gap, and typography directly in the Framer canvas.
- **Test Mode Support**: Seamlessly switch between Live and Test environments with a simple toggle.

## 📦 Installation & Setup

1. **Open the Plugin**:
   - In Framer, go to **File** → **Plugins** → **Open Development Plugin**.

2. **Connect Account**:
   - Enter your Creem API key from the [Creem Dashboard](https://www.creem.io/dashboard/developers).
   - Click "Fetch Products".

3. **Insert Components**:
   - **Individual Buttons**: Click any product to view details and insert a specific checkout button.
   - **Pricing Tables**: Use the checkboxes in the product list to select multiple items, then click "Insert Pricing Table" to create a horizontal tier display.

## 🎨 Component Customization

Once inserted, select the component in Framer to customize:
- **Style**: Background, text colors, and accent colors.
- **Layout**: Corner radius, padding, and spacing.
- **Logic**: Toggle between Live/Test environments and set success return URLs.

## ⚙️ Development

### Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Load the plugin in Framer using the URL provided by the terminal (typically `http://localhost:5173`).

### Project Structure

- `code.tsx`: Main plugin logic, UI, and component generators.
- `entry.tsx`: React mounting entry point.
- `framer.json`: Plugin manifest and configuration.
- `logo.svg`: Branding assets.

## 🧪 Test Mode

Enable "Test Mode" in the plugin UI to use Creem's sandbox environment:
- No real charges applied.
- Test card: `4242 4242 4242 4242`.

## 🔗 Links

- [Creem API Docs](https://docs.creem.io)
- [Creem Dashboard](https://www.creem.io/dashboard/)
- [Framer Developer Docs](https://www.framer.com/developers)

## 📄 License

MIT — Built by xand3rr!
