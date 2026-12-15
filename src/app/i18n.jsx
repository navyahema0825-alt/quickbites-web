import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Lightweight i18n: English / Hindi / Telugu. The choice is remembered in localStorage.
export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
]

const en = {
  'nav.restaurants': 'Restaurants', 'nav.orders': 'Orders', 'nav.login': 'Login', 'nav.signup': 'Sign up',
  'nav.openPanel': 'Open panel', 'nav.searchPh': 'Search restaurants or cuisine', 'nav.logout': 'Log out',
  'footer': 'Quickbites · college project',
  'auth.welcome': 'Welcome back', 'auth.iam': 'I am a', 'auth.customer': '🍔 Customer', 'auth.delivery': '🛵 Delivery', 'auth.admin': '🛠️ Admin',
  'auth.email': 'Email', 'auth.password': 'Password', 'auth.forgot': 'Forgot password?', 'auth.signin': 'Sign in', 'auth.signingIn': 'Signing in…',
  'auth.newHere': 'New here?', 'auth.create': 'Create an account', 'auth.createYour': 'Create your account', 'auth.customerTab': 'Customer',
  'auth.deliveryTab': 'Delivery partner', 'auth.fullName': 'Full name', 'auth.phone': 'Phone', 'auth.passwordMin': 'Password (min 6)',
  'auth.signup': 'Sign up', 'auth.creating': 'Creating…', 'auth.already': 'Already registered?',
  'auth.reset': 'Reset password', 'auth.step': 'Step {n} of 3', 'auth.regEmail': 'Registered email', 'auth.sendOtp': 'Send OTP',
  'auth.enterOtp': 'Enter the 6-digit OTP sent to', 'auth.verifyOtp': 'Verify OTP', 'auth.resendIn': 'Resend in {n}s', 'auth.resend': 'Resend OTP',
  'auth.newPassword': 'New password', 'auth.update': 'Update password', 'auth.back': 'Back to sign in',
  'home.title': 'Hungry? Get food delivered fast.', 'home.sub': 'Order from your favourite restaurants and track your delivery live on the map.',
  'home.browse': 'Browse restaurants', 'home.near': 'Restaurants near you', 'home.none': 'No restaurants yet', 'home.popular': 'Popular dishes',
  'rest.all': 'All restaurants', 'rest.results': 'Results for “{q}”', 'rest.search': 'Search…', 'rest.none': 'No restaurants found',
  'rest.dishes': 'Matching dishes', 'rest.notFound': 'Restaurant not found', 'rest.back': 'Back to restaurants', 'rest.noDishes': 'No dishes on the menu yet',
  'card.delivery': 'Delivery', 'card.add': 'Add', 'card.unavailable': 'Unavailable', 'card.feeLine': 'Delivery fee',
  'cart.empty': 'Your cart is empty', 'cart.title': 'Cart', 'cart.clear': 'Clear cart', 'cart.bill': 'Bill details', 'cart.subtotal': 'Subtotal',
  'cart.fee': 'Delivery fee', 'cart.total': 'Total', 'cart.removeUnavailable': 'Remove unavailable items to continue.', 'cart.checkout': 'Proceed to checkout',
  'cart.loginToOrder': 'Please log in to order', 'cart.onlyCustomers': 'Only customers can order food',
  'cart.differentRest': 'Your cart has items from another restaurant. Clear it and add this item?',
  'co.address': 'Delivery address', 'co.fullAddress': 'Full address (house no, street, landmark)',
  'co.addressPh': 'Pick a point on the map, then edit the address here', 'co.summary': 'Order summary', 'co.pay': 'Pay now',
  'co.processing': 'Processing…', 'co.testOnly': 'Test payments only · no real money', 'co.pickLocation': 'Pick your delivery location on the map',
  'co.enterAddress': 'Enter your delivery address', 'co.nothing': 'Nothing to checkout', 'co.placed': 'Order placed!',
  'map.search': 'Search', 'map.myLocation': '📍 My location', 'map.searchPh': 'Search area or landmark', 'map.hint': 'Click the map or drag the pin to set the exact location.',
  'ord.my': 'My orders', 'ord.none': 'No orders yet', 'ord.orderSomething': 'Order something tasty', 'ord.notFound': 'Order not found',
  'ord.live': 'Live tracking', 'ord.map': 'Delivery map', 'ord.waiting': "Waiting for the rider's location…", 'ord.items': 'Items',
  'ord.totalPaid': 'Total paid', 'ord.deliveringTo': 'Delivering to', 'ord.timeline': 'Timeline', 'ord.paid': 'Payment successful. Your order has been placed!',
  'ord.partner': '{name} is your delivery partner', 'ord.order': 'Order',
  'status.placed': 'Order placed', 'status.preparing': 'Preparing', 'status.ready': 'Ready for pickup', 'status.out_for_delivery': 'Out for delivery', 'status.delivered': 'Delivered',
  'pay.test': 'TEST MODE · NO REAL MONEY', 'pay.card': '💳 Card', 'pay.upi': '📱 UPI', 'pay.cardNumber': 'Card number', 'pay.name': 'Name on card',
  'pay.fillCard': 'Fill test card', 'pay.upiId': 'UPI ID', 'pay.fillUpi': 'Fill test UPI ID', 'pay.pay': 'Pay ₹{amount}', 'pay.processing': 'Processing…',
  'pay.success': 'Payment successful', 'pay.placing': 'Placing your order…',
  'rider.available': 'Available orders', 'rider.none': 'No orders waiting', 'rider.live': 'New orders appear here live.', 'rider.accept': 'Accept order',
  'rider.accepted': 'Order accepted', 'rider.newOrder': '🔔 New order available!', 'rider.active': 'Active delivery', 'rider.noActive': 'No active delivery',
  'rider.fromTab': 'Accept an order from the Available tab.', 'rider.simulate': 'Simulate movement (demo)', 'rider.pickedUp': 'Picked up · Start delivery',
  'rider.markDelivered': 'Mark as delivered', 'rider.history': 'Delivery history', 'rider.done': '{n} deliveries completed', 'rider.noHistory': 'No deliveries yet',
  'rider.pickup': 'Pickup', 'rider.drop': 'Drop', 'rider.tabAvailable': '🔔 Available', 'rider.tabActive': '🛵 Active', 'rider.tabHistory': '📜 History',
  'admin.orders': '🧾 Orders', 'admin.restaurants': '🏪 Restaurants', 'admin.items': '🍕 Food items', 'admin.users': '👥 Users',
}

