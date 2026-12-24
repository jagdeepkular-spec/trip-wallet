// Trip Wallet settings.
//
// As it is, with the placeholder address below, the app runs with NO database: trips are typed in (or pasted from a
// booking email) and kept in the browser of the person using it.
//
// To use your own store, so Claude can fill in your bookings from your emails (see README.md), put your Supabase
// project address and its publishable key here. The publishable key is meant to be visible in the browser; the
// bookings are only returned with the app passcode.
window.CFG = {
  url: 'https://YOUR-PROJECT.supabase.co',
  key: 'YOUR-PUBLISHABLE-KEY',
  foodRules: false   // true hides steak, grill, burger and seafood places, and beef, pork, lamb and shellfish dishes
};
