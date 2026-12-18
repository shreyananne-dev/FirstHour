/* FirstHour content. Edit this file to change the wording, steps or quiz. */

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  act: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  evidence: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  report: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  library: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  practice: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  checkup: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  rights: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>'
};

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', title: 'Dashboard', icon: 'dashboard' },
  { id: 'act', label: 'Act now', title: 'Act now: your first-hour plan', icon: 'act' },
  { id: 'evidence', label: 'Evidence locker', title: 'Evidence locker', icon: 'evidence' },
  { id: 'report', label: 'Report pack', title: 'Report pack', icon: 'report' },
  { id: 'library', label: 'Scam library', title: 'Scam library', icon: 'library' },
  { id: 'practice', label: 'Spot the scam', title: 'Spot the scam: practice', icon: 'practice' },
  { id: 'checkup', label: 'Safety check-up', title: 'Safety check-up', icon: 'checkup' },
  { id: 'rights', label: 'Rights and help', title: 'Your rights and where to get help', icon: 'rights' }
];

const LINKS = {
  portal: 'https://cybercrime.gov.in',
  sanchar: 'https://sancharsaathi.gov.in',
  chakshu: 'https://sancharsaathi.gov.in/sfc/',
  rbiRelease: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=63011',
  rbi2017: 'https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11040&Mode=0',
  rbiComplaints: 'https://www.rbi.org.in/Scripts/Complaints.aspx'
};

const TYPES = {
  upi:     { label: 'UPI, QR or payment-request scam', emoji: '💸', blurb: 'You paid or approved a request.' },
  card:    { label: 'Card or net-banking fraud', emoji: '💳', blurb: 'Money left without your approval.' },
  kyc:     { label: 'Fake bank, KYC or customer-care call', emoji: '📞', blurb: 'A caller or link pretended to be your bank.' },
  invest:  { label: 'Fake investment, trading or job scheme', emoji: '📈', blurb: 'You deposited money for returns or tasks.' },
  arrest:  { label: '"Digital arrest" or fake officer', emoji: '🚨', blurb: 'Someone posed as police or an agency.' },
  remote:  { label: 'Remote-access or screen-sharing app', emoji: '🖥️', blurb: 'You installed an app at their request.' },
  loanapp: { label: 'Loan app threats or harassment', emoji: '📱', blurb: 'An app is threatening or shaming you.' },
  account: { label: 'Hacked social media, WhatsApp or email', emoji: '🔑', blurb: 'Someone took over your account.' },
  sextort: { label: 'Sextortion or blackmail', emoji: '🛡️', blurb: 'Someone is threatening to share images.' },
  other:   { label: 'Something else', emoji: '❓', blurb: 'Another online fraud or cyber crime.' }
};

const PHASES = [
  { id: 'p0', label: 'Right now', sub: '0 to 10 minutes' },
  { id: 'p1', label: 'Next 30 minutes', sub: 'Secure and save proof' },
  { id: 'p2', label: 'Within the hour', sub: 'Report officially' },
  { id: 'p3', label: 'Today', sub: 'Close the gaps' },
  { id: 'p4', label: 'Next few days', sub: 'Follow up' }
];

const CATS = { secure: 'Secure', report: 'Report', evidence: 'Evidence' };

