// Trip Wallet settings.
//
// The Supabase project's address and its publishable key. The publishable key is meant to be visible in the browser;
// the bookings are only returned with the app passcode. Never put a secret (service role) key here.
// The project is shared with another app: Trip Wallet uses only the travel_ tables and functions in it.
//
// With the placeholder address https://YOUR-PROJECT.supabase.co the app runs with no database instead: trips are typed
// in and kept in the browser of the person using it.
window.CFG = {
  url: 'https://dbmcghzmlpuwmtidfdxl.supabase.co',
  key: 'sb_publishable_C9pFvAhDaNce1NwagZhYfQ_p69L6RJ1',
  foodRules: false   // true hides steak, grill, burger and seafood places, and beef, pork, lamb and shellfish dishes
};
