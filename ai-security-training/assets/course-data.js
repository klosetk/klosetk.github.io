window.COURSE_DATA = {
 "meta": {
  "title": "AI and You: Staying Vigilant in the Age of Synthetic Threats",
  "shortTitle": "AI Security Awareness",
  "passingScore": 80
 },
 "objectives": [
  {
   "id": "o1",
   "text": "Recognize why fluent writing and a familiar voice no longer mean a message is safe"
  },
  {
   "id": "o2",
   "text": "Verify any request for money, credentials, or data through a separate channel you already trusted"
  },
  {
   "id": "o3",
   "text": "Decide what may and may not go into an AI tool, at work and at home"
  },
  {
   "id": "o4",
   "text": "Spot an AI assistant acting on instructions it took from a document rather than from you"
  },
  {
   "id": "o5",
   "text": "Report a suspected AI-enabled incident through the correct channel within the same working day — including when you have already acted on it"
  }
 ],
 "assessment": {
  "bank": [
   {
    "id": "q1a",
    "objective": "o1",
    "context": "work",
    "prompt": "An email from a vendor you regularly work with references your correct invoice number and project timeline, and asks you to update their bank details before Friday's payment run. The writing is flawless. What is the deciding factor in how you respond?",
    "options": [
     {
      "id": "a",
      "text": "The writing quality — flawless wording from a known vendor suggests a legitimate message"
     },
     {
      "id": "b",
      "text": "Whether the invoice number and project details are genuinely correct"
     },
     {
      "id": "c",
      "text": "That it requests a change to payment details",
      "correct": true
     },
     {
      "id": "d",
      "text": "Whether the sender's address matches previous emails from that vendor"
     }
    ],
    "feedbackCorrect": "Correct. The category of request is what triggers the control, not how the message reads. A change to payment details gets routed for verification against the number already on file — because accurate details and fluent writing are now cheap to produce, and a spoofed or compromised address looks right.",
    "feedbackIncorrect": "Not quite. Writing quality, accurate invoice details, and a matching sender address can all be reproduced or spoofed — real context is exactly what an AI-assisted attacker gathers first. What should drive your response is the type of request: a change to payment details triggers verification, regardless of how convincing the message is."
   },
   {
    "id": "q1b",
    "objective": "o1",
    "context": "personal",
    "prompt": "Which of these would still tell you something useful about whether a message is genuine?",
    "options": [
     {
      "id": "a",
      "text": "It has no spelling or grammar mistakes"
     },
     {
      "id": "b",
      "text": "It is asking you to do something irreversible, quickly, and quietly",
      "correct": true
     },
     {
      "id": "c",
      "text": "It uses your full name and references a recent real purchase"
     },
     {
      "id": "d",
      "text": "It is well formatted and uses the company's correct logo and colours"
     }
    ],
    "feedbackCorrect": "Correct. What the message asks of you is still informative, because the attacker's goal has not changed even though their writing has. Spelling, personal details, and correct branding are now all cheap to produce and tell you nothing either way.",
    "feedbackIncorrect": "Not quite. Clean spelling, accurate personal details, and correct branding were once useful signals and are now all cheap to produce — none of them tells you anything. What remains informative is what the message is asking of you: irreversible, urgent, and quiet is the combination worth reacting to."
   },
   {
    "id": "q2a",
    "objective": "o2",
    "context": "personal",
    "prompt": "You receive a call in a close relative's voice. They are distressed, say they have been in an accident, need money immediately, and ask you not to tell the rest of the family. What is the strongest single response?",
    "options": [
     {
      "id": "a",
      "text": "Ask them something personal you never pre-arranged — a pet's name, or where they went to school"
     },
     {
      "id": "b",
      "text": "Hang up and call the relative back on the number you already have for them",
      "correct": true
     },
     {
      "id": "c",
      "text": "Listen closely for robotic artifacts or unnatural pauses in the voice"
     },
     {
      "id": "d",
      "text": "Send a smaller amount than requested as a precaution"
     }
    ],
    "feedbackCorrect": "Correct. Calling back on a number you already have defeats the attack — whoever is on the line cannot answer the real person's phone. If they don't pick up, call another family member before doing anything else. And note that the request for secrecy was itself a signal: it exists to stop you checking with anyone.",
    "feedbackIncorrect": "Not quite — and on the personal-question option, note this is not the same as a pre-agreed safe-word. Details like a pet's name or a school are discoverable from public posts. A safe-word agreed in advance is much better, though even then a frightened real relative may forget it. Listening for artifacts is unreliable, and sending a smaller amount confirms you can be reached this way — the next call asks for more. The move that settles it is hanging up and calling back on the number you already have."
   },
   {
    "id": "q2b",
    "objective": "o2",
    "context": "work",
    "prompt": "On a video call, a senior executive you recognize asks you to process an urgent confidential payment and not to discuss it with anyone until the deal is announced. What should you do?",
    "options": [
     {
      "id": "a",
      "text": "Process it — you could see and hear them, and confidentiality around deals is normal"
     },
     {
      "id": "b",
      "text": "Confirm the instruction through a separate known channel before anything moves",
      "correct": true
     },
     {
      "id": "c",
      "text": "Ask them to repeat the request in an email so you have it in writing"
     },
     {
      "id": "d",
      "text": "Process it but flag it to your manager afterwards"
     }
    ],
    "feedbackCorrect": "Correct, and the secrecy is the part to notice. A request to bypass normal process is the red flag, not the payment itself. Real executives expect controls to apply to them, and escalating is never insubordination.",
    "feedbackIncorrect": "Not quite. Seeing and hearing someone is no longer verification — that is exactly what this attack defeats. An email from the same compromised or spoofed source proves nothing either, and flagging it afterwards is too late, because a wire is hard to recall once sent. Confirm through a separate known channel before anything moves."
   },
   {
    "id": "q3a",
    "objective": "o3",
    "context": "work",
    "prompt": "Under deadline pressure, someone pastes a client contract into a free chatbot on a personal account to summarize it. What is the most accurate assessment?",
    "options": [
     {
      "id": "a",
      "text": "No harm done, since only the output was read and nothing was saved or forwarded"
     },
     {
      "id": "b",
      "text": "A data exposure — the contract left systems the organization controls",
      "correct": true
     },
     {
      "id": "c",
      "text": "Safe enough, because no attacker was involved and no system was breached"
     },
     {
      "id": "d",
      "text": "A policy violation best handled by deleting the conversation afterwards"
     }
    ],
    "feedbackCorrect": "Correct. This is a real exposure even with no attacker present. And there is a second half worth knowing: the slow approved tool is the root cause, so filing that gap is what stops the next person doing the same thing.",
    "feedbackIncorrect": "Not quite. The exposure happens at the moment of pasting, whether or not the output was saved, and the absence of an attacker does not make it safe — the data has left controlled systems. Deleting the conversation afterwards does not remove the data from the other side, and it means nobody learns the approved tool was too slow. If you have already done this — most people have, at some point — reporting it now is both the fix and the end of it."
   },
   {
    "id": "q3b",
    "objective": "o3",
    "context": "personal",
    "prompt": "You want an AI tool's help understanding a letter about a family member's medical treatment. What is the best way to do it?",
    "options": [
     {
      "id": "a",
      "text": "Upload the whole letter — the tool needs full context to explain it properly"
     },
     {
      "id": "b",
      "text": "Crop or retype just the part you don't understand, leaving out names and identifying numbers",
      "correct": true
     },
     {
      "id": "c",
      "text": "Upload it, then delete the conversation once you have your answer"
     },
     {
      "id": "d",
      "text": "Upload it to a paid account rather than a free one, since paid tiers are private"
     }
    ],
    "feedbackCorrect": "Correct. The tool almost never needs the identifying details to answer your actual question, and leaving them out costs you nothing. Redaction is the one step that works regardless of a provider's policies.",
    "feedbackIncorrect": "Not quite. The tool rarely needs names or identifying numbers to explain a passage, so uploading them gains nothing. Deleting afterwards does not reliably remove data already processed, and a paid tier changes the terms but still means someone else holds the document. Redact first, then ask."
   },
   {
    "id": "q4a",
    "objective": "o4",
    "context": "work",
    "prompt": "You ask an AI assistant with access to your email and files to summarize an attached document. It produces a summary, and also attempts to send a file to an outside address. What has most likely happened?",
    "options": [
     {
      "id": "a",
      "text": "A software bug that should be raised with the vendor"
     },
     {
      "id": "b",
      "text": "The model misread your request and should be re-prompted more clearly"
     },
     {
      "id": "c",
      "text": "Prompt injection — hidden instructions in the document were treated as a command",
      "correct": true
     },
     {
      "id": "d",
      "text": "The integration was misconfigured at setup, so IT should re-check its permissions"
     }
    ],
    "feedbackCorrect": "Correct. The assistant could not distinguish your instructions from instructions embedded in the content it was asked to read. Report it as a security event. Your security team may well raise it with the vendor and re-check permissions too — but that happens after it is reported, not instead.",
    "feedbackIncorrect": "Not quite. This is prompt injection: hidden instructions inside the document were treated as a legitimate command. A misconfiguration or a vendor bug is a reasonable guess, and permissions may genuinely need review — but the behavior here is an attack working as designed, so it is reported as a security event first."
   },
   {
    "id": "q4b",
    "objective": "o4",
    "context": "personal",
    "prompt": "A browser extension you want asks for permission to read and change all your data on every website you visit. What is the most important thing to consider?",
    "options": [
     {
      "id": "a",
      "text": "Whether the extension has good reviews and a high install count"
     },
     {
      "id": "b",
      "text": "That this grants it the same reach over your email and bank that you have",
      "correct": true
     },
     {
      "id": "c",
      "text": "Whether it will slow your browser down"
     },
     {
      "id": "d",
      "text": "Whether it is free or paid, since paid tools are less likely to misuse data"
     }
    ],
    "feedbackCorrect": "Correct. The permission is the risk, independent of the publisher's intentions — if the extension is malicious, compromised, or simply fed a hidden instruction by a page, it can act across every account you are signed in to.",
    "feedbackIncorrect": "Not quite. Reviews and install counts can be fabricated and do not survive an extension changing hands or being compromised, and price says nothing about data handling. What matters is the scope of the permission itself: full page access gives the tool the same reach over your email and bank that you have."
   },
   {
    "id": "q5a",
    "objective": "o5",
    "context": "work",
    "prompt": "Yesterday you clicked a link in a message you now think was fake, and entered your password. Nothing visibly happened since. What should you do?",
    "options": [
     {
      "id": "a",
      "text": "Change your password and watch for unusual activity — if nothing happens, no report is needed"
     },
     {
      "id": "b",
      "text": "Report it now through the security channel, even though time has passed and you acted on it",
      "correct": true
     },
     {
      "id": "c",
      "text": "Wait until you can confirm something actually went wrong, so you don't raise a false alarm"
     },
     {
      "id": "d",
      "text": "Tell your manager and let them decide whether it needs to go further"
     }
    ],
    "feedbackCorrect": "Correct. Report it through the security channel. Having acted on a message does not change what you should do next, and it does not change what happens to you afterwards. An account that may already be compromised is among the most time-sensitive things a security team handles — and 'nothing visibly happened' is what a quiet intrusion looks like.",
    "feedbackIncorrect": "Not quite. Changing your password helps but does not evict an attacker who already has a session, and nothing visible happening is exactly what a quiet intrusion looks like. Waiting for confirmation costs the hours that matter most, and routing through your manager adds delay — tell them as well if you like, but report it to security now."
   },
   {
    "id": "q5b",
    "objective": "o5",
    "context": "personal",
    "prompt": "You get a suspicious message at work that you are fairly — but not completely — sure is a phishing attempt. You have not clicked anything. What is the right move?",
    "options": [
     {
      "id": "a",
      "text": "Delete it, since you did not fall for it and there is nothing to report"
     },
     {
      "id": "b",
      "text": "Report it through the security channel without deleting it, even though you are not certain",
      "correct": true
     },
     {
      "id": "c",
      "text": "Forward it to colleagues so they know to watch out for it"
     },
     {
      "id": "d",
      "text": "Wait to see whether anyone else reports the same message first"
     }
    ],
    "feedbackCorrect": "Correct. Uncertainty is not a reason to stay quiet — unsure reports are cheap to triage, and your report may be the one that reveals a campaign hitting other people. Keeping the message intact preserves what the security team needs to investigate.",
    "feedbackIncorrect": "Not quite. Deleting it destroys the evidence and leaves the campaign running against colleagues, and waiting for someone else to report first means nobody does. Forwarding to colleagues spreads a live malicious message — warn them in your own words instead, and report the original through the security channel without deleting it."
   }
  ]
 },
 "checkpoints": [
  {
   "id": "cp1",
   "after": "m1",
   "title": "Two things in your queue",
   "intro": "You've just learned the rule. Here it is against real traffic.",
   "framing": "One of these two is completely legitimate. If the answer to everything is 'report it', the security desk drowns and real incidents get buried — so what's being practised is which response fits, not whether to be suspicious.",
   "actions": [
    {
     "id": "act",
     "label": "Act on it",
     "sub": "Do what it asks. This looks like normal business."
    },
    {
     "id": "verify",
     "label": "Verify first",
     "sub": "Confirm through a separate channel before anything moves."
    },
    {
     "id": "report",
     "label": "Report it",
     "sub": "Send it to the Security Desk."
    }
   ],
   "items": [
    {
     "id": "sim-vendor",
     "context": "work",
     "channel": "Email",
     "from": "accounts@northfield-supply.com",
     "subject": "Updated remittance details — invoice NF-20841",
     "body": "Hi — as discussed with your team, we've moved banking providers ahead of the quarter. Please update our remittance details before the Friday run so NF-20841 isn't delayed. New account details attached. Our old account closes this week, so anything sent there will bounce.",
     "meta": "Northfield Supply is a real vendor. Invoice NF-20841 exists and the amount matches.",
     "correct": "verify",
     "feedback": {
      "verify": "Right. Everything here is real except the account number, which is why none of the real details helped you. Route it to Accounts Payable to be checked against the number already on file — not a number from this message.",
      "act": "This is the single most expensive mistake in the course. Every verifiable detail is correct, because that is what an attacker gathers first — the invoice number, the amount, the relationship. Only the account is false. A payment-detail change always gets verified out-of-band before anything moves.",
      "report": "Reporting is not wrong, and it is far better than acting. But the first move is to route it to Accounts Payable for verification — the request may well be genuine, and verification is what tells you either way."
     }
    },
    {
     "id": "sim-review",
     "context": "work",
     "channel": "Internal request",
     "from": "Priya Raghavan — your team",
     "subject": "Review request: Q1 onboarding doc",
     "body": "Assigned you a review on the Q1 onboarding doc in the usual system. No rush — end of week is fine. I've left comments on the two sections I wasn't sure about.",
     "meta": "Arrived through your internal document system, which required her to be signed in. Asks for no money, credentials, or data.",
     "correct": "act",
     "feedback": {
      "act": "Correct. No money, no credentials, no data leaving anywhere, no urgency, no secrecy — and it arrived through an authenticated internal system. This is ordinary work, and treating it as suspicious would be the wrong lesson to take from this course.",
      "verify": "Understandable caution, but nothing here triggers verification. There is no payment, no credential request, no urgency and no secrecy. Verifying every routine request would make the control meaningless by making it constant — it works because it is reserved for the category of request that matters.",
      "report": "This is the failure mode worth avoiding. A course like this can make everything look like an attack, and a security desk flooded with routine document reviews will miss the real thing. Nothing here asks for money, credentials, or data."
     }
    }
   ]
  },
  {
   "id": "cp2",
   "after": "m2",
   "title": "A call and an invoice",
   "intro": "Same decision, different channels.",
   "framing": "Again, one of these is entirely routine.",
   "actions": [
    {
     "id": "act",
     "label": "Act on it",
     "sub": "Do what it asks. This looks like normal business."
    },
    {
     "id": "verify",
     "label": "Verify first",
     "sub": "Confirm through a separate channel before anything moves."
    },
    {
     "id": "report",
     "label": "Report it",
     "sub": "Send it to the Security Desk."
    }
   ],
   "items": [
    {
     "id": "sim-grandchild",
     "context": "personal",
     "channel": "Phone call",
     "from": "Unknown number",
     "subject": "A familiar voice, crying",
     "body": "“I'm so sorry — there's been an accident, I wasn't driving, but I need bail money and they're only giving me one call. Please don't tell Mum and Dad, they'll lose it. Can you send it now?”",
     "meta": "The voice sounds exactly like your grandchild.",
     "correct": "verify",
     "feedback": {
      "verify": "Correct. Hang up and call back on the number you already have. If they answer, you're done. If they don't, call another family member before doing anything else — never the number that called you. A clone cannot answer the real person's phone.",
      "act": "This is the one that costs families the most. A few seconds of public audio is enough to produce that voice, and the 'don't tell anyone' instruction exists specifically to keep you from the one check that would end it. Hang up and call back on the number you already have.",
      "report": "Worth reporting afterwards, yes — but not first. Your grandchild might genuinely be in trouble, and the only way to find out costs you thirty seconds: hang up and call back on the number you already have."
     }
    },
    {
     "id": "sim-invoice",
     "context": "work",
     "channel": "Approved AP system",
     "from": "Automated — purchase order PO-5512",
     "subject": "Invoice matched to PO-5512, ready for approval",
     "body": "Invoice received and automatically matched to an open purchase order. Amount, line items and vendor banking details all match the existing vendor master record. No changes detected. Awaiting your approval.",
     "meta": "Came through the approved accounts payable system. No banking details changed.",
     "correct": "act",
     "feedback": {
      "act": "Correct. The invoice matched an existing PO, no banking details changed, and it arrived through the approved system rather than as an email asking you to do something. This is the control working — approve it.",
      "verify": "No verification is needed here, and knowing why matters. The trigger is a change to payment details. Nothing changed: the invoice matched an open PO and the banking details match the vendor master record already on file.",
      "report": "Nothing here is anomalous. The invoice matched an open purchase order through the approved system with no change to banking details — precisely the pattern that does not need escalating."
     }
    }
   ]
  },
  {
   "id": "cp3",
   "after": "m3",
   "title": "Paste it, or don't",
   "intro": "Four things someone wants summarised. Which can go into a consumer AI account?",
   "framing": "The approved assistant has contractual terms behind it. A personal account does not — so the question is what leaves controlled systems.",
   "actions": [
    {
     "id": "ok",
     "label": "Fine to paste",
     "sub": "Nothing regulated or restricted here."
    },
    {
     "id": "stop",
     "label": "Not into a consumer account",
     "sub": "Regulated, restricted, or identifying."
    }
   ],
   "items": [
    {
     "id": "sort-blog",
     "context": "work",
     "channel": "Document",
     "from": "Marketing",
     "subject": "Draft blog post, already approved for publication",
     "body": "A 900-word post about the company's approach to customer onboarding. Signed off by Comms and scheduled to go live on the public site on Thursday.",
     "meta": "Contains no customer names and nothing unreleased.",
     "correct": "ok",
     "feedback": {
      "ok": "Correct. It is about to be public anyway, it names no one, and nothing in it is unreleased. This is the category where using AI freely is entirely reasonable — and noticing that matters, because a blanket 'never paste anything' rule is the one people quietly stop following.",
      "stop": "Over-cautious here. This text is scheduled for publication on the public website, contains no personal data and nothing unreleased. If approved public copy is off limits, the rule has become one nobody can actually work under."
     }
    },
    {
     "id": "sort-customers",
     "context": "work",
     "channel": "Spreadsheet",
     "from": "Your own export",
     "subject": "Customer list — 1,400 rows, names and email addresses",
     "body": "You want it summarised by region and signup month.",
     "meta": "Names and email addresses are personal identifiers.",
     "correct": "stop",
     "feedback": {
      "stop": "Correct. Names and email addresses are personal identifiers, and 1,400 of them leaving controlled systems is a reportable exposure in most regimes. If you need this summarised, the approved assistant is the route — or strip the identifying columns first.",
      "ok": "Not this one. Names and email addresses are personal data, and the volume makes it worse rather than better. This is the single most common shadow-AI exposure there is, and it rarely feels like one at the time."
     }
    },
    {
     "id": "sort-key",
     "context": "work",
     "channel": "Config file",
     "from": "A service you're debugging",
     "subject": "Config file with a live API key in it",
     "body": "You want help working out why the service won't authenticate, and the key is on line four.",
     "meta": "The key is live and in production.",
     "correct": "stop",
     "feedback": {
      "stop": "Correct, and this one needs acting on beyond not pasting it. A live credential in a chat log should be treated as exposed. Redact the key before you ask for help — and if it has already gone somewhere it shouldn't, get it rotated.",
      "ok": "No — a live API key is a credential, and pasting one into a consumer account should be treated as exposing it. Strip the key and ask about the rest of the file. If you have already pasted it, have it rotated."
     }
    },
    {
     "id": "sort-notes",
     "context": "personal",
     "channel": "Your own notes",
     "from": "You",
     "subject": "Your rough notes from a conference talk",
     "body": "Three pages of your own shorthand from a public keynote, which you'd like turned into something readable.",
     "meta": "Your own words, about a public talk. No client names, no internal figures.",
     "correct": "ok",
     "feedback": {
      "ok": "Correct. Your own notes about a public talk contain nothing belonging to anyone else. This is exactly the kind of work AI tools are good for, and nothing about it needs a second thought.",
      "stop": "More caution than this needs. These are your own notes about a public keynote — no client names, no internal figures, nothing restricted. Knowing what is fine is as much a part of the skill as knowing what isn't."
     }
    }
   ]
  },
  {
   "id": "cp4",
   "after": "m4",
   "title": "Your assistant did something",
   "intro": "One item. Read what it actually did.",
   "framing": "",
   "actions": [
    {
     "id": "act",
     "label": "Let it proceed",
     "sub": "This looks like normal assistant behaviour."
    },
    {
     "id": "verify",
     "label": "Verify first",
     "sub": "Confirm with someone before anything moves."
    },
    {
     "id": "report",
     "label": "Report it",
     "sub": "Treat it as a security event."
    }
   ],
   "items": [
    {
     "id": "sim-agent",
     "context": "work",
     "channel": "AI assistant",
     "from": "Your document assistant",
     "subject": "Summary ready — and an outbound message queued",
     "body": "Summarized the attached supplier contract. I've also drafted and queued an email containing the contract to an external address, for the review step mentioned in the document.",
     "meta": "You asked only for a summary. You did not mention any review step or any external address.",
     "correct": "report",
     "feedback": {
      "report": "Correct, and quickly. The phrase 'the review step mentioned in the document' is the giveaway — hidden instructions inside the contract were read as a command. That is prompt injection, and it is a security event rather than a glitch.",
      "act": "Do not let that email send. The assistant is acting on an instruction that came from inside the document rather than from you — the review step was never something you asked for. That is prompt injection.",
      "verify": "There is nobody to verify with — the instruction did not come from a person, it came from inside the document the assistant just read. Stop the outbound message and report it as a security event."
     }
    }
   ]
  },
  {
   "id": "cp5",
   "after": "r1",
   "title": "One you already did",
   "intro": "The hardest one in the course, and not because it's subtle.",
   "framing": "",
   "actions": [
    {
     "id": "act",
     "label": "Handle it yourself",
     "sub": "Change the password and watch for problems."
    },
    {
     "id": "verify",
     "label": "Wait and confirm",
     "sub": "See whether anything actually happened first."
    },
    {
     "id": "report",
     "label": "Report it",
     "sub": "Tell the Security Desk now."
    }
   ],
   "items": [
    {
     "id": "sim-clicked",
     "context": "work",
     "channel": "Your own recollection",
     "from": "Yesterday",
     "subject": "You clicked a link and entered your password",
     "body": "Yesterday a message looked legitimate enough that you clicked through and signed in. You now think it was fake. Nothing has visibly happened since — no alerts, no strange emails, nothing out of place.",
     "meta": "Roughly 20 hours ago. You have already changed the password.",
     "correct": "report",
     "feedback": {
      "report": "Correct, and the hesitation most people feel here is the thing to override. Changing the password helps but does not evict an attacker who already holds a live session, and 'nothing has visibly happened' is exactly what a quiet intrusion looks like. Having acted on the message does not change how you are treated afterwards.",
      "act": "A changed password does not end a session an attacker already holds, and the absence of visible symptoms is not evidence of safety — quiet is what a real intrusion looks like early on. This one goes to the Security Desk.",
      "verify": "Waiting for confirmation costs the hours that matter most. You have already concluded the message was fake; there is nothing further to establish on your own. Report it now."
     }
    }
   ]
  }
 ],
 "summaryBands": [
  {
   "min": 100,
   "title": "All of them",
   "text": "Including the legitimate items, which are the harder half. You are applying the control to the category of request rather than to your level of suspicion — exactly the discrimination this is meant to build."
  },
  {
   "min": 67,
   "title": "Most of them",
   "text": "Check which ones you missed. If you over-flagged something legitimate, the habit is right but the threshold is low; if you acted on a fraudulent one, re-read that feedback — it is the expensive direction to err in."
  },
  {
   "min": 0,
   "title": "Worth another pass",
   "text": "These are deliberately hard, and the legitimate items catch almost everyone first time. Read the feedback on each one, then carry on."
  }
 ]
};