const hi = {
  'nav.restaurants': 'रेस्तरां', 'nav.orders': 'ऑर्डर', 'nav.login': 'लॉगिन', 'nav.signup': 'साइन अप',
  'nav.openPanel': 'पैनल खोलें', 'nav.searchPh': 'रेस्तरां या व्यंजन खोजें', 'nav.logout': 'लॉग आउट',
  'footer': 'Quickbites · कॉलेज प्रोजेक्ट',
  'auth.welcome': 'वापसी पर स्वागत है', 'auth.iam': 'मैं हूँ', 'auth.customer': '🍔 ग्राहक', 'auth.delivery': '🛵 डिलीवरी', 'auth.admin': '🛠️ एडमिन',
  'auth.email': 'ईमेल', 'auth.password': 'पासवर्ड', 'auth.forgot': 'पासवर्ड भूल गए?', 'auth.signin': 'साइन इन', 'auth.signingIn': 'साइन इन हो रहा है…',
  'auth.newHere': 'नए हैं?', 'auth.create': 'खाता बनाएँ', 'auth.createYour': 'अपना खाता बनाएँ', 'auth.customerTab': 'ग्राहक',
  'auth.deliveryTab': 'डिलीवरी पार्टनर', 'auth.fullName': 'पूरा नाम', 'auth.phone': 'फ़ोन', 'auth.passwordMin': 'पासवर्ड (कम से कम 6)',
  'auth.signup': 'साइन अप', 'auth.creating': 'बन रहा है…', 'auth.already': 'पहले से पंजीकृत हैं?',
  'auth.reset': 'पासवर्ड रीसेट करें', 'auth.step': 'चरण {n} / 3', 'auth.regEmail': 'पंजीकृत ईमेल', 'auth.sendOtp': 'OTP भेजें',
  'auth.enterOtp': 'इस पते पर भेजा गया 6 अंकों का OTP दर्ज करें', 'auth.verifyOtp': 'OTP सत्यापित करें', 'auth.resendIn': '{n} सेकंड में दोबारा भेजें', 'auth.resend': 'OTP दोबारा भेजें',
  'auth.newPassword': 'नया पासवर्ड', 'auth.update': 'पासवर्ड बदलें', 'auth.back': 'साइन इन पर वापस जाएँ',
  'home.title': 'भूख लगी है? खाना तेज़ी से पाएँ।', 'home.sub': 'अपने पसंदीदा रेस्तरां से ऑर्डर करें और नक्शे पर लाइव डिलीवरी ट्रैक करें।',
  'home.browse': 'रेस्तरां देखें', 'home.near': 'आपके पास के रेस्तरां', 'home.none': 'अभी कोई रेस्तरां नहीं', 'home.popular': 'लोकप्रिय व्यंजन',
  'rest.all': 'सभी रेस्तरां', 'rest.results': '“{q}” के नतीजे', 'rest.search': 'खोजें…', 'rest.none': 'कोई रेस्तरां नहीं मिला',
  'rest.dishes': 'मिलते-जुलते व्यंजन', 'rest.notFound': 'रेस्तरां नहीं मिला', 'rest.back': 'रेस्तरां पर वापस जाएँ', 'rest.noDishes': 'मेन्यू में अभी कोई व्यंजन नहीं',
  'card.delivery': 'डिलीवरी', 'card.add': 'जोड़ें', 'card.unavailable': 'उपलब्ध नहीं', 'card.feeLine': 'डिलीवरी शुल्क',
  'cart.empty': 'आपकी कार्ट खाली है', 'cart.title': 'कार्ट', 'cart.clear': 'कार्ट खाली करें', 'cart.bill': 'बिल का विवरण', 'cart.subtotal': 'उप-योग',
  'cart.fee': 'डिलीवरी शुल्क', 'cart.total': 'कुल', 'cart.removeUnavailable': 'आगे बढ़ने के लिए अनुपलब्ध आइटम हटाएँ।', 'cart.checkout': 'चेकआउट पर जाएँ',
  'cart.loginToOrder': 'ऑर्डर करने के लिए लॉगिन करें', 'cart.onlyCustomers': 'केवल ग्राहक खाना ऑर्डर कर सकते हैं',
  'cart.differentRest': 'आपकी कार्ट में दूसरे रेस्तरां के आइटम हैं। उसे खाली करके यह आइटम जोड़ें?',
  'co.address': 'डिलीवरी का पता', 'co.fullAddress': 'पूरा पता (मकान नं., गली, लैंडमार्क)',
  'co.addressPh': 'नक्शे पर जगह चुनें, फिर यहाँ पता बदलें', 'co.summary': 'ऑर्डर सारांश', 'co.pay': 'अभी भुगतान करें',
  'co.processing': 'प्रोसेस हो रहा है…', 'co.testOnly': 'केवल टेस्ट भुगतान · असली पैसे नहीं', 'co.pickLocation': 'नक्शे पर अपनी डिलीवरी की जगह चुनें',
  'co.enterAddress': 'अपना डिलीवरी पता दर्ज करें', 'co.nothing': 'चेकआउट के लिए कुछ नहीं', 'co.placed': 'ऑर्डर हो गया!',
  'map.search': 'खोजें', 'map.myLocation': '📍 मेरी लोकेशन', 'map.searchPh': 'इलाका या लैंडमार्क खोजें', 'map.hint': 'सटीक जगह के लिए नक्शे पर क्लिक करें या पिन खींचें।',
  'ord.my': 'मेरे ऑर्डर', 'ord.none': 'अभी कोई ऑर्डर नहीं', 'ord.orderSomething': 'कुछ स्वादिष्ट ऑर्डर करें', 'ord.notFound': 'ऑर्डर नहीं मिला',
  'ord.live': 'लाइव ट्रैकिंग', 'ord.map': 'डिलीवरी का नक्शा', 'ord.waiting': 'राइडर की लोकेशन का इंतज़ार…', 'ord.items': 'आइटम',
  'ord.totalPaid': 'कुल भुगतान', 'ord.deliveringTo': 'डिलीवरी का पता', 'ord.timeline': 'समयरेखा', 'ord.paid': 'भुगतान सफल। आपका ऑर्डर हो गया है!',
  'ord.partner': '{name} आपके डिलीवरी पार्टनर हैं', 'ord.order': 'ऑर्डर',
  'status.placed': 'ऑर्डर हो गया', 'status.preparing': 'तैयार हो रहा है', 'status.ready': 'पिकअप के लिए तैयार', 'status.out_for_delivery': 'डिलीवरी के लिए निकला', 'status.delivered': 'डिलीवर हो गया',
  'pay.test': 'टेस्ट मोड · असली पैसे नहीं', 'pay.card': '💳 कार्ड', 'pay.upi': '📱 UPI', 'pay.cardNumber': 'कार्ड नंबर', 'pay.name': 'कार्ड पर नाम',
  'pay.fillCard': 'टेस्ट कार्ड भरें', 'pay.upiId': 'UPI आईडी', 'pay.fillUpi': 'टेस्ट UPI आईडी भरें', 'pay.pay': '₹{amount} चुकाएँ', 'pay.processing': 'प्रोसेस हो रहा है…',
  'pay.success': 'भुगतान सफल', 'pay.placing': 'आपका ऑर्डर लगाया जा रहा है…',
  'rider.available': 'उपलब्ध ऑर्डर', 'rider.none': 'कोई ऑर्डर इंतज़ार में नहीं', 'rider.live': 'नए ऑर्डर यहाँ लाइव दिखेंगे।', 'rider.accept': 'ऑर्डर स्वीकार करें',
  'rider.accepted': 'ऑर्डर स्वीकार हुआ', 'rider.newOrder': '🔔 नया ऑर्डर उपलब्ध है!', 'rider.active': 'चालू डिलीवरी', 'rider.noActive': 'कोई चालू डिलीवरी नहीं',
  'rider.fromTab': 'उपलब्ध टैब से कोई ऑर्डर स्वीकार करें।', 'rider.simulate': 'मूवमेंट सिमुलेट करें (डेमो)', 'rider.pickedUp': 'उठा लिया · डिलीवरी शुरू करें',
  'rider.markDelivered': 'डिलीवर हुआ चिह्नित करें', 'rider.history': 'डिलीवरी इतिहास', 'rider.done': '{n} डिलीवरी पूरी', 'rider.noHistory': 'अभी कोई डिलीवरी नहीं',
  'rider.pickup': 'पिकअप', 'rider.drop': 'ड्रॉप', 'rider.tabAvailable': '🔔 उपलब्ध', 'rider.tabActive': '🛵 चालू', 'rider.tabHistory': '📜 इतिहास',
  'admin.orders': '🧾 ऑर्डर', 'admin.restaurants': '🏪 रेस्तरां', 'admin.items': '🍕 खाद्य आइटम', 'admin.users': '👥 उपयोगकर्ता',
}