/* types: only for these case types. when: extra condition. */
const STEPS = [
  { id: 'stop', phase: 'p0', cat: 'secure', title: "Stop. Don't pay, don't share, don't argue.",
    text: "Do not send more money, OTPs, PINs or passwords. Do not call back the number that contacted you. Scammers often phone again as 'police' or 'recovery agents'." },
  { id: 'danger', phase: 'p0', cat: 'secure', types: ['sextort', 'arrest', 'loanapp'], title: 'If you feel unsafe, call 112',
    text: 'If anyone threatens to harm you or your family, or you fear for your safety, call the emergency number 112 first.',
    actions: [{ label: 'Call 112', href: 'tel:112' }] },
  { id: 'remote', phase: 'p0', cat: 'secure', types: ['remote'], title: 'Disconnect and remove the remote-access app',
    text: 'Switch off Wi-Fi and mobile data, then uninstall the screen-sharing app they asked you to install (for example AnyDesk, TeamViewer or QuickSupport). Do not use banking apps on this phone until it is checked.' },
  { id: 'arrest', phase: 'p0', cat: 'secure', types: ['arrest'], title: 'End the call. Real agencies do not arrest people on video calls',
    text: 'Police and government agencies do not arrest people, or ask for money, over WhatsApp or video calls. Do not pay any "bail", "verification" or "security deposit".' },
  { id: 'nopay', phase: 'p0', cat: 'secure', types: ['sextort'], title: 'Do not pay, and do not send more photos or videos',
    text: 'Paying rarely stops the demands, and the blackmailer usually asks for more. You are not at fault. Keep all messages as proof.' },
  { id: 'bankcall', phase: 'p0', cat: 'report', when: c => c.lostMoney, title: "Call your bank's fraud helpline and block your card, UPI and net banking",
    text: "Use the number printed on your card or inside your bank's official app, never a number given by the caller or found in an advert. Ask them to block the payment instruments and flag the transaction. Write down the complaint reference number." },
  { id: 'call1930', phase: 'p0', cat: 'report', when: c => c.lostMoney, title: 'Call 1930, the national cyber fraud helpline',
    text: "Have ready the transaction ID or UTR, the amount, the date and time, and the fraudster's account or UPI ID. Note the acknowledgement number. Call as fast as you can, and still call if time has passed.",
    actions: [{ label: 'Call 1930', href: 'tel:1930', primary: true }] },

  { id: 'passwords', phase: 'p1', cat: 'secure', title: 'Change passwords and PINs from a safe device',
    text: 'Start with your email, then banking and UPI apps. Use a different device if your phone may be infected. Turn on two-step verification and sign out of all other devices.' },
  { id: 'screens', phase: 'p1', cat: 'evidence', title: 'Take screenshots before you block or delete anything',
    text: 'Capture chats, call logs, payment confirmations, profiles, links and app pages. Do not delete messages. After you have saved proof, you may block the contact.',
    actions: [{ label: 'Open evidence locker', page: 'evidence' }] },
  { id: 'txnids', phase: 'p1', cat: 'evidence', when: c => c.lostMoney, title: 'Write down every transaction ID',
    text: "Open your payment app or bank statement and note each UTR or transaction ID, the amount, the date and time, and the receiving account or UPI ID.",
    actions: [{ label: 'Save them in the locker', page: 'evidence' }] },
  { id: 'recover', phase: 'p1', cat: 'secure', types: ['account'], title: "Recover your account through the platform's official recovery page",
    text: 'Secure your email first, then use the official "forgot password" or "hacked account" page of the app. Never pay anyone who offers to recover an account.' },

  { id: 'portal', phase: 'p2', cat: 'report', title: 'File your complaint on cybercrime.gov.in',
    text: 'For money lost, official guidance asks you to register the complaint on the portal soon after calling 1930, using the acknowledgement number sent to you by SMS. For other crimes, choose the category that matches.',
    actions: [{ label: 'Open the portal', href: LINKS.portal, primary: true }, { label: 'Prepare my report pack', page: 'report' }] },
  { id: 'timeline', phase: 'p2', cat: 'evidence', title: 'Write the timeline while you remember it',
    text: 'Note who contacted you, how, what they said, what you did and when. The report pack turns your notes into a clear summary.',
    actions: [{ label: 'Open report pack', page: 'report' }] },
  { id: 'chakshu', phase: 'p2', cat: 'report', types: ['upi', 'card', 'kyc', 'invest', 'arrest', 'loanapp', 'sextort', 'other'], title: 'Report the scam number or message on Chakshu',
    text: "Chakshu, on the government's Sanchar Saathi portal, is for suspicious calls, SMS and WhatsApp messages received in the last 30 days. If money is already lost, 1930 and the cybercrime portal are your main route.",
    actions: [{ label: 'Open Chakshu', href: LINKS.chakshu }] },
  { id: 'platform', phase: 'p2', cat: 'report', types: ['sextort', 'account', 'loanapp'], title: 'Report the profile, account or app to the platform',
    text: 'Use the in-app report option for the profile, chat or app listing. Keep your screenshots first.' },

  { id: 'family', phase: 'p3', cat: 'secure', title: 'Warn your family and close contacts',
    text: 'Fraudsters often target the same circle next. Ask relatives not to send money or share OTPs, and to call you on your known number to check any urgent request.' },
  { id: 'alerts', phase: 'p3', cat: 'secure', when: c => c.lostMoney || c.type === 'account', title: 'Turn on alerts and lower your limits',
    text: 'Switch on SMS and email alerts for every transaction, and set low UPI and card limits until you are sure everything is safe.' },
  { id: 'sim', phase: 'p3', cat: 'secure', types: ['kyc', 'invest', 'arrest', 'remote', 'other', 'card'], title: 'Check which mobile connections are in your name',
    text: 'The Sanchar Saathi portal lets you see the SIM connections registered with your ID, and report any that you do not use.',
    actions: [{ label: 'Open Sanchar Saathi', href: LINKS.sanchar }] },
  { id: 'others', phase: 'p3', cat: 'secure', when: c => c.lostMoney, title: 'Check your other accounts, cards and loans',
    text: 'Look for unknown transactions, new devices, new loans or card requests. Report anything you do not recognise to the bank at once.' },
  { id: 'loanapp', phase: 'p3', cat: 'secure', types: ['loanapp'], title: 'Uninstall the app and remove its permissions',
    text: 'Remove the app and take back access to your contacts, gallery and storage. Keep screenshots of every threat. Do not give in to threats; report them.' },

  { id: 'followup', phase: 'p4', cat: 'report', title: 'Follow up and keep every reference number',
    text: 'Keep your bank complaint number, 1930 acknowledgement and portal acknowledgement together. Send the written message to your bank, ask for the outcome in writing and follow up if there is no reply.',
    actions: [{ label: 'Open report pack', page: 'report' }] },
  { id: 'rights', phase: 'p4', cat: 'report', when: c => c.lostMoney, title: 'Check your rights with your bank',
    text: 'RBI rules decide when a bank must refund a fraudulent electronic transaction, and they are changing on 1 January 2027. Read which rules apply to your date.',
    actions: [{ label: 'See which rules apply', page: 'rights' }] },
  { id: 'recoveryscam', phase: 'p4', cat: 'secure', title: "Beware of 'recovery agents'",
    text: 'Anyone who calls or messages offering to get your money back for a fee is very likely another scammer. Use only official channels.' },
  { id: 'care', phase: 'p4', cat: 'secure', title: 'Look after yourself',
    text: 'Being cheated can leave you embarrassed, angry or anxious. It is not your fault, and clever people are caught every day. Talk to someone you trust.' }
];

