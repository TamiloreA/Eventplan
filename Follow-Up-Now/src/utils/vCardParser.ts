/**
 * Parse vCard format data from QR codes
 * vCard format: https://en.wikipedia.org/wiki/VCard
 */

export interface ParsedContact {
    name: string;
    title: string;
    phone: string;
    email: string;
    company: string;
    website?: string;
    linkedin?: string;
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
}

export function parseVCard(data: string): ParsedContact | null {
    // Check if it's a vCard
    if (!data.includes('BEGIN:VCARD')) {
        // Try to parse as simple text (URL, email, phone)
        return parseSimpleData(data);
    }

    const lines = data.split(/\r?\n/);
    const contact: ParsedContact = {
        name: '',
        title: '',
        phone: '',
        email: '',
        company: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
    };

    for (const line of lines) {
        // Full Name (FN)
        if (line.startsWith('FN:')) {
            contact.name = line.substring(3).trim();
        }
        // Name (N) - fallback if FN not present
        else if (line.startsWith('N:') && !contact.name) {
            const parts = line.substring(2).split(';');
            const lastName = parts[0]?.trim() || '';
            const firstName = parts[1]?.trim() || '';
            contact.name = `${firstName} ${lastName}`.trim();
        }
        // Organization (ORG)
        else if (line.startsWith('ORG:')) {
            contact.company = line.substring(4).split(';')[0].trim();
        }
        // Title (TITLE)
        else if (line.startsWith('TITLE:')) {
            contact.title = line.substring(6).trim();
        }
        // Phone (TEL)
        else if (line.includes('TEL') && !contact.phone) {
            const match = line.match(/:([\d\s\-\+\(\)]+)/);
            if (match) {
                contact.phone = match[1].trim();
            }
        }
        // Email (EMAIL)
        else if (line.includes('EMAIL') && !contact.email) {
            const match = line.match(/:(.+@.+)/);
            if (match) {
                contact.email = match[1].trim();
            }
        }
        // URL & LinkedIn
        else if (line.startsWith('URL') || line.startsWith('X-SOCIALPROFILE')) {
            const url = line.substring(line.indexOf(':') + 1).trim();
            if (url.toLowerCase().includes('linkedin.com')) {
                contact.linkedin = url;
            } else if (!contact.website) {
                contact.website = url;
            }
        }
        // Address (ADR)
        else if (line.startsWith('ADR')) {
            // ADR parts: ;;;Street;City;State;Zip;Country
            const addressPart = line.substring(line.indexOf(':') + 1);
            const parts = addressPart.split(';');

            // Map parts regardless of length (some might be empty/missing)
            if (parts[2]) contact.street = parts[2].trim();
            if (parts[3]) contact.city = parts[3].trim();
            if (parts[4]) contact.state = parts[4].trim();
            if (parts[5]) contact.zip = parts[5].trim();
            if (parts[6]) contact.country = parts[6].trim();
        }
    }

    // Return null if no useful contact info found
    if (!contact.name && !contact.phone && !contact.email) {
        return null;
    }

    return contact;
}

function parseSimpleData(data: string): ParsedContact | null {
    const contact: ParsedContact = {
        name: '',
        title: '',
        phone: '',
        email: '',
        company: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
    };

    // Check for email
    const emailMatch = data.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
        contact.email = emailMatch[0];
    }

    // Check for phone number
    const phoneMatch = data.match(/[\+]?[\d\s\-\(\)]{10,}/);
    if (phoneMatch) {
        contact.phone = phoneMatch[0].trim();
    }

    // Check for URL (could be a LinkedIn profile, etc.)
    const urlMatch = data.match(/https?:\/\/[^\s]+/);
    if (urlMatch) {
        const url = urlMatch[0];
        if (url.includes('linkedin.com')) {
            contact.linkedin = url;
            // Try to extract name from LinkedIn URL if not already found
            if (!contact.name && url.includes('/in/')) {
                const nameFromUrl = url.split('/in/')[1]?.split(/[?/]/)[0];
                if (nameFromUrl) {
                    contact.name = nameFromUrl.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                }
            }
        } else {
            contact.website = url;
        }
    }

    // If we have any contact info, return it
    if (contact.email || contact.phone || contact.website) {
        if (!contact.name) {
            contact.name = 'Scanned Contact';
        }
        return contact;
    }

    return null;
}
