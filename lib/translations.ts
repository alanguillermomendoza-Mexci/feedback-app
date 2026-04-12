export const translations = {
  en: {
    // Client Feedback Form
    clientFormTitle: 'Client Feedback',
    selectClient: 'Select a client',
    selectContractor: 'Select a contractor',
    client: 'Client',
    contractor: 'Contractor',
    communication: 'Communication (1-5)',
    quality: 'Quality (1-5)',
    timeliness: 'Timeliness (1-5)',
    comments: 'Comments',
    strengths: 'Strengths',
    areasForImprovement: 'Areas for improvement',
    select: 'Select',
    submitFeedback: 'Submit Feedback',
    submitting: 'Submitting...',
    thankYou: 'Thank you for your feedback!',
    submitError: 'There was an error submitting. Please try again.',
    validationSelectClient: 'Please select a client',
    validationSelectContractor: 'Please select a contractor',

    // Contractor Feedback Form
    contractorFormTitle: 'Contractor Feedback',
    clarityOfRequirements: 'Clarity of requirements (1-5)',
    paymentTimeliness: 'Payment timeliness (1-5)',
    positiveAspects: 'Positive aspects',
    challenges: 'Challenges',
  },
  es: {
    // Client Feedback Form
    clientFormTitle: 'Feedback del Cliente',
    selectClient: 'Selecciona un cliente',
    selectContractor: 'Selecciona un contratista',
    client: 'Cliente',
    contractor: 'Contratista',
    communication: 'Comunicacion (1-5)',
    quality: 'Calidad (1-5)',
    timeliness: 'Puntualidad (1-5)',
    comments: 'Comentarios',
    strengths: 'Fortalezas',
    areasForImprovement: 'Areas de mejora',
    select: 'Selecciona',
    submitFeedback: 'Enviar Feedback',
    submitting: 'Enviando...',
    thankYou: 'Gracias por tu feedback!',
    submitError: 'Hubo un error al enviar. Intenta de nuevo.',
    validationSelectClient: 'Selecciona un cliente',
    validationSelectContractor: 'Selecciona un contratista',

    // Contractor Feedback Form
    contractorFormTitle: 'Feedback del Contratista',
    clarityOfRequirements: 'Claridad de requisitos (1-5)',
    paymentTimeliness: 'Puntualidad de pago (1-5)',
    positiveAspects: 'Aspectos positivos',
    challenges: 'Retos',
  },
}

export function getLanguage(): 'en' | 'es' {
  if (typeof window === 'undefined') return 'en'
  const lang = navigator.language || navigator.languages?.[0] || 'en'
  return lang.startsWith('es') ? 'es' : 'en'
}

export function t(key: keyof typeof translations.en): string {
  const lang = getLanguage()
  return translations[lang][key] || translations.en[key]
}