/**
 * Parse OCR text from business cards into structured contact data.
 * Uses regex patterns and heuristics to identify contact fields.
 */

export interface BusinessCardContact {
    name: string;
    title: string;
    company: string;
    email: string;
    phone: string;
    website: string;
    linkedin: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

// Common job title keywords to help identify titles vs names
const TITLE_KEYWORDS = [
    'manager', 'director', 'ceo', 'cto', 'cfo', 'coo', 'president', 'vp',
    'vice president', 'founder', 'co-founder', 'engineer', 'developer',
    'designer', 'analyst', 'consultant', 'specialist', 'coordinator',
    'administrator', 'executive', 'officer', 'head', 'lead', 'senior',
    'junior', 'associate', 'assistant', 'intern', 'partner', 'principal',
    'architect', 'scientist', 'researcher', 'professor', 'doctor', 'attorney',
    'lawyer', 'accountant', 'marketing', 'sales', 'hr', 'human resources'
];

// US state abbreviations for address detection
const STATE_ABBREVIATIONS = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID',
    'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS',
    'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK',
    'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV',
    'WI', 'WY', 'DC'
];

export function parseBusinessCardText(ocrText: string): BusinessCardContact {
    const contact: BusinessCardContact = {
        name: '',
        title: '',
        company: '',
        email: '',
        phone: '',
        website: '',
        linkedin: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
    };

    // Split text into lines and clean up
    const lines = ocrText
        .split(/\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    // Extract email
    const emailMatch = ocrText.match(/[\w.-]+@[\w.-]+\.\w+/i);
    if (emailMatch) {
        contact.email = emailMatch[0].toLowerCase();
    }

    // Extract phone number(s) - take the first one found
    const phoneMatch = ocrText.match(/[\+]?[\d\s\-\.\(\)]{10,}/);
    if (phoneMatch) {
        contact.phone = phoneMatch[0].trim().replace(/\s+/g, ' ');
    }

    // Extract LinkedIn URL
    const linkedinMatch = ocrText.match(/(?:linkedin\.com\/in\/|linkedin\.com\/company\/)[\w-]+/i);
    if (linkedinMatch) {
        contact.linkedin = `https://${linkedinMatch[0]}`;
    }

    // Extract website (excluding LinkedIn)
    const websiteMatch = ocrText.match(/(?:https?:\/\/)?(?:www\.)?[\w-]+\.(?:com|org|net|io|co|dev|tech|biz|info)(?:\/[\w-]*)?/gi);
    if (websiteMatch) {
        const nonLinkedIn = websiteMatch.find(url => !url.toLowerCase().includes('linkedin'));
        if (nonLinkedIn) {
            contact.website = nonLinkedIn.toLowerCase().replace(/^(?:https?:\/\/)?(?:www\.)?/, '');
        }
    }

    // Extract address components
    const addressInfo = extractAddress(lines);
    contact.street = addressInfo.street;
    contact.city = addressInfo.city;
    contact.state = addressInfo.state;
    contact.zip = addressInfo.zip;

    // Process lines to find name, title, and company
    const processedLines = lines.filter(line => {
        // Skip lines that are clearly email, phone, website, or address
        if (contact.email && line.toLowerCase().includes(contact.email.toLowerCase())) return false;
        if (contact.phone && line.includes(contact.phone.replace(/\s/g, ''))) return false;
        if (line.match(/[\w.-]+@[\w.-]+\.\w+/)) return false;
        if (line.match(/[\+]?[\d\s\-\.\(\)]{10,}/)) return false;
        if (line.toLowerCase().includes('linkedin')) return false;
        if (line.match(/(?:www\.|https?:\/\/)/i)) return false;
        if (addressInfo.matchedLines.includes(line)) return false;
        return true;
    });

    // First remaining line is often the name
    if (processedLines.length > 0) {
        // Check if it looks like a name (2-4 words, capitalized)
        const potentialName = processedLines[0];
        if (looksLikeName(potentialName)) {
            contact.name = potentialName;
        }
    }

    // Find title and company from remaining lines
    for (const line of processedLines) {
        if (line === contact.name) continue;

        const lowerLine = line.toLowerCase();

        // Check for job title
        if (!contact.title && TITLE_KEYWORDS.some(keyword => lowerLine.includes(keyword))) {
            contact.title = line;
            continue;
        }

        // Check for company (often ends with Inc., LLC, Corp, etc. or is a single capitalized word/phrase)
        if (!contact.company) {
            if (line.match(/\b(inc\.?|llc|corp\.?|company|co\.?|ltd\.?|group|solutions|services|consulting|technologies|tech)\b/i)) {
                contact.company = line;
                continue;
            }
            // If we have a name but no company yet, and this line is capitalized, it might be the company
            if (contact.name && line.length > 2 && line[0] === line[0].toUpperCase()) {
                contact.company = line;
            }
        }
    }

    return contact;
}

function looksLikeName(text: string): boolean {
    // A name typically:
    // - Has 2-4 words
    // - Each word starts with a capital letter
    // - No numbers or special characters (except hyphen for hyphenated names)
    const words = text.split(/\s+/);
    if (words.length < 1 || words.length > 5) return false;

    const namePattern = /^[A-Z][a-z'-]+$/;
    const capitalizedWords = words.filter(word => namePattern.test(word));

    // At least 2 words should look like name parts
    return capitalizedWords.length >= 2 || (words.length <= 2 && capitalizedWords.length >= 1);
}

function extractAddress(lines: string[]): {
    street: string;
    city: string;
    state: string;
    zip: string;
    matchedLines: string[];
} {
    const result = {
        street: '',
        city: '',
        state: '',
        zip: '',
        matchedLines: [] as string[],
    };

    for (const line of lines) {
        // Check for ZIP code pattern
        const zipMatch = line.match(/\b(\d{5}(?:-\d{4})?)\b/);
        if (zipMatch) {
            result.zip = zipMatch[1];
            result.matchedLines.push(line);

            // Try to extract city and state from same line
            // Pattern: City, ST ZIP
            const cityStateMatch = line.match(/([A-Za-z\s]+),\s*([A-Z]{2})\s*\d{5}/);
            if (cityStateMatch) {
                result.city = cityStateMatch[1].trim();
                result.state = cityStateMatch[2];
            }
            continue;
        }

        // Check for state abbreviation
        const stateMatch = line.match(new RegExp(`\\b(${STATE_ABBREVIATIONS.join('|')})\\b`));
        if (stateMatch && !result.state) {
            result.state = stateMatch[1];
            result.matchedLines.push(line);
            continue;
        }

        // Check for street address patterns
        if (line.match(/^\d+\s+[A-Za-z]/)) {
            result.street = line;
            result.matchedLines.push(line);
            continue;
        }

        // Check for common street suffixes
        if (line.match(/\b(street|st\.?|avenue|ave\.?|road|rd\.?|drive|dr\.?|lane|ln\.?|boulevard|blvd\.?|way|court|ct\.?|place|pl\.?|suite|ste\.?)\b/i)) {
            if (!result.street) {
                result.street = line;
                result.matchedLines.push(line);
            }
        }
    }

    return result;
}
