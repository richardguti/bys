# AI Car Mechanic PWA 🚗🔧

A Progressive Web App that combines Web Bluetooth OBD-II diagnostics with Google Gemini AI to provide intelligent car diagnostics and maintenance advice.

## Features

### 1. **Dashboard - Real-time Vehicle Monitoring**
- Connect to OBD-II adapters via Web Bluetooth
- Live animated gauges for:
  - Engine RPM
  - Coolant Temperature
  - Engine Load
  - Throttle Position
- Full vehicle scan for diagnostic trouble codes (DTCs)
- Color-coded severity indicators (Critical/Warning/Info)

### 2. **AI Chat - Your Personal Mechanic**
- Chat with Gemini AI about your vehicle issues
- Context-aware responses based on current OBD-II data
- Quick action buttons for common questions
- Explains trouble codes in plain English
- Provides maintenance recommendations

### 3. **Deal Evaluator - Smart Car Buying**
- AI-powered vehicle deal analysis
- Integrates OBD-II data for accurate assessment
- Provides:
  - Deal verdict (Great/Fair/Overpriced/Walk Away)
  - Score out of 100
  - Estimated fair market value
  - Positives and concerns
  - Detailed summary

## Technology Stack

- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Web Bluetooth API** - OBD-II connectivity
- **Google Gemini AI** - AI-powered diagnostics
- **Lucide React** - Icons
- **PWA** - Offline support and installability

## Setup

### Prerequisites

- Node.js 18+
- A compatible OBD-II Bluetooth adapter (e.g., Veepeak, ELM327)
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))
- A Web Bluetooth-compatible browser:
  - Chrome/Edge/Opera (desktop or Android)
  - **NOT** Safari or Firefox (Web Bluetooth not supported)

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

### 1. Connect to OBD-II Adapter

1. Plug your OBD-II Bluetooth adapter into your vehicle's OBD port (usually under the dashboard)
2. Turn on your vehicle's ignition
3. Open the app in a Web Bluetooth-compatible browser
4. Click "Connect to OBD-II" on the Dashboard tab
5. Select your adapter from the Bluetooth pairing dialog
6. Wait for initialization (5-10 seconds)

### 2. Set Up Gemini AI

1. Go to the AI Chat tab
2. Enter your Google Gemini API key
3. The key is stored in your browser's local storage
4. You only need to do this once

### 3. Use the App

**Dashboard:**
- View live engine data in beautiful animated gauges
- Click "Full Scan" to check for trouble codes
- Monitor your vehicle's health in real-time

**AI Chat:**
- Ask questions like "What's wrong with my car?"
- Use quick action buttons for common queries
- Get plain-English explanations of trouble codes

**Deal Evaluator:**
- Enter vehicle details (year, make, model, mileage, price)
- Connect to the car's OBD-II port for live data
- Get AI-powered deal analysis
- See if you're getting a good deal

## OBD-II Adapter Compatibility

This app supports standard ELM327-compatible OBD-II Bluetooth adapters. Tested with:

- ✅ Veepeak OBDCheck BLE
- ✅ Veepeak BLE+
- ✅ Generic ELM327 Bluetooth adapters
- ❌ WiFi-only adapters (Web Bluetooth is Bluetooth only)

### Supported OBD-II PIDs

- `0C` - Engine RPM
- `0D` - Vehicle Speed
- `05` - Coolant Temperature
- `04` - Engine Load
- `11` - Throttle Position
- `2F` - Fuel Level
- `0F` - Intake Air Temperature
- `10` - Mass Air Flow (MAF)
- `03` - Diagnostic Trouble Codes

## Browser Compatibility

| Browser | Desktop | Mobile | Web Bluetooth Support |
|---------|---------|--------|----------------------|
| Chrome  | ✅      | ✅ (Android) | ✅ |
| Edge    | ✅      | ✅ (Android) | ✅ |
| Opera   | ✅      | ✅ (Android) | ✅ |
| Safari  | ❌      | ❌     | ❌ Not supported |
| Firefox | ❌      | ❌     | ❌ Not supported |

