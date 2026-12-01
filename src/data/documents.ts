export type DocSection =
  | { type: 'text'; label: string; text: string }
  | {
      type: 'list'
      label: string
      listTitle: string
      items: { letter?: string; rest: string }[]
    }

export interface DocumentData {
  heroTitle: string
  heroIcon?: string
  heroIconAnimation?: 'drive' | 'float' | 'sway' | 'spin'
  cardTitle: string
  footerNote?: string
  sections: DocSection[]
}

export const missionVision: DocumentData = {
  heroTitle: 'Mission/ Vision',
  heroIcon: '/images/bedSun.PNG',
  heroIconAnimation: 'drive',
  cardTitle: 'Mission/ Vision/Values/Quality Policy',
  footerNote: '', 
  sections: [
    {
      type: 'text',
      label: 'Mission',
      text: 'Our mission at Al-Shifa Hospital is to provide high-quality, compassionate, and accessible healthcare to every patient. We are committed to combining modern medical technology, skilled healthcare professionals, and patient-centered services to ensure accurate diagnosis, effective treatment, and exceptional care.We strive to promote community health through medical excellence, continuous improvement, and a culture of trust, dignity, and compassion.',
    },
    {
      type: 'text',
      label: 'Vision',
      text: 'To become a trusted center of excellence in healthcare, recognized for medical innovation, clinical expertise, and compassionate patient care. We envision a healthier community where everyone has access to quality medical services, advanced diagnostic facilities, and reliable healthcare solutions.We aspire to continuously improve healthcare standards through modern technology, professional development, and an unwavering commitment to patient well-being.',
    },
    {
      type: 'list',
      label: 'Core Values',
      listTitle: 'Patient-CARE',
      items: [
        { letter: 'P', rest: 'atient Centeredness' },
        { letter: 'C', rest: 'ompassion' },
        { letter: 'A', rest: 'ccountability' },
        { letter: 'R', rest: 'espect' },
        { letter: 'E', rest: 'thics' },
      ],
    },
    {
      type: 'text',
      label: 'Quality Policy',
      text: 'At Al-Shifa Hospital, we are committed to delivering safe, reliable, and high-quality healthcare services that meet the needs and expectations of our patients and their families.We strive to maintain the highest standards of clinical care through continuous improvement, professional excellence, modern medical technology, and effective healthcare practices.',
    },
  {
      type: 'list',
      label: '',
      listTitle: 'Our quality commitment is focused on:',
      items: [
        { letter: 'Patient-Centered Care:', rest: 'Treating every patient with dignity, respect, and compassion.' },
        { letter: 'Patient Safety:', rest: 'Maintaining a safe and secure healthcare environment.' },
        { letter: 'Clinical Excellence:', rest: ' Promoting accurate diagnosis and effective treatment through qualified healthcare professionals.' },
        { letter: 'Continuous Improvement:', rest: 'Regularly evaluating and improving our healthcare services and processes.' },
        { letter: 'Modern Technology:', rest: ' Utilizing advanced medical and diagnostic equipment to support quality healthcare.' },
        { letter: 'Professional Development:', rest: 'Encouraging continuous learning and staff competency.' },
        { letter: 'Patient Satisfaction:', rest: 'Listening to patient feedback and addressing concerns responsibly.' },
      ],
    },
    {
      type: 'text',
      label: 'Al-Shifa Hospital – Committed to Quality, Dedicated to Care.',
      text: 'We are dedicated to building trust through accountability, transparency, and a continuous commitment to better healthcare.',
    },
  ],
}