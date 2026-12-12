// Print World rate sheet. Enter PKR per piece. Empty lists keep pricing private.
// Each list contains { min: minimumQuantity, price: unitPrice } objects.
// Use min: 1 for a flat rate. Add more tiers for bulk discounts.
// Prices are indicative. Confirm artwork, extras and collection with the shop.
window.printRates = {
  lanyards: {
    "16 mm": { "Satin": [], "Thick ribbon": [] },
    "20 mm": { "Satin": [], "Thick ribbon": [] },
    "25 mm": { "Satin": [], "Thick ribbon": [] }
  },
  keychains: {
    "16 mm": { "Satin": [], "Thick ribbon": [] },
    "20 mm": { "Satin": [], "Thick ribbon": [] },
    "25 mm": { "Satin": [], "Thick ribbon": [] }
  },
  flags: [], cards: [], ids: [], apparel: [], displays: [], other: []
};