const EVIDENCE = [
  { id: 'chats', label: 'Screenshots of every chat or message', hint: 'WhatsApp, SMS, Telegram, email. Include the sender number and date.' },
  { id: 'calls', label: 'Call log screenshots', hint: 'Numbers, dates, times and how long each call lasted.' },
  { id: 'payments', label: 'Payment confirmations', hint: 'The success screen or SMS for each payment.' },
  { id: 'statement', label: 'Bank or UPI statement', hint: 'Showing the fraudulent transactions.' },
  { id: 'profile', label: 'Fraudster profile, website or app page', hint: 'Screenshot the page and copy its link before it disappears.' },
  { id: 'docs', label: 'Any documents or ID they sent', hint: 'Fake letters, ID cards, receipts, QR codes.' },
  { id: 'apps', label: 'Names of apps or links they asked you to install', hint: 'Do not forward them. Note the name and where it came from.' }
];

const SCAMS = [
  { id: 'upi', group: 'Money', emoji: '💸', title: 'UPI and QR "receive money" scam',
    summary: 'You are told to scan a QR code or approve a request to receive money.',
    how: ['A buyer or "refund agent" sends a QR code or a collect request.', 'You are asked to enter your UPI PIN "to receive" the money.', 'The PIN approves a payment out of your account instead.'],
    flags: ['Any request to enter your PIN to receive money', 'Pressure to act fast', 'A "wrong transfer" followed by a demand to send it back'],
    now: ['Call your bank and 1930 straight away', 'Block UPI and cards', 'Note the transaction IDs'],
    never: ['Enter your UPI PIN to receive money', 'Scan a QR code someone sends to "receive" payment', 'Pay back a "wrong transfer" without checking your bank statement'] },
  { id: 'kyc', group: 'Calls', emoji: '📞', title: 'Fake bank, KYC or customer-care call',
    summary: 'A caller or message says your account will be blocked unless you update details.',
    how: ['An SMS or call claims your KYC has expired or your account is frozen.', 'You are sent to a fake website or told to share an OTP.', 'The fraudster then empties the account or takes a loan.'],
    flags: ['Threats of blocking or disconnection today', 'A link to "update KYC"', 'A customer-care number from an advert or search result'],
    now: ['Hang up and call the number on your card or official app', 'Report the message on Chakshu', 'Change your passwords'],
    never: ['Share an OTP, PIN or CVV with anyone', 'Click links in KYC messages', 'Trust numbers found in ads or maps'] },
  { id: 'arrest', group: 'Calls', emoji: '🚨', title: '"Digital arrest" and fake officers',
    summary: 'Callers pose as police, customs or a court and demand money over a video call.',
    how: ['They claim a parcel with drugs, or a case against you.', 'You are kept on a video call and told not to tell anyone.', 'You are told to move money to a "safe account" to prove innocence.'],
    flags: ['An officer on WhatsApp or video call', 'Orders to stay on the line and keep it secret', 'Any payment demand'],
    now: ['End the call', 'Call 1930 if you paid', 'Tell a family member'],
    never: ['Pay bail, fines or deposits to a caller', 'Stay on a video call under threat', 'Share your documents or screen'] },
  { id: 'invest', group: 'Money', emoji: '📈', title: 'Fake investment, trading and job schemes',
    summary: 'You are promised high returns or easy daily income for small tasks.',
    how: ['You are added to a group with "successful investors".', 'Early small payouts build trust.', 'Larger deposits follow, then withdrawals are blocked unless you pay "tax" or "fees".'],
    flags: ['Guaranteed or very high returns', 'Pressure to deposit more', 'Fees to withdraw your own money'],
    now: ['Stop all deposits', 'Screenshot the platform and the account details', 'Call 1930'],
    never: ['Pay fees to unlock withdrawals', 'Trust strangers who add you to groups', 'Share OTPs or screens'] },
  { id: 'remote', group: 'Apps', emoji: '🖥️', title: 'Remote-access and screen-sharing apps',
    summary: 'A "support agent" asks you to install an app so they can "fix" a problem.',
    how: ['You search for a helpline and call a fake number.', 'They ask you to install a screen-sharing app.', 'They watch your screen and move money from your banking apps.'],
    flags: ['Anyone asking you to install an app during a call', 'Requests to open your banking app while sharing the screen'],
    now: ['Turn off internet and uninstall the app', 'Call your bank and 1930', 'Change passwords from another device'],
    never: ['Install apps at a stranger\'s request', 'Open banking apps while screen sharing'] },
  { id: 'loanapp', group: 'Apps', emoji: '📱', title: 'Instant loan app threats',
    summary: 'A loan app takes your contacts and photos, then threatens or shames you.',
    how: ['The app asks for contacts, gallery and storage access.', 'Small loans come with huge charges.', 'Agents send abusive messages to you and your contacts.'],
    flags: ['An app that wants access to your contacts or photos', 'Short repayment deadlines and hidden charges', 'Threats to message your contacts'],
    now: ['Uninstall the app and remove permissions', 'Keep screenshots of every threat', 'Report on cybercrime.gov.in'],
    never: ['Give in to threats', 'Borrow from one app to repay another', 'Allow access to contacts or photos'] },
  { id: 'sextort', group: 'Personal safety', emoji: '🛡️', title: 'Sextortion and blackmail',
    summary: 'Someone threatens to share private images or videos unless you pay.',
    how: ['A friendly stranger moves the chat to video.', 'Images or recordings are captured.', 'You are threatened with exposure unless you pay.'],
    flags: ['A new contact who moves quickly to intimate chat', 'Threats to send material to your contacts'],
    now: ['Do not pay and do not send more', 'Screenshot everything', 'Report the profile and file a complaint', 'Call 112 if you feel unsafe'],
    never: ['Pay or send more images', 'Delete the chat before saving proof', 'Blame yourself. The blame is on the blackmailer.'] },
  { id: 'account', group: 'Personal safety', emoji: '🔑', title: 'Hacked WhatsApp, social media or email',
    summary: 'Someone takes over your account and asks your contacts for money.',
    how: ['A contact asks you to forward a "code" that they sent by mistake.', 'The code is your login OTP.', 'The account is then used to ask your friends for money.'],
    flags: ['Anyone asking you to forward a code', 'A "friend" asking for urgent money from a new number'],
    now: ['Recover the account with the official page', 'Warn your contacts', 'Turn on two-step verification'],
    never: ['Share a login code with anyone', 'Send money to a "friend" without a voice call'] },
  { id: 'parcel', group: 'Messages', emoji: '📦', title: 'Parcel and courier scams',
    summary: 'A message says a parcel is stuck and asks for a small fee, or for your details.',
    how: ['An SMS says your delivery failed.', 'The link opens a fake payment page.', 'Your card details are taken, or a "customs officer" calls next.'],
    flags: ['A delivery you did not order', 'A fee link from an unknown number'],
    now: ['Do not click', 'Report the message on Chakshu', 'Contact the courier on its official app'],
    never: ['Pay fees through links in messages', 'Share card details to "release" a parcel'] },
  { id: 'market', group: 'Money', emoji: '🛒', title: 'Marketplace buyer and seller scams',
    summary: 'A buyer or seller on a classifieds app pushes you to pay or "receive" in a strange way.',
    how: ['A "buyer" agrees at once and sends a payment request.', 'Or a "seller" asks for an advance and then vanishes.'],
    flags: ['No bargaining and instant agreement', 'Requests to move chat to WhatsApp', 'Advance payments to strangers'],
    now: ['Stop the deal', 'Call your bank if you paid', 'Report the listing'],
    never: ['Pay advances to strangers', 'Approve payment requests to receive money'] }
];

