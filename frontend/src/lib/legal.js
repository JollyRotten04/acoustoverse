// Help and policy content for Settings and /legal/[doc].
//
// DRAFT PLACEHOLDERS (AI-assisted). The policy outlines below are structure only, not legal
// text. They must be written or replaced, reviewed and approved by the product owner and legal
// counsel before launch. The FAQ answers describe intended product behaviour and should be
// fact-checked against the shipped features. Plain text only: rendered as text, never as HTML.

export const DRAFT_NOTICE =
    'Draft outline — not the binding policy. The final text will be provided and approved by our legal team before launch.';

export const legalDocs = [
    {
        slug: 'privacy',
        title: 'Privacy policy',
        summary: 'What we collect, why, how long we keep it and your rights over it.',
        sections: [
            { heading: 'Who we are', body: 'Who runs Acoustoverse and how to contact the person responsible for data protection.' },
            { heading: 'What we collect', body: 'Account details, profile content you add, activity on the service, and technical data such as device and log information.' },
            { heading: 'Why we use it', body: 'Running your account, showing your profile to the people you choose, matching opportunities, keeping the service safe, and the legal basis for each.' },
            { heading: 'Who we share it with', body: 'Other members according to your visibility settings, service providers acting for us, and authorities where the law requires.' },
            { heading: 'How long we keep it', body: 'Retention periods for each kind of data, and what happens when you delete your account.' },
            { heading: 'Your rights', body: 'Access, correction, download, deletion, objection and complaint, and how to use each from Settings.' },
            { heading: 'Changes to this policy', body: 'How and when we tell you about changes.' }
        ]
    },
    {
        slug: 'terms',
        title: 'Terms of service',
        summary: 'The agreement between you and Acoustoverse for using the service.',
        sections: [
            { heading: 'Using Acoustoverse', body: 'Who can create an account and the basic rules of use.' },
            { heading: 'Your content', body: 'You keep ownership of what you post; the permission you give us to display it.' },
            { heading: 'Credits and creative works', body: 'Listing a work or credit does not establish copyright ownership; how disputes are handled.' },
            { heading: 'Organizations', body: 'Responsibilities of people who create and manage bands, studios, labels and venues.' },
            { heading: 'Opportunities', body: 'Acoustoverse is not a party to agreements made between members through listings.' },
            { heading: 'Ending your account', body: 'How you or we can close an account.' },
            { heading: 'Liability and disputes', body: 'Limits of liability and governing law.' }
        ]
    },
    {
        slug: 'cookies',
        title: 'Cookie policy',
        summary: 'The cookies and similar storage we use, and how to control them.',
        sections: [
            { heading: 'Essential', body: 'Keeping you signed in, security, and remembering your settings. Always on.' },
            { heading: 'Analytics', body: 'Optional. Off unless you turn it on in Settings › Privacy & data.' },
            { heading: 'Personalization', body: 'Optional. Off unless you turn it on.' },
            { heading: 'Stored on your device', body: 'Display and accessibility preferences such as theme and text size are kept in your browser’s local storage.' }
        ]
    },
    {
        slug: 'guidelines',
        title: 'Community guidelines',
        summary: 'How we expect members to treat each other and each other’s work.',
        sections: [
            { heading: 'Be respectful', body: 'No harassment, hate or discrimination, including on the basis of age, gender, ethnicity, religion, disability or background.' },
            { heading: 'Credit honestly', body: 'Only claim credits for work you contributed to, and credit collaborators accurately.' },
            { heading: 'Respect rights', body: 'Share only music, images and video you have the right to share.' },
            { heading: 'Post real opportunities', body: 'Listings must be genuine, name the publisher and be clear about pay and terms.' },
            { heading: 'No spam or scams', body: 'No unsolicited promotion, fake accounts or requests for payment to apply.' },
            { heading: 'Reporting', body: 'How to report content or accounts, and what happens next.' }
        ]
    },
    {
        slug: 'accessibility',
        title: 'Accessibility statement',
        summary: 'Our accessibility goals, known limitations and how to get help.',
        sections: [
            { heading: 'Our goal', body: 'The standard we aim to meet and how we test against it.' },
            { heading: 'Built-in options', body: 'Text size, colour vision modes, more contrast, reduced motion, underlined links, readable spacing and stronger focus, all in Settings › Accessibility.' },
            { heading: 'Known limitations', body: 'Areas that don’t fully meet the standard yet, and our plans for them.' },
            { heading: 'Feedback', body: 'How to tell us about a barrier and how quickly we respond.' }
        ]
    }
];

/** @param {string} slug */
export const findLegalDoc = (slug) => legalDocs.find((d) => d.slug === slug);

export const faqs = [
    { q: 'What’s the difference between following and connecting?', a: 'Following shows you someone’s public posts and needs no approval. Connecting is mutual: both people agree, and you can message each other freely.' },
    { q: 'Who can see my profile?', a: 'You choose in Settings › Profile & visibility: public, connections only, or private. Your name and primary role are shown to people you message.' },
    { q: 'How do credits on a work get confirmed?', a: 'Each person credited on a work confirms their own role. Unconfirmed credits are marked as such. Listing a work doesn’t establish copyright ownership.' },
    { q: 'How do I create or manage an organization?', a: 'Go to My organizations from your profile menu and choose Create organization. Owners can invite editors and members and post openings.' },
    { q: 'How do I apply to an opportunity?', a: 'Open the listing from Opportunities and choose Apply. Every listing names its publisher; never pay to apply.' },
    { q: 'Can I make text bigger or change colours?', a: 'Yes. Settings › Accessibility has text size, colour vision modes, more contrast, reduced motion and more. They’re saved on your device.' },
    { q: 'How do I download or delete my data?', a: 'Settings › Privacy & data lets you request a copy of your data. Account deletion is under Settings › Account, and is confirmed by email first.' },
    { q: 'How do I report someone?', a: 'Use the ••• menu on their post or profile. Reports are reviewed against the community guidelines.' }
];
