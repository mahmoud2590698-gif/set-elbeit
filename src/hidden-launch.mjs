// Tools hidden from the public site for the first launch (2026-12-29).
// Distinct from RETIRED: these stay in the catalogue, engine, and ledgers.
// Unhide one tool later by deleting its line from this list.
// Source: qa/completion/scope.json state "external" (24 blockers: live service or specialist review).
export const HIDDEN_FOR_LAUNCH = {
  25: 'external: live YouTube description fetch needs a published service and API key',
  29: 'external: allergy recipe approval needs a specialist review',
  92: 'external: live supermarket basket prices need store APIs',
  103: 'external: live store price or meter source is unavailable',
  110: 'external: medicine names and local prices need pharmacist approval',
  120: 'external: automatic official price-notice tracking needs a live source',
  140: 'external: Arabic dictation needs a local ar-EG speech pack on the device',
  181: 'external: final vaccine-dose approval needs documented specialist review',
  188: 'external: allergen alternatives and individual plans need specialist review',
  189: 'external: age-based medicine list needs pharmacist approval',
  213: 'external: current school-application calendars need an official live table',
  231: 'external: actual transfer to the student needs an approved payment provider',
  426: 'external: live prepaid-meter reading needs the meter source',
  468: 'external: illness meal content needs nutritionist or physician approval',
  481: 'external: Arabic pregnancy guidance needs specialist review before it is treated as approved',
  543: 'external: no approved unified postpartum walking-distance table',
  544: 'external: ready back-pain routine needs clinical approval',
  772: 'external: inheritance explanation by country of use needs a specialist',
  773: 'external: legal and religious will review in the country of use is unfinished',
  825: 'external: permanent club accounts need hosted identity and durable storage',
  851: 'external: speech-therapy exercises need a speech specialist review',
  866: 'external: remaining WhatsApp claims need specialist referral',
  927: 'external: live lab-branch prices need the lab source itself',
  933: 'external: live doctor duty status needs the hospital source',
};