const QUIZ = [
  { id: 'q1', cat: 'Messages', channel: 'SMS', from: 'VM-KYCINF', scam: true,
    text: 'Dear customer, your account will be blocked today due to pending KYC. Update now: http://kyc-secure-update.example/login',
    why: 'A threat, a deadline and a link are the classic signs. Banks do not ask you to update KYC through links in SMS.' },
  { id: 'q2', cat: 'Messages', channel: 'SMS', from: 'Your bank', scam: false,
    text: 'Rs 450.00 debited from A/c XX1234 on 12-12-26 at Metro Mart. Not you? Call the number on the back of your card.',
    why: 'This is an information alert. It has no link, no threat, and tells you to use the number already on your card.' },
  { id: 'q3', cat: 'Calls', channel: 'Call', from: 'Unknown number', scam: true,
    text: '"This is the Cyber Crime branch. A parcel in your name contains illegal items. Stay on this video call or you will be arrested."',
    why: 'This is a "digital arrest" scam. Real agencies do not arrest people or take money over video calls.' },
  { id: 'q4', cat: 'Money', channel: 'WhatsApp', from: '+91 9XXXXXXXX1', scam: true,
    text: 'Sorry, I sent Rs 5,000 to you by mistake. Please send it back to this UPI ID right away.',
    why: 'Check your own bank statement first. Many "wrong transfer" stories are fake screenshots, or a trick to get you to approve a payment.' },
  { id: 'q5', cat: 'Messages', channel: 'SMS', from: 'ShopEasy', scam: false,
    text: '482913 is your OTP to log in to ShopEasy. Do not share it with anyone. Valid for 10 minutes.',
    why: 'It is safe only if you just tried to log in yourself. The danger comes when someone calls and asks you to read it out.' },
  { id: 'q6', cat: 'Money', channel: 'WhatsApp group', from: 'Earn Daily', scam: true,
    text: 'Earn Rs 3,000 every day by liking videos! Join our Telegram group. Start with a Rs 500 deposit to unlock tasks.',
    why: 'You never pay to get a job. Early small payouts are used to make you deposit much larger amounts.' },
  { id: 'q7', cat: 'Messages', channel: 'WhatsApp', from: 'Unknown new number', scam: true,
    text: 'Hi, it is your friend Rohan. My phone broke so this is my new number. Urgent: please send Rs 10,000, I will return it tonight.',
    why: 'Treat it as a scam until you hear the real voice. Call your friend on the old number you already know.' },
  { id: 'q8', cat: 'Messages', channel: 'SMS', from: 'DLVRY-INFO', scam: true,
    text: 'Your package could not be delivered. Pay the Rs 25 redelivery fee here: http://track-parcel-fee.example',
    why: 'A small fee is the bait. The payment page steals your card details.' },
  { id: 'q9', cat: 'Calls', channel: 'Call', from: 'Unknown number', scam: true,
    text: '"Your electricity will be disconnected tonight because of an unpaid bill. Call this number now and pay through our helper."',
    why: 'Power utilities do not threaten same-night disconnection through unknown numbers. Check the official app or your bill.' },
  { id: 'q10', cat: 'Messages', channel: 'Email', from: 'Your bank', scam: false,
    text: 'We have updated our privacy policy. No action is needed from you. You can read it any time in our official app.',
    why: 'There is no link, no urgency and no request for details. If in doubt, open the official app yourself rather than the email.' }
];

const SAFETY = [
  { group: 'Payments', items: [
    { id: 's1', text: 'I never share my UPI PIN, OTP, CVV or card PIN with anyone' },
    { id: 's2', text: 'SMS and email alerts are on for every bank transaction' },
    { id: 's3', text: 'I have set sensible UPI and card limits' },
    { id: 's4', text: "I have saved my bank's official helpline from my card or app" } ] },
  { group: 'Accounts', items: [
    { id: 's5', text: 'My email has a strong, unique password' },
    { id: 's6', text: 'Two-step verification is on for email and WhatsApp' },
    { id: 's7', text: 'I do not reuse passwords on banking and social media' } ] },
  { group: 'Phone', items: [
    { id: 's8', text: 'I install apps only from official stores and never at a stranger\'s request' },
    { id: 's9', text: 'I checked the mobile connections issued in my name on Sanchar Saathi' },
    { id: 's10', text: 'My phone has a screen lock and automatic updates' } ] },
  { group: 'Habits', items: [
    { id: 's11', text: 'I verify urgent money requests with a voice call on a known number' },
    { id: 's12', text: 'I have saved 1930 and cybercrime.gov.in, and my family knows them too' } ] }
];