const te = {
  'nav.restaurants': 'రెస్టారెంట్లు', 'nav.orders': 'ఆర్డర్లు', 'nav.login': 'లాగిన్', 'nav.signup': 'సైన్ అప్',
  'nav.openPanel': 'ప్యానెల్ తెరవండి', 'nav.searchPh': 'రెస్టారెంట్లు లేదా వంటకాలు వెతకండి', 'nav.logout': 'లాగ్ అవుట్',
  'footer': 'Quickbites · కాలేజ్ ప్రాజెక్ట్',
  'auth.welcome': 'తిరిగి స్వాగతం', 'auth.iam': 'నేను', 'auth.customer': '🍔 కస్టమర్', 'auth.delivery': '🛵 డెలివరీ', 'auth.admin': '🛠️ అడ్మిన్',
  'auth.email': 'ఇమెయిల్', 'auth.password': 'పాస్‌వర్డ్', 'auth.forgot': 'పాస్‌వర్డ్ మర్చిపోయారా?', 'auth.signin': 'సైన్ ఇన్', 'auth.signingIn': 'సైన్ ఇన్ అవుతోంది…',
  'auth.newHere': 'కొత్తవారా?', 'auth.create': 'ఖాతా సృష్టించండి', 'auth.createYour': 'మీ ఖాతాను సృష్టించండి', 'auth.customerTab': 'కస్టమర్',
  'auth.deliveryTab': 'డెలివరీ పార్టనర్', 'auth.fullName': 'పూర్తి పేరు', 'auth.phone': 'ఫోన్', 'auth.passwordMin': 'పాస్‌వర్డ్ (కనీసం 6)',
  'auth.signup': 'సైన్ అప్', 'auth.creating': 'సృష్టిస్తోంది…', 'auth.already': 'ఇప్పటికే నమోదు చేసుకున్నారా?',
  'auth.reset': 'పాస్‌వర్డ్ రీసెట్ చేయండి', 'auth.step': 'దశ {n} / 3', 'auth.regEmail': 'నమోదు చేసిన ఇమెయిల్', 'auth.sendOtp': 'OTP పంపండి',
  'auth.enterOtp': 'ఈ చిరునామాకు పంపిన 6 అంకెల OTP నమోదు చేయండి', 'auth.verifyOtp': 'OTP ధృవీకరించండి', 'auth.resendIn': '{n} సెకన్లలో మళ్లీ పంపండి', 'auth.resend': 'OTP మళ్లీ పంపండి',
  'auth.newPassword': 'కొత్త పాస్‌వర్డ్', 'auth.update': 'పాస్‌వర్డ్ మార్చండి', 'auth.back': 'సైన్ ఇన్‌కి తిరిగి వెళ్లండి',
  'home.title': 'ఆకలిగా ఉందా? ఆహారాన్ని వేగంగా పొందండి.', 'home.sub': 'మీకు నచ్చిన రెస్టారెంట్ల నుండి ఆర్డర్ చేసి, మ్యాప్‌లో డెలివరీని లైవ్‌గా ట్రాక్ చేయండి.',
  'home.browse': 'రెస్టారెంట్లు చూడండి', 'home.near': 'మీ దగ్గరి రెస్టారెంట్లు', 'home.none': 'ఇంకా రెస్టారెంట్లు లేవు', 'home.popular': 'ప్రసిద్ధ వంటకాలు',
  'rest.all': 'అన్ని రెస్టారెంట్లు', 'rest.results': '“{q}” ఫలితాలు', 'rest.search': 'వెతకండి…', 'rest.none': 'రెస్టారెంట్లు దొరకలేదు',
  'rest.dishes': 'సరిపోలే వంటకాలు', 'rest.notFound': 'రెస్టారెంట్ దొరకలేదు', 'rest.back': 'రెస్టారెంట్లకు తిరిగి వెళ్లండి', 'rest.noDishes': 'మెనూలో ఇంకా వంటకాలు లేవు',
  'card.delivery': 'డెలివరీ', 'card.add': 'జోడించండి', 'card.unavailable': 'అందుబాటులో లేదు', 'card.feeLine': 'డెలివరీ ఛార్జీ',
  'cart.empty': 'మీ కార్ట్ ఖాళీగా ఉంది', 'cart.title': 'కార్ట్', 'cart.clear': 'కార్ట్ ఖాళీ చేయండి', 'cart.bill': 'బిల్ వివరాలు', 'cart.subtotal': 'ఉప మొత్తం',
  'cart.fee': 'డెలివరీ ఛార్జీ', 'cart.total': 'మొత్తం', 'cart.removeUnavailable': 'కొనసాగడానికి అందుబాటులో లేని వస్తువులను తొలగించండి.', 'cart.checkout': 'చెక్అవుట్‌కు వెళ్లండి',
  'cart.loginToOrder': 'ఆర్డర్ చేయడానికి లాగిన్ అవ్వండి', 'cart.onlyCustomers': 'కస్టమర్లు మాత్రమే ఆహారం ఆర్డర్ చేయగలరు',
  'cart.differentRest': 'మీ కార్ట్‌లో మరో రెస్టారెంట్ వస్తువులు ఉన్నాయి. దాన్ని ఖాళీ చేసి ఈ వస్తువును జోడించాలా?',
  'co.address': 'డెలివరీ చిరునామా', 'co.fullAddress': 'పూర్తి చిరునామా (ఇంటి నంబర్, వీధి, ల్యాండ్‌మార్క్)',
  'co.addressPh': 'మ్యాప్‌లో ఒక చోటును ఎంచుకుని, ఇక్కడ చిరునామాను సవరించండి', 'co.summary': 'ఆర్డర్ సారాంశం', 'co.pay': 'ఇప్పుడు చెల్లించండి',
  'co.processing': 'ప్రాసెస్ అవుతోంది…', 'co.testOnly': 'టెస్ట్ చెల్లింపులు మాత్రమే · నిజమైన డబ్బు కాదు', 'co.pickLocation': 'మ్యాప్‌లో మీ డెలివరీ స్థానాన్ని ఎంచుకోండి',
  'co.enterAddress': 'మీ డెలివరీ చిరునామా నమోదు చేయండి', 'co.nothing': 'చెక్అవుట్ చేయడానికి ఏమీ లేదు', 'co.placed': 'ఆర్డర్ చేయబడింది!',
  'map.search': 'వెతకండి', 'map.myLocation': '📍 నా లొకేషన్', 'map.searchPh': 'ప్రాంతం లేదా ల్యాండ్‌మార్క్ వెతకండి', 'map.hint': 'ఖచ్చితమైన స్థానం కోసం మ్యాప్‌పై క్లిక్ చేయండి లేదా పిన్‌ను లాగండి.',
  'ord.my': 'నా ఆర్డర్లు', 'ord.none': 'ఇంకా ఆర్డర్లు లేవు', 'ord.orderSomething': 'రుచికరమైనది ఆర్డర్ చేయండి', 'ord.notFound': 'ఆర్డర్ దొరకలేదు',
  'ord.live': 'లైవ్ ట్రాకింగ్', 'ord.map': 'డెలివరీ మ్యాప్', 'ord.waiting': 'రైడర్ లొకేషన్ కోసం వేచి ఉంది…', 'ord.items': 'వస్తువులు',
  'ord.totalPaid': 'మొత్తం చెల్లించినది', 'ord.deliveringTo': 'డెలివరీ చిరునామా', 'ord.timeline': 'టైమ్‌లైన్', 'ord.paid': 'చెల్లింపు విజయవంతమైంది. మీ ఆర్డర్ చేయబడింది!',
  'ord.partner': '{name} మీ డెలివరీ పార్టనర్', 'ord.order': 'ఆర్డర్',
  'status.placed': 'ఆర్డర్ చేయబడింది', 'status.preparing': 'తయారవుతోంది', 'status.ready': 'పికప్‌కు సిద్ధం', 'status.out_for_delivery': 'డెలివరీకి బయలుదేరింది', 'status.delivered': 'డెలివరీ అయింది',
  'pay.test': 'టెస్ట్ మోడ్ · నిజమైన డబ్బు కాదు', 'pay.card': '💳 కార్డ్', 'pay.upi': '📱 UPI', 'pay.cardNumber': 'కార్డ్ నంబర్', 'pay.name': 'కార్డ్‌పై పేరు',
  'pay.fillCard': 'టెస్ట్ కార్డ్ నింపండి', 'pay.upiId': 'UPI ఐడి', 'pay.fillUpi': 'టెస్ట్ UPI ఐడి నింపండి', 'pay.pay': '₹{amount} చెల్లించండి', 'pay.processing': 'ప్రాసెస్ అవుతోంది…',
  'pay.success': 'చెల్లింపు విజయవంతమైంది', 'pay.placing': 'మీ ఆర్డర్ చేస్తున్నాము…',
  'rider.available': 'అందుబాటులో ఉన్న ఆర్డర్లు', 'rider.none': 'ఆర్డర్లు ఏవీ వేచి లేవు', 'rider.live': 'కొత్త ఆర్డర్లు ఇక్కడ లైవ్‌గా కనిపిస్తాయి.', 'rider.accept': 'ఆర్డర్ అంగీకరించండి',
  'rider.accepted': 'ఆర్డర్ అంగీకరించబడింది', 'rider.newOrder': '🔔 కొత్త ఆర్డర్ అందుబాటులో ఉంది!', 'rider.active': 'కొనసాగుతున్న డెలివరీ', 'rider.noActive': 'కొనసాగుతున్న డెలివరీ లేదు',
  'rider.fromTab': 'అందుబాటులో ఉన్న ట్యాబ్ నుండి ఆర్డర్ అంగీకరించండి.', 'rider.simulate': 'కదలికను సిమ్యులేట్ చేయండి (డెమో)', 'rider.pickedUp': 'తీసుకున్నాను · డెలివరీ ప్రారంభించండి',
  'rider.markDelivered': 'డెలివరీ అయినట్లు గుర్తించండి', 'rider.history': 'డెలివరీ చరిత్ర', 'rider.done': '{n} డెలివరీలు పూర్తయ్యాయి', 'rider.noHistory': 'ఇంకా డెలివరీలు లేవు',
  'rider.pickup': 'పికప్', 'rider.drop': 'డ్రాప్', 'rider.tabAvailable': '🔔 అందుబాటులో', 'rider.tabActive': '🛵 కొనసాగుతున్నవి', 'rider.tabHistory': '📜 చరిత్ర',
  'admin.orders': '🧾 ఆర్డర్లు', 'admin.restaurants': '🏪 రెస్టారెంట్లు', 'admin.items': '🍕 ఆహార వస్తువులు', 'admin.users': '👥 వినియోగదారులు',
}

const DICTS = { en, hi, te }
const Ctx = createContext({ lang: 'en', setLang: () => {}, t: (k) => en[k] || k })

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('lang')
    return DICTS[saved] ? saved : 'en'
  })
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const setLang = useCallback((l) => { localStorage.setItem('lang', l); setLangState(l) }, [])
  const t = useCallback((key, vars = {}) => {
    const s = DICTS[lang][key] ?? en[key] ?? key
    return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`))
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useT = () => useContext(Ctx)

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useT()
  return (
    <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)}
      className={`rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm outline-none focus:border-brand-500 ${className}`}>
      {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
    </select>
  )
}
