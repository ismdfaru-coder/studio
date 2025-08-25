# **App Name**: FlightWise

## Core Features:

- Voice Input: Use a voice-to-text tool powered by AI to accept travel search queries.
- AI-Powered Flight Search: Implement AI agents to intelligently browse and scrape flight data from various metasearch and airline websites, acting as a tool for each provider to fetch live data. It will decide when each provider is returning results based on observed page state.
- Input Fields: Display search input fields: departure city, destination city, departure date, return date, number of passengers.
- Real-Time Results Display: Display real-time flight prices, duration, and number of stops from multiple providers simultaneously, sorted by price.
- Search Status Indicators: Visually indicate which providers have completed searching to let the user know when to expect results, as exemplified by Expedia, Kayak, Skyscanner, Google Flights, Booking.com, British Airways, Emirates, Qatar Airways, Lufthansa, and Air France in the image.
- Sort and Filter: Enable users to sort flight results by price, duration, and number of stops.
- Provider Coverage: Support 10 metasearch and airline providers

## Style Guidelines:

- Primary color: Soft blue (#72BCD4) to convey trust and efficiency in travel planning.
- Background color: Light gray (#F0F4F7), a very desaturated version of the primary hue to keep the focus on the content.
- Accent color: Pale orange (#FFAB40), an analogous hue to provide highlights, denote interactable elements and give a sense of forward momentum.
- Font: 'Inter', a sans-serif, for a modern, objective feel across the platform, suitable for both headlines and body text.
- Use clean, modern icons to represent different filters, providers, and flight details (duration, stops, etc.).
- Use a clean, card-based layout to display flight options, making it easy to compare flights. As providers complete their searches, represent them in a row of square cards similar to those shown in the image.
- Use subtle loading animations to indicate the system is actively searching for flights.