**Note:** Web Bluetooth requires HTTPS in production. Use `localhost` for development.

## PWA Features

- 📱 Installable on mobile and desktop
- ⚡ Fast loading with service worker caching
- 🔄 Offline support for app shell
- 🎨 Themed splash screen and app icon

## Development

### Project Structure

```
car-mechanic-pwa/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx       # Main dashboard with gauges
│   │   ├── AIChat.tsx          # AI chat interface
│   │   ├── DealEvaluator.tsx   # Deal evaluation tool
│   │   └── Gauge.tsx           # Animated gauge component
│   ├── hooks/
│   │   ├── useOBD.ts           # OBD-II connection hook
│   │   └── useGemini.ts        # Gemini AI hook
│   ├── services/
│   │   ├── bluetooth.ts        # Web Bluetooth OBD-II service
│   │   └── gemini.ts           # Gemini AI service
│   ├── types/
│   │   └── bluetooth.d.ts      # TypeScript type definitions
│   ├── utils/
│   │   └── obdParser.ts        # OBD-II data parsing utilities
│   ├── App.tsx                 # Main app component
│   ├── main.tsx                # App entry point
│   └── index.css               # Global styles
├── public/
│   ├── manifest.json           # PWA manifest
│   └── sw.js                   # Service worker
└── package.json
```

### Adding More PIDs

Edit `src/services/bluetooth.ts` to add more OBD-II PIDs:

```typescript
async readPID(pid: string): Promise<number | null> {
  // Add your PID parsing logic
}
```

See the [OBD-II PID Wikipedia page](https://en.wikipedia.org/wiki/OBD-II_PIDs) for a complete list.

### Customizing AI Prompts

Edit `src/services/gemini.ts` to customize how the AI responds:

```typescript
async chat(message: string, context?: { obdData?: OBDData; dtcs?: string[] }): Promise<string> {
  let systemPrompt = `Your custom prompt here...`;
  // ...
}
```

## Troubleshooting

### Connection Issues

**Problem:** Can't connect to OBD-II adapter

**Solutions:**
1. Make sure Bluetooth is enabled on your device
2. Ensure the adapter is plugged in and vehicle ignition is on
3. Check that your browser supports Web Bluetooth
4. Try refreshing the page and reconnecting
5. Make sure you're using HTTPS (or localhost for dev)

### API Issues

**Problem:** Gemini AI not responding

**Solutions:**
1. Verify your API key is valid at [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Check your internet connection
3. Ensure you haven't exceeded API rate limits
4. Check browser console for error messages

### Build Issues

**Problem:** Build fails with Tailwind errors

**Solutions:**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Security & Privacy

- ✅ All data stays in your browser (localStorage)
- ✅ OBD-II data is not sent to any server (except Gemini for AI analysis)
- ✅ Your API key is stored locally, not on any server
- ✅ No tracking or analytics
- ⚠️ Make sure to use HTTPS in production to protect your API key

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project however you'd like!

## Roadmap

- [ ] Add more OBD-II PIDs (oil temp, battery voltage, etc.)
- [ ] Freeze frame data capture
- [ ] Data logging and export (CSV/JSON)
- [ ] Multiple vehicle profiles
- [ ] Maintenance reminder system
- [ ] Performance metrics and 0-60 timer
- [ ] Fuel economy tracking
- [ ] Multi-language support

## Credits

Built with ❤️ using:
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [TailwindCSS](https://tailwindcss.com/)
- [Google Gemini AI](https://ai.google.dev/)
- [Lucide Icons](https://lucide.dev/)

## Disclaimer

This app is for informational purposes only. Always consult a professional mechanic for serious vehicle issues. OBD-II data may not be 100% accurate. Use at your own risk.

---

**Happy diagnosing! 🚗💨**
